import { useCallback, useEffect, useRef, useState, type Dispatch, type MutableRefObject, type SetStateAction } from 'react';
import { chatLogStore } from '@/features/chat/lib/chatLogStore';
import type { TabSyncService } from '@/features/dashboard/lib/tabs/tabSyncService';
import type { TrendsOverlayState } from '@/features/overlay/lib/types';

type ToastFn = (message: string, type?: 'success' | 'error' | 'info' | 'warning') => void;

type TrendsToastMessages = {
    trendsWinner: (word: string, count: number) => string;
    trendsTimeUp: string;
};

export interface UseTrendsCountdownOptions {
    durationMinutesRef: MutableRefObject<number>;
    wordCountsRef: MutableRefObject<Record<string, number>>;
    syncRef: MutableRefObject<TabSyncService | null>;
    gTRef: MutableRefObject<TrendsToastMessages>;
    showToast: ToastFn;
    updateStatus: (isConnected: boolean) => void;
    emitState: (overrides?: Partial<TrendsOverlayState>) => void;
    setTracking: Dispatch<SetStateAction<boolean>>;
    setSessionActive: Dispatch<SetStateAction<boolean>>;
    setWordCounts: Dispatch<SetStateAction<Record<string, number>>>;
    setMinutes: Dispatch<SetStateAction<number>>;
}

export function useTrendsCountdown({
    durationMinutesRef,
    wordCountsRef,
    syncRef,
    gTRef,
    showToast,
    updateStatus,
    emitState,
    setTracking,
    setSessionActive,
    setWordCounts,
    setMinutes
}: UseTrendsCountdownOptions) {
    const [remaining, setRemaining] = useState(0);
    const [timerEnded, setTimerEnded] = useState(false);

    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const remainingRef = useRef(remaining);
    remainingRef.current = remaining;
    const remainingTickRef = useRef(0);
    const timerEndsAtRef = useRef<number | undefined>(undefined);
    const endTimerRef = useRef<(fromError?: boolean) => void>(() => {});
    const completeTimerRef = useRef<() => void>(() => {});
    const runTimerRef = useRef<(seconds: number) => void>(() => {});
    const localEndTimerRef = useRef<(fromError?: boolean) => void>(() => {});
    const localResetRef = useRef<() => void>(() => {});

    const localEndTimer = useCallback(
        (fromError = false) => {
            if (timerRef.current) clearInterval(timerRef.current);
            timerRef.current = null;
            remainingTickRef.current = 0;
            setTracking(false);
            setTimerEnded(true);
            updateStatus(false);

            if (!fromError) {
                const entries = Object.entries(wordCountsRef.current);
                if (entries.length > 0) {
                    const sorted = entries.sort((a, b) => b[1] - a[1]);
                    showToast(gTRef.current.trendsWinner(sorted[0][0], sorted[0][1]), 'success');
                } else {
                    showToast(gTRef.current.trendsTimeUp, 'success');
                }
            }
            setMinutes(durationMinutesRef.current);
            emitState({ tracking: false, timerEnded: true, remaining: 0, timerEndsAt: undefined });
        },
        [
            showToast,
            updateStatus,
            emitState,
            durationMinutesRef,
            wordCountsRef,
            gTRef,
            setTracking,
            setMinutes
        ]
    );

    endTimerRef.current = localEndTimer;
    localEndTimerRef.current = localEndTimer;

    const endTimer = useCallback(() => {
        syncRef.current?.broadcast('TRENDS_END', null);
        localEndTimer();
    }, [localEndTimer, syncRef]);

    completeTimerRef.current = endTimer;

    const runTimer = useCallback(
        (seconds: number) => {
            remainingTickRef.current = seconds;
            setRemaining(seconds);
            remainingRef.current = seconds;
            setTimerEnded(false);
            timerEndsAtRef.current = Date.now() + seconds * 1000;
            if (timerRef.current) clearInterval(timerRef.current);

            timerRef.current = setInterval(() => {
                if (remainingTickRef.current <= 1) {
                    if (timerRef.current) {
                        clearInterval(timerRef.current);
                        timerRef.current = null;
                    }
                    remainingTickRef.current = 0;
                    remainingRef.current = 0;
                    setRemaining(0);
                    if (syncRef.current?.getIsLeader()) {
                        completeTimerRef.current();
                    }
                    return;
                }
                remainingTickRef.current -= 1;
                remainingRef.current = remainingTickRef.current;
                setRemaining(remainingTickRef.current);
            }, 1000);
        },
        [syncRef]
    );

    runTimerRef.current = runTimer;

    const localReset = useCallback(() => {
        if (timerRef.current) clearInterval(timerRef.current);
        timerRef.current = null;
        remainingTickRef.current = 0;
        remainingRef.current = 0;
        timerEndsAtRef.current = undefined;
        setTracking(false);
        setTimerEnded(false);
        setSessionActive(false);
        setRemaining(0);
        setWordCounts({});
        setMinutes(durationMinutesRef.current);
        chatLogStore.clear();
        updateStatus(false);
        emitState({
            tracking: false,
            timerEnded: false,
            sessionActive: false,
            remaining: 0,
            wordCounts: {},
            timerEndsAt: undefined
        });
    }, [
        updateStatus,
        emitState,
        durationMinutesRef,
        setTracking,
        setSessionActive,
        setWordCounts,
        setMinutes
    ]);

    const reset = useCallback(() => {
        syncRef.current?.broadcast('TRENDS_RESET', null);
        localReset();
    }, [localReset, syncRef]);

    localResetRef.current = localReset;

    useEffect(() => {
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
            timerRef.current = null;
        };
    }, []);

    return {
        remaining,
        timerEnded,
        remainingRef,
        timerEndsAtRef,
        endTimerRef,
        runTimerRef,
        localEndTimerRef,
        localResetRef,
        runTimer,
        reset
    };
}