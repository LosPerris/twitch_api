import { useCallback } from 'react';
import type { Session } from '@/core/config/config';
import { TabSyncService } from '@/features/dashboard/lib/tabs/tabSyncService';
import { formatFetchErrorForUi, isFetchNetworkError } from '@/core/api/apiError';
import { logError } from '@/core/logging/logError';
import { reportSessionLoadProgress } from '@/core/session/loadProgress';
import { loadDashboardPanelData } from '@/features/dashboard/lib/data/loadDashboardPanelData';
import { writePanelSyncPref } from '@/features/dashboard/lib/data/dashboardSync';
import type { useDashboardPanelState } from './useDashboardPanelState';
import { POLL_MS } from './dashboardPanelEngineUtils';

export type FetchPanelDataOptions = {
    broadcast?: boolean;
    retryOnNetwork?: boolean;
    fresh?: boolean;
    silent?: boolean;
};

export interface DashboardPanelFetchRefs {
    syncRef: React.MutableRefObject<TabSyncService | null>;
    countdownRef: React.MutableRefObject<number>;
    sessionRef: React.MutableRefObject<Session>;
    actionsRef: React.MutableRefObject<ReturnType<typeof useDashboardPanelState>['actions']>;
    refsBag: React.MutableRefObject<ReturnType<typeof useDashboardPanelState>['refs']>;
    labelsRef: React.MutableRefObject<{
        syncing: string;
        realtime: string;
        fetchingPanelStats: string;
        preparingHome: string;
        fetchNetworkError: string;
        fetchGenericError: string;
    }>;
    panelFetchInFlightRef: React.MutableRefObject<boolean>;
    syncingTimerRef: React.MutableRefObject<ReturnType<typeof setTimeout> | null>;
    fetchPanelDataRef: React.MutableRefObject<
        (options?: FetchPanelDataOptions) => Promise<boolean>
    >;
    performSyncRef: React.MutableRefObject<() => Promise<void>>;
}

export function useDashboardPanelFetch(
    refs: DashboardPanelFetchRefs,
    updateSyncLabel: () => void
): {
    fetchPanelData: (options?: FetchPanelDataOptions) => Promise<boolean>;
    performSync: () => Promise<void>;
} {
    const {
        syncRef,
        countdownRef,
        sessionRef,
        actionsRef,
        refsBag,
        labelsRef,
        panelFetchInFlightRef,
        syncingTimerRef,
        fetchPanelDataRef,
        performSyncRef
    } = refs;

    const fetchPanelData = useCallback(
        async (options?: FetchPanelDataOptions) => {
            const sync = syncRef.current;
            const currentActions = actionsRef.current;
            const currentRefs = refsBag.current;
            if (!sync?.isActive()) return false;
            if (panelFetchInFlightRef.current) return false;
            panelFetchInFlightRef.current = true;

            const currentSession = sessionRef.current;
            const broadcast = options?.broadcast === true && sync.getIsLeader();
            if (!options?.silent) {
                currentActions.setSyncing(true);
                currentActions.setError(null);
            }
            reportSessionLoadProgress({
                progress: 70,
                label: labelsRef.current.fetchingPanelStats,
                cached: false
            });

            const applyResult = (
                result: Awaited<ReturnType<typeof loadDashboardPanelData>>,
                opts: { broadcast: boolean; clearError?: boolean }
            ) => {
                const { analytics, analyticsLoaded, activity: activityLogs, profile: fetchedProfile, partialFailure } =
                    result;
                const liveSync = syncRef.current;

                if (opts.broadcast && liveSync?.isActive() && liveSync.getIsLeader()) {
                    if (analyticsLoaded) liveSync.broadcast('SYNC_STATS', analytics);
                    liveSync.broadcast('SYNC_ACTIVITY', activityLogs);
                    if (fetchedProfile) liveSync.broadcast('SYNC_PROFILE', fetchedProfile);
                }

                if (analyticsLoaded) currentActions.setStats(analytics);
                currentActions.applyFetchedActivity(activityLogs);
                if (fetchedProfile) currentActions.setProfile(fetchedProfile);
                currentActions.markDataReady();
                if (opts.clearError) currentActions.setError(null);
                writePanelSyncPref(currentSession.userId, Date.now().toString());

                if (currentRefs.isRealtimeLiveRef.current) {
                    currentActions.setSyncLabel('Realtime');
                } else {
                    countdownRef.current = Math.ceil(POLL_MS / 1000);
                    updateSyncLabel();
                }

                if (partialFailure) {
                    logError('DashboardPanel', partialFailure, 'Carga parcial del panel');
                }
            };

            try {
                const result = await loadDashboardPanelData(currentSession, { fresh: options?.fresh });
                // Aplicar aunque el tab no esté en modo live: el perfil lo usan bits y ajustes.
                // `active` solo frena el polling, no esta respuesta.
                if (sessionRef.current.userId !== currentSession.userId) {
                    return false;
                }

                applyResult(result, { broadcast });
                reportSessionLoadProgress({
                    progress: 94,
                    label: labelsRef.current.preparingHome,
                    cached: false
                });
                return true;
            } catch (e) {
                if (sessionRef.current.userId !== currentSession.userId) {
                    return false;
                }

                if (isFetchNetworkError(e) && options?.retryOnNetwork !== false) {
                    await new Promise((r) => setTimeout(r, 800));
                    if (sessionRef.current.userId === currentSession.userId) {
                        try {
                            const retry = await loadDashboardPanelData(currentSession, { fresh: options?.fresh });
                            applyResult(retry, { broadcast, clearError: true });
                            return true;
                        } catch {
                            // sigue al error de usuario
                        }
                    }
                }

                logError('DashboardPanel', e, 'Error cargando datos del panel');
                if (!options?.silent) {
                    const L = labelsRef.current;
                    currentActions.setError(
                        formatFetchErrorForUi(e, {
                            network: L.fetchNetworkError,
                            generic: L.fetchGenericError
                        })
                    );
                }
                return false;
            } finally {
                panelFetchInFlightRef.current = false;
                if (syncingTimerRef.current) clearTimeout(syncingTimerRef.current);
                syncingTimerRef.current = setTimeout(() => actionsRef.current.setSyncing(false), 800);
            }
        },
        [updateSyncLabel]
    );

    fetchPanelDataRef.current = fetchPanelData;

    const performSync = useCallback(async () => {
        const sync = syncRef.current;
        if (!sync?.getIsLeader() || !sync.isActive()) return;
        await fetchPanelData({ broadcast: true, silent: true });
    }, [fetchPanelData]);

    performSyncRef.current = performSync;

    return { fetchPanelData, performSync };
}