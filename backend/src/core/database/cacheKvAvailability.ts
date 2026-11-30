let kvWritesDisabled = false;

export function disableKvWrites(reason: string): void {
    if (kvWritesDisabled) return;
    kvWritesDisabled = true;
    if (process.env.NODE_ENV !== 'production') {
        console.warn(`[Cache] KV deshabilitado en dev (${reason}). Solo caché L1 en memoria.`);
    }
}

/** En dev/test, false si falta KV, es read-only o falló una operación. */
export function isKvWriteAvailable(): boolean {
    if (process.env.NODE_ENV === 'production') return true;
    return !kvWritesDisabled;
}

/** Marca KV como no usable tras un fallo (p. ej. rate limiter). No-op en producción. */
export function reportKvFailure(reason: string): void {
    if (process.env.NODE_ENV === 'production') return;
    disableKvWrites(reason);
}

(function initKvDevMode(): void {
    if (process.env.NODE_ENV === 'production') return;
    const url = process.env.KV_REST_API_URL?.trim();
    const token = process.env.KV_REST_API_TOKEN?.trim();
    if (!url || !token) {
        disableKvWrites('KV_REST_API_URL/TOKEN no configurados');
        return;
    }
    const readOnly = process.env.KV_REST_API_READ_ONLY_TOKEN?.trim();
    if (token && readOnly && token === readOnly) {
        disableKvWrites('KV_REST_API_TOKEN coincide con el token read-only');
    }
})();