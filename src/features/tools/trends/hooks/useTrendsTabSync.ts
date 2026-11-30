import { useEffect, useState, type Dispatch, type MutableRefObject, type SetStateAction } from 'react';
import { chatLogStore } from '@/features/chat/lib/chatLogStore';
import { TabSyncService } from '@/features/dashboard/lib/tabs/tabSyncService';
import type { TrendsOverlayState } from '@/features/overlay/lib/types';

type ToastFn = (message: string, type?: 'success' | 'error' | 'info' | 'warning') => void;

type TrendsToastMessages = {
    trendsStarted: (minutes: number) => string;
};

export interface UseTrendsTabSyncOptions {
    active: boolean;
    emitState: (overrides?: Partial<TrendsOverlayState>) => void;
    trackingRef: MutableRefObject<boolean>;
    durationMinutesRef: MutableRefObject<number>;
    syncRef: MutableRefObject<TabSyncService | null>;
    runTimerRef: MutableRefObject<(seconds: number) => void>;
    localEndTimerRef: MutableRefObject<(fromError?: boolean) => void>;
    localResetRef: MutableRefObject<() => void>;
    showToastRef: MutableRefObject<ToastFn>;
    gTRef: MutableRefObject<TrendsToastMessages>;
    setMinutes: Dispatch<SetStateAction<number>>;
    setTracking: Dispatch<SetStateAction<boolean>>;
    setSessionActive: Dispatch<SetStateAction<boolean>>;
    setWordCounts: Dispatch<SetStateAction<Record<string, number>>>;
}

export function useTrendsTabSync({
    active,
    emitState,
    trackingRef,
    durationMinutesRef,
    syncRef,
    runTimerRef,
    localEndTimerRef,
    localResetRef,
    showToastRef,
    gTRef,
    setMinutes,
    setTracking,
    setSessionActive,
    setWordCounts
}: UseTrendsTabSyncOptions) {
    const [isLeader, setIsLeader] = useState(false);

    useEffect(() => {
        if (!active && !trackingRef.current) {
            setIsLeader(false);
            if (syncRef.current) {
                syncRef.current.destroy();
                syncRef.current = null;
            }
            return;
        }

        if (syncRef.current) return;

        const sync = new TabSyncService('dashboard_trends_sync');
        syncRef.current = sync;

        sync.on('TRENDS_START', (payload) => {
            const mins = payload as number;
            durationMinutesRef.current = mins;
            setMinutes(mins);
            setTracking(true);
            setSessionActive(true);
            setWordCounts({});
            chatLogStore.clear();
            runTimerRef.current(mins * 60);
            emitState({
                tracking: true,
                sessionActive: true,
                wordCounts: {},
                remaining: mins * 60,
                timerEnded: false,
                minutes: mins,
                timerEndsAt: Date.now() + mins * 60 * 1000
            });
            if (!sync.getIsLeader()) {
                showToastRef.current(gTRef.current.trendsStarted(mins), 'success');
            }
        });

        sync.on('TRENDS_UPDATE_COUNTS', (payload) => {
            const data = payload as { counts: Record<string, number> };
            setWordCounts(data.counts);
        });

        sync.on('TRENDS_END', () => {
            localEndTimerRef.current();
        });

        sync.on('TRENDS_RESET', () => {
            localResetRef.current();
        });

        sync.on('LEADER_CHANGED', (payload) => {
            const data = payload as { isLeader: boolean };
            setIsLeader(data.isLeader);
        });

        return () => {
            sync.destroy();
            syncRef.current = null;
        };
    }, [
        active,
        emitState,
        trackingRef,
        durationMinutesRef,
        syncRef,
        runTimerRef,
        localEndTimerRef,
        localResetRef,
        showToastRef,
        gTRef,
        setMinutes,
        setTracking,
        setSessionActive,
        setWordCounts
    ]);

    return isLeader;
}