import { useEffect, useMemo, useRef, useState } from 'react';
import { API_ENDPOINTS, type Session } from '@/core/config/config';
import { apiFetch } from '@/core/auth';
import {
    playBitsConfettiSound,
    unlockBitsConfettiAudio
} from '@/features/alerts/lib/bitsConfettiSound';
import {
    SUBSCRIBE_EVENT_MAX_AGE_MS,
    buildSubscribeMessageVars,
    formatSubscribeMessage,
    isSubscribeLoginBlocked,
    isSubscribeSubKindEnabled,
    parseSubscribeAlertUrlConfig,
    pickSubscribeImageUrl,
    pickSubscribeMessageTemplate,
    type SubscribeAlertUrlConfig,
    type SubscribeSubKind
} from '@/features/alerts/lib/subscribeAlertUrl';
import { animDurationMs } from '@/features/commands/lib/shoutoutOverlayStyles';
import { useOverlayMirror } from '@/features/overlay/hooks/useOverlayMirror';
import {
    emptySubscribeAlertOverlayState,
    type SubscribeAlertOverlayState
} from '@/features/overlay/lib/types';
import {
    fireBitsOverlayConfetti,
    prefersReducedMotion
} from '@/features/overlay/apps/bitsRoulette/bitsRouletteOverlayRoundUtils';

type Phase = 'idle' | 'react' | 'leave';

function isFreshSubscribe(at: number, now = Date.now()): boolean {
    return Number.isFinite(at) && now - at <= SUBSCRIBE_EVENT_MAX_AGE_MS;
}

function resolveSubKind(
    subscribe: NonNullable<SubscribeAlertOverlayState['lastSubscribe']>
): SubscribeSubKind {
    if (subscribe.subKind === 'resub' || subscribe.subKind === 'gift') return subscribe.subKind;
    return 'new';
}

async function postSubscribeAnnounce(
    session: Session,
    subscribeId: string,
    message: string
): Promise<void> {
    try {
        await apiFetch(API_ENDPOINTS.ALERTS_SUBSCRIBE_ANNOUNCE, session, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ subscribeId, message })
        });
    } catch {
        /* ignore announce failures in OBS */
    }
}

export function useSubscribeAlertOverlayRound(session: Session) {
    const urlConfig = useMemo(
        () =>
            typeof window !== 'undefined'
                ? parseSubscribeAlertUrlConfig(window.location.search)
                : parseSubscribeAlertUrlConfig(''),
        []
    );

    const { state, connected, stale, unauthorized, retrying, retry } = useOverlayMirror(
        'subscribe-alert',
        session
    );
    const remote = state as SubscribeAlertOverlayState;

    const [local, setLocal] = useState<SubscribeAlertOverlayState>(() =>
        emptySubscribeAlertOverlayState()
    );
    const [phase, setPhase] = useState<Phase>('idle');
    const handledId = useRef<string | null>(null);
    const primedRef = useRef(false);
    const lastReactAt = useRef(0);
    const hideTimer = useRef<number | null>(null);
    const leaveTimer = useRef<number | null>(null);

    const clearTimers = () => {
        if (hideTimer.current) window.clearTimeout(hideTimer.current);
        if (leaveTimer.current) window.clearTimeout(leaveTimer.current);
        hideTimer.current = null;
        leaveTimer.current = null;
    };

    useEffect(() => {
        unlockBitsConfettiAudio();
        return () => clearTimers();
    }, []);

    useEffect(() => {
        const subscribe = remote?.lastSubscribe;
        if (!connected) return;
        if (!subscribe?.id) {
            primedRef.current = true;
            return;
        }
        if (!primedRef.current) {
            primedRef.current = true;
            handledId.current = subscribe.id;
            return;
        }
        if (handledId.current === subscribe.id) return;
        if (!isFreshSubscribe(subscribe.at)) {
            handledId.current = subscribe.id;
            return;
        }
        const subKind = resolveSubKind(subscribe);
        if (!isSubscribeSubKindEnabled(urlConfig, subKind)) {
            handledId.current = subscribe.id;
            return;
        }
        if (isSubscribeLoginBlocked(subscribe.userLogin || subscribe.userName, urlConfig)) {
            handledId.current = subscribe.id;
            return;
        }
        const now = Date.now();
        if (now - lastReactAt.current < urlConfig.cooldownSec * 1000) {
            handledId.current = subscribe.id;
            return;
        }

        handledId.current = subscribe.id;
        lastReactAt.current = now;
        runSubscribeRound(
            { ...subscribe, subKind },
            urlConfig,
            session,
            setLocal,
            setPhase,
            clearTimers,
            hideTimer,
            leaveTimer
        );
    }, [connected, remote?.lastSubscribe, urlConfig, session]);

    const visible = phase !== 'idle' && Boolean(local.lastSubscribe);

    return {
        visible,
        display: local,
        urlConfig,
        phase,
        connected,
        stale,
        unauthorized,
        retrying,
        retry
    };
}

