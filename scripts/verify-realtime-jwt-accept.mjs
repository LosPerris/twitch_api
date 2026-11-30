/**
 * Owner-only JWT alignment check (no DATABASE_URL / no DB driver).
 * Signs a short-lived dummy JWT with local SUPABASE_JWT_SECRET and asks
 * PostgREST whether Supabase accepts it.
 * Does not read or print other tenants' rows.
 *
 * Usage: node --env-file=.env scripts/verify-realtime-jwt-accept.mjs
 * Schema/RLS checklist: scripts/verify-realtime-rls.sql (SQL Editor).
 */
import { createHmac, createHash, randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function loadEnvFile(path) {
    try {
        const text = readFileSync(path, 'utf8');
        for (const raw of text.split(/\r?\n/)) {
            const line = raw.trim();
            if (!line || line.startsWith('#')) continue;
            const eq = line.indexOf('=');
            if (eq <= 0) continue;
            const key = line.slice(0, eq).trim();
            let val = line.slice(eq + 1).trim();
            if (
                (val.startsWith('"') && val.endsWith('"')) ||
                (val.startsWith("'") && val.endsWith("'"))
            ) {
                val = val.slice(1, -1);
            }
            if (!(key in process.env)) process.env[key] = val;
        }
    } catch {
        /* optional */
    }
}

loadEnvFile(resolve(root, '.env'));

function b64url(input) {
    return Buffer.from(input)
        .toString('base64')
        .replace(/=/g, '')
        .replace(/\+/g, '-')
        .replace(/\//g, '_');
}

function signHs256(payload, secret) {
    const header = b64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const body = b64url(JSON.stringify(payload));
    const data = `${header}.${body}`;
    const sig = createHmac('sha256', secret)
        .update(data)
        .digest('base64')
        .replace(/=/g, '')
        .replace(/\+/g, '-')
        .replace(/\//g, '_');
    return `${data}.${sig}`;
}

const url = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
const anon = (process.env.SUPABASE_ANON_KEY || '').trim();
const secret = (process.env.SUPABASE_JWT_SECRET || '').trim();

if (!url || !anon || secret.length < 32) {
    console.error('FAIL: need SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_JWT_SECRET');
    process.exit(2);
}

// Deterministic fake Twitch-like id; must not collide with real tenants for this probe.
const probeUserId = `rls_probe_${createHash('sha256').update('losperris-rls-probe').digest('hex').slice(0, 16)}`;
const now = Math.floor(Date.now() / 1000);
const token = signHs256(
    {
        sub: randomUUID(),
        user_id: probeUserId,
        role: 'authenticated',
        aud: 'authenticated',
        iss: 'losperris-api',
        iat: now,
        exp: now + 120
    },
    secret
);

const endpoint = `${url}/rest/v1/activity_logs?select=user_id&limit=1`;
const res = await fetch(endpoint, {
    headers: {
        apikey: anon,
        Authorization: `Bearer ${token}`,
        Accept: 'application/json'
    }
});

const text = await res.text();
let body;
try {
    body = JSON.parse(text);
} catch {
    body = text.slice(0, 200);
}

if (res.status === 200) {
    const rows = Array.isArray(body) ? body : [];
    // Probe id should see zero rows (no such tenant). Non-empty would be alarming.
    if (rows.length === 0) {
        console.log('OK: Supabase accepted local JWT (secret aligned) and returned 0 rows for probe user_id');
        console.log('RESULT: PASS — JWT secret alignment looks good for PostgREST/RLS path');
        process.exit(0);
    }
    console.error('FAIL: probe JWT returned rows for synthetic user_id — unexpected');
    process.exit(1);
}

const msg = typeof body === 'object' ? JSON.stringify(body) : String(body);
if (/PGRST301|JWT|JWS|signature|secret|unauthorized|login/i.test(msg) || res.status === 401) {
    console.error(`FAIL: Supabase rejected JWT (status ${res.status}) — secret likely mismatched`);
    console.error(msg.slice(0, 300));
    process.exit(1);
}

console.error(`FAIL: unexpected status ${res.status}`);
console.error(msg.slice(0, 300));
process.exit(1);
