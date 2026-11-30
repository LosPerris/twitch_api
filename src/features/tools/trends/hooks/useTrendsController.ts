import { useCallback, useEffect, useRef, useState } from 'react';
import { API_ENDPOINTS, IGNORED_BOTS, type Session } from '@/core/config/config';
import { authHeaders, withApiCredentials } from '@/core/auth';
import { useTmiChat } from '@/features/chat/hooks/useTmiChat';
import { chatLogStore } from '@/features/chat/lib/chatLogStore';
import { TabSyncService } from '@/features/dashboard/lib/tabs/tabSyncService';
import { rankWordCounts, trimWordCounts } from '@/features/tools/trends/lib/rankWordCounts';
import { extractTrendKeywordFromMessage } from '@/features/tools/trends/lib/trendsStopWords';
import type { TrendsOverlayState } from '@/features/overlay/lib/types';
import { useTranslation } from '@/core/i18n/I18nContext';
import { useTrendsCountdown } from '@/features/tools/trends/hooks/useTrendsCountdown';
import { useTrendsTabSync } from '@/features/tools/trends/hooks/useTrendsTabSync';

const LISTENER_ID = 'trends';

export interface UseTrendsControllerOptions {
    session: Session;
    active?: boolean;
    onStateChange?: (state: TrendsOverlayState) => void;
    showToast: (message: string, type?: 'success' | 'error' | 'info' | 'warning') => void;
}

