import {
    DASHBOARD_FALLBACK_POLL_MS,
    DASHBOARD_POLL_MS,
    readPanelSyncPref
} from '@/features/dashboard/lib/data/dashboardSync';

export const PANEL_SYNC_CHANNEL = 'dashboard_panel_data_sync';
export const POLL_MS = DASHBOARD_POLL_MS;
export const FALLBACK_POLL_MS = DASHBOARD_FALLBACK_POLL_MS;
/** Con realtime no hay poll: resync al (re)conectar, al volver a la pestaña o al recuperar red. */
export const REALTIME_RESYNC_MIN_GAP_MS = 10_000;
export const REALTIME_RESYNC_ON_RETURN_MS = 60_000;

export function msSincePanelSync(userId: string | undefined): number {
    const raw = readPanelSyncPref(userId);
    return raw ? Date.now() - parseInt(raw, 10) : Number.POSITIVE_INFINITY;
}

export async function waitForPanelFetchIdle(
    isInFlight: () => boolean,
    maxMs = 5_000
): Promise<void> {
    const started = Date.now();
    while (isInFlight() && Date.now() - started < maxMs) {
        await new Promise((r) => setTimeout(r, 50));
    }
}