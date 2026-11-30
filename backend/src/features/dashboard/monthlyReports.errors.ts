/** PostgREST / schema cache: tablas aún no migradas. */
export function isMissingRelationError(error: unknown): boolean {
    const message =
        typeof error === 'object' && error && 'message' in error
            ? String((error as { message?: unknown }).message ?? '')
            : String(error ?? '');
    // includes (no regex) — evita alertas ReDoS de CodeQL sobre mensajes de error.
    const normalized = message.slice(0, 500).toLowerCase();
    return (
        normalized.includes('could not find the table') ||
        (normalized.includes('relation') && normalized.includes('does not exist')) ||
        normalized.includes('schema cache')
    );
}