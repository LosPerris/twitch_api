import { useEffect, useMemo, useRef, useState } from 'react';
import { API_ENDPOINTS, type Session } from '@/core/config/config';
import { apiFetch } from '@/core/auth';
import {
    playBitsConfettiSound,
    unlockBitsConfettiAudio
} from '@/features/alerts/lib/bitsConfettiSound';
import {
    FOLLOW_EVENT_MAX_AGE_MS,
    formatFollowMessage,
    isFollowLoginBlocked,
    parseFollowAlertUrlConfig,
    pickFollowImageUrl,
    pickFollowMessageTemplate,
    type FollowAlertUrlConfig
} from '@/features/alerts/lib/followAlertUrl';
import { animDurationMs } from '@/features/commands/lib/shoutoutOverlayStyles';
import { useOverlayMirror } from '@/features/overlay/hooks/useOverlayMirror';
import {
    emptyFollowAlertOverlayState,
    type FollowAlertOverlayState
} from '@/features/overlay/lib/types';
import {
    fireBitsOverlayConfetti,
    prefersReducedMotion
} from '@/features/overlay/apps/bitsRoulette/bitsRouletteOverlayRoundUtils';

type Phase = 'idle' | 'react' | 'leave';

function isFreshFollow(at: number, now = Date.now()): boolean {
    return Number.isFinite(at) && now - at <= FOLLOW_EVENT_MAX_AGE_MS;
}

async function postFollowAnnounce(
    session: Session,
    followId: string,
    message: string
): Promise<void> {
    try {
        await apiFetch(API_ENDPOINTS.ALERTS_FOLLOW_ANNOUNCE, session, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ followId, message })
        });
    } catch {
        /* ignore announce failures in OBS */
    }
}

export function useFollowAlertOverlayRound(session: Session) {
    const urlConfig = useMemo(
        () =>
            typeof window !== 'undefined'
                ? parseFollowAlertUrlConfig(window.location.search)
                : parseFollowAlertUrlConfig(''),
        []
    );

    const { state, connected, stale, unauthorized, retrying, retry } = useOverlayMirror(
        'follow-alert',
        session
    );
    const remote = state as FollowAlertOverlayState;

    const [local, setLocal] = useState<FollowAlertOverlayState>(() => emptyFollowAlertOverlayState());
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
        const follow = remote?.lastFollow;
        if (!connected) return;
        if (!follow?.id) {
            primedRef.current = true;
            return;
        }
        if (!primedRef.current) {
            primedRef.current = true;
            handledId.current = follow.id;
            return;
        }
        if (handledId.current === follow.id) return;
        if (!isFreshFollow(follow.at)) {
            handledId.current = follow.id;
            return;
        }
        if (
            isFollowLoginBlocked(follow.userLogin || follow.userName, urlConfig)
        ) {
            handledId.current = follow.id;
            return;
        }
        const now = Date.now();
        if (now - lastReactAt.current < urlConfig.cooldownSec * 1000) {
            handledId.current = follow.id;
            return;
        }

        handledId.current = follow.id;
        lastReactAt.current = now;
        runFollowRound(follow, urlConfig, session, setLocal, setPhase, clearTimers, hideTimer, leaveTimer);
    }, [connected, remote?.lastFollow, urlConfig, session]);

    const visible = phase !== 'idle' && Boolean(local.lastFollow);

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

function runFollowRound(
    follow: NonNullable<FollowAlertOverlayState['lastFollow']>,
    urlConfig: FollowAlertUrlConfig,
    session: Session,
    setLocal: (updater: (prev: FollowAlertOverlayState) => FollowAlertOverlayState) => void,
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

    const reactionImageUrl =
        urlConfig.reactionMode === 'image' ? pickFollowImageUrl(urlConfig) : null;
    const reactionMessageTemplate =
        urlConfig.reactionMode === 'message' ? pickFollowMessageTemplate(urlConfig) : null;

    const messageVars = {
        name: follow.userName || follow.userLogin || '',
        user: follow.userLogin || follow.userName || '',
        count: follow.followerCount
    };

    setPhase('react');
    setLocal(() => ({
        lastFollow: follow,
        reactionImageUrl,
        reactionMessageTemplate,
        spinSeq: Date.now(),
        updatedAt: Date.now()
    }));

    if (urlConfig.announceChat && reactionMessageTemplate) {
        const message = formatFollowMessage(reactionMessageTemplate, messageVars);
        if (message) void postFollowAnnounce(session, follow.id, message);
    } else if (urlConfig.announceChat && urlConfig.reactionMode === 'image') {
        const caption = (urlConfig.messageTemplate || '').trim();
        const message = caption
            ? formatFollowMessage(caption, messageVars)
            : formatFollowMessage('¡Gracias por seguir, {name}!', messageVars);
        if (message) void postFollowAnnounce(session, follow.id, message);
    }

    const holdMs = urlConfig.holdSec * 1000;
    const exitMs = prefersReducedMotion()
        ? 200
        : animDurationMs(urlConfig.animSpeed, 'exit');
    hideTimer.current = window.setTimeout(() => {
        setPhase('leave');
        leaveTimer.current = window.setTimeout(() => {
            setPhase('idle');
            setLocal(() => emptyFollowAlertOverlayState());
        }, exitMs);
    }, holdMs);
}
