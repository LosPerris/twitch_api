import { useEffect, useRef, useCallback } from 'react';
import type { Session } from '@/core/config/config';
import { TabSyncService } from '@/features/dashboard/lib/tabs/tabSyncService';
import { useDashboardRealtime } from '@/features/dashboard/hooks/useDashboardRealtime';
import type { ActivityLogItem } from '@/features/dashboard/lib/logs/activityLogDisplay';
import type { DashboardProfile } from '@/features/dashboard/lib/data/dashboardSummary';
import {
    readPanelSyncPref,
    subscribeHomeDataReset,
    consumeHomeDataResetPending
} from '@/features/dashboard/lib/data/dashboardSync';
import { EMPTY_DASHBOARD_LIVE_STATS, getStatsLocalDateString } from '@/features/dashboard/lib/data/dashboardStats';
import type { useDashboardPanelState } from './useDashboardPanelState';
import {
    FALLBACK_POLL_MS,
    msSincePanelSync,
    PANEL_SYNC_CHANNEL,
    REALTIME_RESYNC_ON_RETURN_MS,
    waitForPanelFetchIdle
} from './dashboardPanelEngineUtils';
import { useDashboardPanelPollResyncEffect, useDashboardPanelPollSetup } from './useDashboardPanelPoll';
import { useDashboardPanelFetch } from './useDashboardPanelFetch';

interface UseDashboardPanelEngineOptions {
    active: boolean;
    session: Session;
    showToast: (message: string, type: 'success' | 'error' | 'warning') => void;
    state: ReturnType<typeof useDashboardPanelState>['state'];
    actions: ReturnType<typeof useDashboardPanelState>['actions'];
    refs: ReturnType<typeof useDashboardPanelState>['refs'];
    labels: {
        syncing: string;
        realtime: string;
        fetchingPanelStats: string;
        preparingHome: string;
        fetchNetworkError: string;
        fetchGenericError: string;
    };
}