function runSubscribeRound(
    subscribe: NonNullable<SubscribeAlertOverlayState['lastSubscribe']>,
    urlConfig: SubscribeAlertUrlConfig,
    session: Session,
    setLocal: (updater: (prev: SubscribeAlertOverlayState) => SubscribeAlertOverlayState) => void,
    setPhase: (phase: Phase) => void,
    clearTimers: () => void,
    hideTimer: { current: number | null },
    leaveTimer: { current: number | null }
) {
    clearTimers();
    unlockBitsConfettiAudio();
    playBitsConfettiSound(urlConfig.alertSound, urlConfig.alertSoundVolume);
    if (
        urlConfig.confetti &&
        urlConfig.confettiSound !== 'none' &&
        urlConfig.confettiSound !== urlConfig.alertSound
    ) {
        playBitsConfettiSound(urlConfig.confettiSound, urlConfig.alertSoundVolume);
    }
    if (urlConfig.confetti && !prefersReducedMotion()) {
        fireBitsOverlayConfetti(120, 80);
    }

    const subKind = resolveSubKind(subscribe);
    const reactionImageUrl =
        urlConfig.reactionMode === 'image' ? pickSubscribeImageUrl(urlConfig) : null;
    const reactionMessageTemplate =
        urlConfig.reactionMode === 'message'
            ? pickSubscribeMessageTemplate(urlConfig, subKind)
            : null;

    const messageVars = buildSubscribeMessageVars(subscribe, urlConfig.tierDisplay);

    setPhase('react');
    setLocal(() => ({
        lastSubscribe: { ...subscribe, subKind },
        reactionImageUrl,
        reactionMessageTemplate,
        spinSeq: Date.now(),
        updatedAt: Date.now()
    }));

    if (urlConfig.announceChat && reactionMessageTemplate) {
        const message = formatSubscribeMessage(reactionMessageTemplate, messageVars);
        if (message) void postSubscribeAnnounce(session, subscribe.id, message);
    } else if (urlConfig.announceChat && urlConfig.reactionMode === 'image') {
        const caption = (urlConfig.messageTemplate || '').trim();
        const message = caption
            ? formatSubscribeMessage(caption, messageVars)
            : formatSubscribeMessage(
                  pickSubscribeMessageTemplate(urlConfig, subKind),
                  messageVars
              );
        if (message) void postSubscribeAnnounce(session, subscribe.id, message);
    }

    const holdMs = urlConfig.holdSec * 1000;
    const exitMs = prefersReducedMotion() ? 200 : animDurationMs(urlConfig.animSpeed, 'exit');
    hideTimer.current = window.setTimeout(() => {
        setPhase('leave');
        leaveTimer.current = window.setTimeout(() => {
            setPhase('idle');
            setLocal(() => emptySubscribeAlertOverlayState());
        }, exitMs);
    }, holdMs);
}
