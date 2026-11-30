import { AUTH_QUERY_DISPLAY_MASK } from '@/core/api/authQuery';

const SENSITIVE_KEY_RE =
    /^(api[_-]?key|token|access[_-]?token|refresh[_-]?token|authorization|x-api-key|overlay[_-]?token)$/i;

const SENSITIVE_QUERY_PARAMS = ['apiKey', 'api_key', 'token', 'access_token', 'refresh_token', 'overlayToken', 'overlay_token'] as const;

function redactUrlSecrets(raw: string): string {
    try {
        const url = new URL(raw);
        let changed = false;
        for (const param of SENSITIVE_QUERY_PARAMS) {
            if (url.searchParams.has(param)) {
                url.searchParams.set(param, AUTH_QUERY_DISPLAY_MASK);
                changed = true;
            }
        }
        return changed ? url.toString() : raw;
    } catch {
        // Relative or non-URL strings: strip common query secret patterns.
        return raw.replace(
            /([?&](?:api[_-]?key|token|access[_-]?token|refresh[_-]?token|overlay[_-]?token)=)[^&#]*/gi,
            `$1${AUTH_QUERY_DISPLAY_MASK}`
        );
    }
}

/** Redacta secretos en un valor arbitrario (objetos/arrays/strings) para UI y copia. */
export function sanitizeActivitySecrets(value: unknown): unknown {
    if (value == null) return value;
    if (typeof value === 'string') return redactUrlSecrets(value);
    if (typeof value !== 'object') return value;
    if (Array.isArray(value)) return value.map(sanitizeActivitySecrets);

    const out: Record<string, unknown> = {};
    for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
        if (SENSITIVE_KEY_RE.test(key)) {
            out[key] = AUTH_QUERY_DISPLAY_MASK;
            continue;
        }
        out[key] = sanitizeActivitySecrets(child);
    }
    return out;
}