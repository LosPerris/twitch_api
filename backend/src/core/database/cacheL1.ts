import { BoundedMap } from '../utils/boundedCache';

const L1_MAX = 800;
const L1_DEFAULT_TTL_MS = 15_000;
const l1Cache = new BoundedMap<string, { value: unknown; expiry: number }>(L1_MAX);

/** Claves de revocación / auth: siempre ir a KV (L1 cross-instance puede quedar stale). */
function skipL1(key: string): boolean {
    return (
        key.startsWith('cache:overlay:revoke:') ||
        key.startsWith('cache:apikey:revoked:') ||
        key.startsWith('cache:stats:rev:') ||
        key.startsWith('auth:revoke:')
    );
}

export function l1Get<T>(key: string): T | undefined {
    if (skipL1(key)) return undefined;
    const hit = l1Cache.get(key);
    if (!hit) return undefined;
    if (hit.expiry < Date.now()) {
        l1Cache.delete(key);
        return undefined;
    }
    return hit.value as T;
}

export function l1Set(key: string, value: unknown, ttlSeconds: number): void {
    if (skipL1(key)) return;
    const ttlMs = Math.max(1, Math.min(ttlSeconds, 120)) * 1000;
    l1Cache.set(key, { value, expiry: Date.now() + Math.min(ttlMs, L1_DEFAULT_TTL_MS * 4) });
}

export function l1Del(key: string): void {
    l1Cache.delete(key);
}