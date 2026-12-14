import { useEffect, useMemo, useRef, useState } from 'react';
import { API_ENDPOINTS, type Session } from '@/core/config/config';
import { apiFetch } from '@/core/auth';
import {
    playBitsConfettiSound,
    unlockBitsConfettiAudio
} from '@/features/alerts/lib/bitsConfettiSound';
import {
    RAID_EVENT_MAX_AGE_MS,
    formatRaidMessage,
    isRaidLoginBlocked,
    parseRaidAlertUrlConfig,
    pickRaidImageUrl,
    pickRaidMessageTemplate,
    type RaidAlertUrlConfig
} from '@/features/alerts/lib/raidAlertUrl';
import { animDurationMs } from '@/features/commands/lib/shoutoutOverlayStyles';
import { useOverlayMirror } from '@/features/overlay/hooks/useOverlayMirror';
import {
    emptyRaidAlertOverlayState,
    type RaidAlertOverlayState
} from '@/features/overlay/lib/types';
import {
    fireBitsOverlayConfetti,
    prefersReducedMotion
} from '@/features/overlay/apps/bitsRoulette/bitsRouletteOverlayRoundUtils';

type Phase = 'idle' | 'react' | 'leave';

function isFreshRaid(at: number, now = Date.now()): boolean {
    return Number.isFinite(at) && now - at <= RAID_EVENT_MAX_AGE_MS;
}

async function postRaidAnnounce(
    session: Session,
    raidId: string,
    message: string
): Promise<void> {
    try {
        await apiFetch(API_ENDPOINTS.ALERTS_RAID_ANNOUNCE, session, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ raidId, message })
        });
    } catch {
        /* ignore announce failures in OBS */
    }
}

export function useRaidAlertOverlayRound(session: Session) {
    const urlConfig = useMemo(
        () =>
            typeof window !== 'undefined'
                ? parseRaidAlertUrlConfig(window.location.search)
                : parseRaidAlertUrlConfig(''),
        []
    );

    const { state, connected, stale, unauthorized, retrying, retry } = useOverlayMirror(
        'raid-alert',
        session
    );
    const remote = state as RaidAlertOverlayState;

    const [local, setLocal] = useState<RaidAlertOverlayState>(() => emptyRaidAlertOverlayState());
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
        const raid = remote?.lastRaid;
        if (!connected) return;
        if (!raid?.id) {
            primedRef.current = true;
            return;
        }
        if (!primedRef.current) {
            primedRef.current = true;
            handledId.current = raid.id;
            return;
        }
        if (handledId.current === raid.id) return;
        if (!isFreshRaid(raid.at)) {
            handledId.current = raid.id;
            return;
        }
        if (
            isRaidLoginBlocked(raid.userLogin || raid.userName, urlConfig)
        ) {
            handledId.current = raid.id;
            return;
        }
        const now = Date.now();
        if (now - lastReactAt.current < urlConfig.cooldownSec * 1000) {
            handledId.current = raid.id;
            return;
        }

        handledId.current = raid.id;
        lastReactAt.current = now;
        runRaidRound(raid, urlConfig, session, setLocal, setPhase, clearTimers, hideTimer, leaveTimer);
    }, [connected, remote?.lastRaid, urlConfig, session]);

    const visible = phase !== 'idle' && Boolean(local.lastRaid);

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

function runRaidRound(
    raid: NonNullable<RaidAlertOverlayState['lastRaid']>,
    urlConfig: RaidAlertUrlConfig,
    session: Session,
    setLocal: (updater: (prev: RaidAlertOverlayState) => RaidAlertOverlayState) => void,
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
        urlConfig.reactionMode === 'image' ? pickRaidImageUrl(urlConfig) : null;
    const reactionMessageTemplate =
        urlConfig.reactionMode === 'message' ? pickRaidMessageTemplate(urlConfig) : null;

    const messageVars = {
        name: raid.userName || raid.userLogin || '',
        user: raid.userLogin || raid.userName || '',
        viewers: raid.viewers
    };

    setPhase('react');
    setLocal(() => ({
        lastRaid: raid,
        reactionImageUrl,
        reactionMessageTemplate,
        spinSeq: Date.now(),
        updatedAt: Date.now()
    }));

    if (urlConfig.announceChat && reactionMessageTemplate) {
        const message = formatRaidMessage(reactionMessageTemplate, messageVars);
        if (message) void postRaidAnnounce(session, raid.id, message);
    } else if (urlConfig.announceChat && urlConfig.reactionMode === 'image') {
        const caption = (urlConfig.messageTemplate || '').trim();
        const message = caption
            ? formatRaidMessage(caption, messageVars)
            : formatRaidMessage('¡Gracias por el raid, {name} ({viewers})!', messageVars);
        if (message) void postRaidAnnounce(session, raid.id, message);
    }

    const holdMs = urlConfig.holdSec * 1000;
    const exitMs = prefersReducedMotion()
        ? 200
        : animDurationMs(urlConfig.animSpeed, 'exit');
    hideTimer.current = window.setTimeout(() => {
        setPhase('leave');
        leaveTimer.current = window.setTimeout(() => {
            setPhase('idle');
            setLocal(() => emptyRaidAlertOverlayState());
        }, exitMs);
    }, holdMs);
}
