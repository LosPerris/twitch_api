/**
 * Cuotas públicas por plan. Deben coincidir con `USER_ROLES` del backend.
 * Las descargas de clips usan el mismo límite que las peticiones pesadas.
 */
export const PLAN_QUOTAS = [
    { id: 'default', label: 'Default', commands: 30, heavy: 5, cacheSec: 60, roulette: 4 },
    { id: 'pro', label: 'Pro', commands: 60, heavy: 12, cacheSec: 80, roulette: 5 },
    { id: 'vip', label: 'VIP', commands: 90, heavy: 20, cacheSec: 120, roulette: 8 },
    { id: 'partner', label: 'Partner', commands: 120, heavy: 40, cacheSec: 240, roulette: 10 }
] as const;

export type PlanQuotaId = (typeof PLAN_QUOTAS)[number]['id'];

export function planQuotaByRole(role?: string | null) {
    const key = (role || '').trim().toLowerCase();
    return PLAN_QUOTAS.find((plan) => plan.id === key) ?? null;
}
