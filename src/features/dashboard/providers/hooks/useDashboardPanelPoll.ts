import { useCallback, useEffect } from 'react';
import type { Session } from '@/core/config/config';
import { TabSyncService } from '@/features/dashboard/lib/tabs/tabSyncService';
import { readPanelSyncPref } from '@/features/dashboard/lib/data/dashboardSync';
import type { useDashboardPanelState } from './useDashboardPanelState';
import {
    FALLBACK_POLL_MS,
    msSincePanelSync,
    POLL_MS,
    REALTIME_RESYNC_MIN_GAP_MS
} from './dashboardPanelEngineUtils';

export interface DashboardPanelPollRefs {
    countdownRef: React.MutableRefObject<number>;
    syncRef: React.MutableRefObject<TabSyncService | null>;
    pollRef: React.MutableRefObject<ReturnType<typeof setInterval> | null>;
    activeRef: React.MutableRefObject<boolean>;
    sessionRef: React.MutableRefObject<Session>;
    refsBag: React.MutableRefObject<ReturnType<typeof useDashboardPanelState>['refs']>;
    actionsRef: React.MutableRefObject<ReturnType<typeof useDashboardPanelState>['actions']>;
    performSyncRef: React.MutableRefObject<() => Promise<void>>;
    startSmartPollingRef: React.MutableRefObject<() => void>;
    panelBootstrappedRef: React.MutableRefObject<boolean>;
}

export function useDashboardPanelPollSetup(
    refs: DashboardPanelPollRefs,
    updateSyncLabel: () => void,
    performSync: () => Promise<void>
): { handleRealtimeDisconnect: () => void } {
    const {
        countdownRef,
        syncRef,
        pollRef,
        activeRef,
        sessionRef,
        refsBag,
        actionsRef,
        performSyncRef,
        startSmartPollingRef
    } = refs;

    const startSmartPolling = useCallback(() => {
        const sync = syncRef.current;
        if (!sync) return;

        const currentRefs = refsBag.current;
        const userId = sessionRef.current.userId;
        const pollMs = currentRefs.isRealtimeLiveRef.current ? POLL_MS : FALLBACK_POLL_MS;
        const lastSyncRaw = readPanelSyncPref(userId);
        const now = Date.now();
        let countdown = Math.ceil(pollMs / 1000);

        if (lastSyncRaw) {
            const elapsed = now - parseInt(lastSyncRaw, 10);
            if (elapsed < pollMs) {
                countdown = Math.ceil((pollMs - elapsed) / 1000);
            } else if (sync.getIsLeader()) {
                void performSync();
            }
        } else {
            countdown = Math.ceil(pollMs / 1000);
        }

        countdownRef.current = countdown;
        updateSyncLabel();

        if (pollRef.current) clearInterval(pollRef.current);
        pollRef.current = setInterval(() => {
            if (
                document.visibilityState === 'hidden' ||
                refsBag.current.isRealtimeLiveRef.current ||
                !activeRef.current
            ) {
                return;
            }

            if (!sync.getIsLeader()) {
                updateSyncLabel();
                return;
            }

            countdownRef.current -= 1;
            if (countdownRef.current <= 0) {
                void performSync();
                countdownRef.current = Math.ceil(pollMs / 1000);
            }
            updateSyncLabel();
        }, 1000);
    }, [performSync, updateSyncLabel]);

    startSmartPollingRef.current = startSmartPolling;

    const handleRealtimeDisconnect = useCallback(() => {
        if (!activeRef.current) return;
        actionsRef.current.setSyncLabel(`${Math.ceil(FALLBACK_POLL_MS / 1000)}s`);
        void performSyncRef.current();
        startSmartPollingRef.current();
    }, []);

    return { handleRealtimeDisconnect };
}

export function useDashboardPanelPollResyncEffect(
    refs: DashboardPanelPollRefs,
    options: {
        active: boolean;
        isRealtimeLive: boolean;
        isTabLeader: boolean;
    }
): void {
    const { pollRef, sessionRef, performSyncRef, startSmartPollingRef, panelBootstrappedRef, actionsRef } = refs;
    const { active, isRealtimeLive, isTabLeader } = options;

    useEffect(() => {
        if (isRealtimeLive) {
            actionsRef.current.setSyncLabel('Realtime');
            if (pollRef.current) clearInterval(pollRef.current);
            pollRef.current = null;
            if (
                active &&
                panelBootstrappedRef.current &&
                msSincePanelSync(sessionRef.current.userId) > REALTIME_RESYNC_MIN_GAP_MS
            ) {
                void performSyncRef.current();
            }
        } else if (active && isTabLeader) {
            startSmartPollingRef.current();
        } else if (pollRef.current) {
            clearInterval(pollRef.current);
            pollRef.current = null;
        }

        return () => {
            if (pollRef.current) {
                clearInterval(pollRef.current);
                pollRef.current = null;
            }
        };
    }, [active, isRealtimeLive, isTabLeader]);
}