export function useTrendsController({
    session,
    active = true,
    onStateChange,
    showToast
}: UseTrendsControllerOptions) {
    const [minutes, setMinutes] = useState(5);
    const durationMinutesRef = useRef(5);
    const [tracking, setTracking] = useState(false);
    const [connected, setConnected] = useState(false);
    const [sessionActive, setSessionActive] = useState(false);
    const [wordCounts, setWordCounts] = useState<Record<string, number>>({});

    const { t } = useTranslation();
    const gT = t.globals.toasts;
    const gTRef = useRef(gT);
    gTRef.current = gT;

    const wordCountsRef = useRef(wordCounts);
    wordCountsRef.current = wordCounts;
    const trackingRef = useRef(tracking);
    trackingRef.current = tracking;
    const showToastRef = useRef(showToast);
    showToastRef.current = showToast;
    const onStateChangeRef = useRef(onStateChange);
    onStateChangeRef.current = onStateChange;

    const syncRef = useRef<TabSyncService | null>(null);

    const displayName = session.displayName ?? session.login ?? t.common.channel;

    const emitStateRef = useRef<(overrides?: Partial<TrendsOverlayState>) => void>(() => {});
    const relayEmitState = useCallback((overrides?: Partial<TrendsOverlayState>) => {
        emitStateRef.current(overrides);
    }, []);

    const updateStatus = useCallback((isConnected: boolean) => {
        setConnected(isConnected);
    }, []);

    const {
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
    } = useTrendsCountdown({
        durationMinutesRef,
        wordCountsRef,
        syncRef,
        gTRef,
        showToast,
        updateStatus,
        emitState: relayEmitState,
        setTracking,
        setSessionActive,
        setWordCounts,
        setMinutes
    });

    const buildOverlayState = useCallback(
        (overrides: Partial<TrendsOverlayState> = {}): TrendsOverlayState => {
            if (overrides.timerEndsAt !== undefined) {
                timerEndsAtRef.current = overrides.timerEndsAt;
            }
            if (overrides.tracking === false || overrides.timerEnded === true) {
                timerEndsAtRef.current = undefined;
            }

            return {
                tracking: overrides.tracking ?? tracking,
                remaining: overrides.remaining ?? remainingRef.current,
                timerEnded: overrides.timerEnded ?? timerEnded,
                wordCounts: overrides.wordCounts ?? trimWordCounts(wordCounts),
                minutes: overrides.minutes ?? durationMinutesRef.current,
                displayName: overrides.displayName ?? displayName,
                sessionActive: overrides.sessionActive ?? sessionActive,
                timerEndsAt: timerEndsAtRef.current,
                updatedAt: Date.now()
            };
        },
        [tracking, timerEnded, wordCounts, displayName, sessionActive, remainingRef, timerEndsAtRef]
    );

    const buildOverlayStateRef = useRef(buildOverlayState);
    buildOverlayStateRef.current = buildOverlayState;

    const emitState = useCallback((overrides: Partial<TrendsOverlayState> = {}) => {
        onStateChangeRef.current?.(buildOverlayStateRef.current(overrides));
    }, []);

    emitStateRef.current = emitState;

    const adjustMinutes = useCallback((delta: number) => {
        setMinutes((prev) => {
            const next = Math.min(60, Math.max(1, prev + delta));
            durationMinutesRef.current = next;
            return next;
        });
    }, []);

    const applyMinutesInput = useCallback((raw: string) => {
        const parsed = Number.parseInt(raw, 10);
        if (Number.isNaN(parsed)) return;
        const next = Math.min(60, Math.max(1, parsed));
        durationMinutesRef.current = next;
        setMinutes(next);
    }, []);

    const isLeader = useTrendsTabSync({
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
    });

    const processMessage = useCallback(
        (msg: string, username: string) => {
            chatLogStore.add(username, msg);
            const firstWord = extractTrendKeywordFromMessage(msg);
            if (firstWord) {
                setWordCounts((prev) => {
                    const next = { ...prev, [firstWord]: (prev[firstWord] || 0) + 1 };
                    if (syncRef.current?.getIsLeader()) {
                        syncRef.current.broadcast('TRENDS_UPDATE_COUNTS', { counts: next });
                    }
                    return next;
                });
            }
        },
        []
    );

    const handleChatMessage = useCallback(
        (_ch: string, tags: { username?: string }, message: string) => {
            if (!trackingRef.current) return;
            const username = tags.username;
            if (!username || IGNORED_BOTS.has(username.toLowerCase())) return;
            processMessage(message, username);
        },
        [processMessage]
    );

    useTmiChat(LISTENER_ID, {
        channel: session.login,
        session,
        enabled: tracking && isLeader,
        onMessage: handleChatMessage,
        onConnected: () => updateStatus(true),
        onError: () => {
            updateStatus(false);
            showToast(gTRef.current.trendsChatError, 'error');
            endTimerRef.current(true);
        }
    });

    useEffect(() => {
        if (!(tracking && isLeader)) {
            updateStatus(false);
        }
    }, [tracking, isLeader, updateStatus]);

    const startTracking = useCallback(async () => {
        if (trackingRef.current) return;

        durationMinutesRef.current = minutes;
        syncRef.current?.broadcast('TRENDS_START', minutes);
        setTracking(true);
        setSessionActive(true);
        setWordCounts({});
        chatLogStore.clear();

        if (syncRef.current?.getIsLeader()) {
            void fetch(API_ENDPOINTS.TRACK_USAGE, withApiCredentials({
                method: 'POST',
                headers: { 'Content-Type': 'application/json', ...authHeaders(session) },
                body: JSON.stringify({ tool: 'trends' })
            })).catch(() => {});
        }

        runTimer(minutes * 60);
        showToast(gTRef.current.trendsStarted(minutes), 'success');
        emitState({
            tracking: true,
            sessionActive: true,
            wordCounts: {},
            remaining: minutes * 60,
            timerEnded: false,
            minutes,
            timerEndsAt: Date.now() + minutes * 60 * 1000
        });
    }, [minutes, session, runTimer, showToast, emitState]);

    useEffect(() => {
        emitState();
    }, [tracking, timerEnded, sessionActive, emitState]);

    useEffect(() => {
        if (!tracking) return;
        emitState();
    }, [wordCounts, tracking, emitState]);

    const { ranked, maxCount } = rankWordCounts(wordCounts);

    return {
        minutes,
        adjustMinutes,
        applyMinutesInput,
        tracking,
        connected,
        remaining,
        timerEnded,
        sessionActive,
        isLeader,
        wordCounts,
        ranked,
        maxCount,
        displayName,
        startTracking,
        reset
    };
}