export function useDashboardPanelEngine({
    active,
    session,
    showToast,
    state,
    actions,
    refs,
    labels
}: UseDashboardPanelEngineOptions) {
    const countdownRef = useRef(90);
    const syncRef = useRef<TabSyncService | null>(null);
    const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const panelBootstrappedRef = useRef(false);
    const panelFetchInFlightRef = useRef(false);
    const syncingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const activeRef = useRef(active);
    activeRef.current = active;
    const sessionRef = useRef(session);
    sessionRef.current = session;
    const showToastRef = useRef(showToast);
    showToastRef.current = showToast;
    const actionsRef = useRef(actions);
    actionsRef.current = actions;
    const refsBag = useRef(refs);
    refsBag.current = refs;

    const labelsRef = useRef(labels);
    labelsRef.current = labels;

    const performSyncRef = useRef<() => Promise<void>>(async () => {});
    const fetchPanelDataRef = useRef<
        (options?: { broadcast?: boolean; retryOnNetwork?: boolean; fresh?: boolean; silent?: boolean }) => Promise<boolean>
    >(async () => false);
    const startSmartPollingRef = useRef<() => void>(() => {});

    const updateSyncLabel = useCallback(() => {
        const currentActions = actionsRef.current;
        const currentRefs = refsBag.current;
        const L = labelsRef.current;
        if (currentRefs.isRealtimeLiveRef.current) {
            currentActions.setSyncLabel(L.realtime);
            return;
        }
        const sync = syncRef.current;
        if (!sync?.getIsLeader()) {
            currentActions.setSyncLabel(currentRefs.hasLiveDataRef.current ? L.realtime : L.syncing);
            return;
        }
        currentActions.setSyncLabel(`${countdownRef.current}s`);
    }, []);

    const fetchRefs = {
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
    };

    const { performSync } = useDashboardPanelFetch(fetchRefs, updateSyncLabel);

    const pollRefs = {
        countdownRef,
        syncRef,
        pollRef,
        activeRef,
        sessionRef,
        refsBag,
        actionsRef,
        performSyncRef,
        startSmartPollingRef,
        panelBootstrappedRef
    };

    const { handleRealtimeDisconnect } = useDashboardPanelPollSetup(pollRefs, updateSyncLabel, performSync);

    const { isLive: isRealtimeLive } = useDashboardRealtime({
        id: 'dashboard',
        active: state.isTabLeader,
        session,
        timezone: state.profile?.timezone,
        onStatsUpdate: (next) => {
            actionsRef.current.handleRealtimeStats(next);
            syncRef.current?.broadcast('SYNC_STATS', next);
        },
        onActivityInsert: (log) => {
            actionsRef.current.handleRealtimeActivity(log);
            syncRef.current?.broadcast('SYNC_ACTIVITY_INSERT', log);
        },
        onDisconnect: handleRealtimeDisconnect
    });

    useEffect(() => {
        actionsRef.current.setIsRealtimeLive(isRealtimeLive);
    }, [isRealtimeLive]);

    useDashboardPanelPollResyncEffect(pollRefs, {
        active,
        isRealtimeLive,
        isTabLeader: state.isTabLeader
    });

    useEffect(() => {
        if (!state.isTabLeader) return;

        const checkMidnightRollover = () => {
            const today = getStatsLocalDateString(state.statsTimeZone);
            if (refsBag.current.todayLocalRef.current === today) return;
            refsBag.current.todayLocalRef.current = today;
            actionsRef.current.setStats((prev) => ({
                ...EMPTY_DASHBOARD_LIVE_STATS,
                timeSeries: prev.timeSeries
            }));
            void fetchPanelDataRef.current({
                broadcast: true,
                retryOnNetwork: false,
                fresh: true,
                silent: true
            });
        };

        const interval = setInterval(checkMidnightRollover, 30_000);
        const onVisible = () => {
            if (document.visibilityState === 'visible') checkMidnightRollover();
        };
        document.addEventListener('visibilitychange', onVisible);

        return () => {
            clearInterval(interval);
            document.removeEventListener('visibilitychange', onVisible);
        };
    }, [state.isTabLeader, state.statsTimeZone]);

    // TabSync solo debe recrearse al cambiar de usuario, nunca por render.
    useEffect(() => {
        panelBootstrappedRef.current = false;
        refsBag.current.dataReadyFiredRef.current = false;

        const sync = new TabSyncService(PANEL_SYNC_CHANNEL);
        syncRef.current = sync;
        const highlightTimers = refsBag.current.highlightTimersRef.current;
        const userId = session.userId;

        sync.on('LEADER_CHANGED', (payload) => {
            const data = payload as { isLeader: boolean };
            actionsRef.current.setIsTabLeader(data.isLeader);
            if (data.isLeader) {
                const raw = readPanelSyncPref(userId);
                const stale = !raw || Date.now() - parseInt(raw, 10) >= FALLBACK_POLL_MS;
                if (stale && panelBootstrappedRef.current) {
                    void performSyncRef.current();
                }
                updateSyncLabel();
            } else {
                updateSyncLabel();
                if (!refsBag.current.isRealtimeLiveRef.current) {
                    startSmartPollingRef.current();
                }
            }
        });

        sync.on('SYNC_ACTIVITY', (payload) => {
            actionsRef.current.applyFetchedActivity(payload as ActivityLogItem[]);
            actionsRef.current.markDataReady();
        });
        sync.on('SYNC_ACTIVITY_INSERT', (payload) => {
            actionsRef.current.handleRealtimeActivity(payload as ActivityLogItem);
        });
        sync.on('SYNC_PROFILE', (payload) =>
            actionsRef.current.setProfile(payload as DashboardProfile)
        );
        sync.on('SYNC_STATS', (payload) => {
            actionsRef.current.handleRealtimeStats(payload as unknown as never);
            if (!sync.getIsLeader() && !refsBag.current.isRealtimeLiveRef.current) {
                actionsRef.current.setSyncLabel('Realtime');
            }
        });

        const onVisible = () => {
            if (document.visibilityState !== 'visible' || !sync.isActive() || !sync.getIsLeader()) {
                return;
            }
            if (
                !refsBag.current.isRealtimeLiveRef.current ||
                msSincePanelSync(userId) > REALTIME_RESYNC_ON_RETURN_MS
            ) {
                void performSyncRef.current();
            }
        };
        const onOnline = () => {
            if (sync.isActive() && sync.getIsLeader()) void performSyncRef.current();
        };
        document.addEventListener('visibilitychange', onVisible);
        window.addEventListener('online', onOnline);

        actionsRef.current.setIsTabLeader(sync.getIsLeader());
        if (!refsBag.current.isRealtimeLiveRef.current) {
            startSmartPollingRef.current();
        }

        return () => {
            document.removeEventListener('visibilitychange', onVisible);
            window.removeEventListener('online', onOnline);
            if (pollRef.current) clearInterval(pollRef.current);
            pollRef.current = null;
            if (syncingTimerRef.current) clearTimeout(syncingTimerRef.current);
            for (const timer of highlightTimers.values()) {
                clearTimeout(timer);
            }
            highlightTimers.clear();
            sync.destroy();
            syncRef.current = null;
        };
    }, [session.userId, updateSyncLabel]);

    useEffect(() => {
        if (!state.isTabLeader || panelBootstrappedRef.current) return;
        panelBootstrappedRef.current = true;
        if (consumeHomeDataResetPending(session.userId)) {
            actionsRef.current.applyHomeDataReset(async () => {
                await waitForPanelFetchIdle(() => panelFetchInFlightRef.current);
                await fetchPanelDataRef.current({ broadcast: true, silent: true, fresh: true });
            });
            return;
        }
        void fetchPanelDataRef.current({ broadcast: true, silent: true });
    }, [state.isTabLeader, session.userId]);

    useEffect(() => {
        return subscribeHomeDataReset(session.userId, () => {
            actionsRef.current.applyHomeDataReset(async () => {
                await waitForPanelFetchIdle(() => panelFetchInFlightRef.current);
                await fetchPanelDataRef.current({ broadcast: true, silent: true, fresh: true });
            });
        });
    }, [session.userId]);

    useEffect(() => {
        if (!active || !session.userId) return;
        if (consumeHomeDataResetPending(session.userId)) {
            actionsRef.current.applyHomeDataReset(async () => {
                await waitForPanelFetchIdle(() => panelFetchInFlightRef.current);
                await fetchPanelDataRef.current({ broadcast: true, silent: true, fresh: true });
            });
            return;
        }
        const lastSyncRaw = readPanelSyncPref(session.userId);
        if (!lastSyncRaw) return;
        const stale = Date.now() - parseInt(lastSyncRaw, 10) > 10_000;
        if (stale && panelBootstrappedRef.current && !panelFetchInFlightRef.current) {
            void fetchPanelDataRef.current({ broadcast: true, retryOnNetwork: false, fresh: true, silent: true });
        }
    }, [active, session.userId]);

    const refreshPanel = useCallback(async () => {
        await fetchPanelDataRef.current({
            broadcast: true,
            retryOnNetwork: true,
            fresh: true,
            silent: false
        });
    }, []);

    return { refreshPanel };
}