import { useEffect, useMemo, useRef, useState } from 'react';
import { useOverlayMirror } from '@/features/overlay/hooks/useOverlayMirror';
import { useRouletteOverlayVisible } from '@/features/overlay/hooks/useOverlayVisibilityClock';
import type { BitsRouletteOverlayState } from '@/features/overlay/lib/types';
import type { Session } from '@/core/config/config';
import { useSession } from '@/core/session/useSession';
import { parseBitsRouletteUrlConfig } from '@/features/alerts/lib/bitsRouletteUrl';
import { unlockBitsConfettiAudio } from '@/features/alerts/lib/bitsConfettiSound';
import {
    channelAvatarFromOverlayToken,
    maxPrizesFromOverlayToken
} from '@/features/overlay/apps/bitsRoulette/bitsRouletteOverlayHelpers';
import {
    buildBitsRouletteDisplayState,
    createInitialBitsRouletteLocalState,
    type OverlayLocale
} from '@/features/overlay/apps/bitsRoulette/bitsRouletteOverlayRoundUtils';
import { useBitsRouletteOverlayRoundPhase } from '@/features/overlay/apps/bitsRoulette/useBitsRouletteOverlayRoundPhase';
import { useBitsRouletteOverlayCheerRound } from '@/features/overlay/apps/bitsRoulette/useBitsRouletteOverlayCheerRound';

export function useBitsRouletteOverlayRound(session: Session, locale: OverlayLocale) {
    const { session: panelSession } = useSession();
    const maxPrizes = useMemo(
        () => maxPrizesFromOverlayToken(session.overlayToken),
        [session.overlayToken]
    );
    const urlConfig = useMemo(
        () =>
            typeof window !== 'undefined'
                ? parseBitsRouletteUrlConfig(window.location.search, maxPrizes)
                : parseBitsRouletteUrlConfig('', maxPrizes),
        [maxPrizes]
    );
    const winnerHoldMs = urlConfig.winnerHoldSec * 1000;

    const channelAvatar = useMemo(
        () =>
            panelSession?.profile_image_url?.trim() ||
            session.profile_image_url?.trim() ||
            channelAvatarFromOverlayToken(session.overlayToken) ||
            null,
        [panelSession?.profile_image_url, session.profile_image_url, session.overlayToken]
    );

    const { state, connected, stale, unauthorized, retrying, retry } = useOverlayMirror(
        'bits-roulette',
        session
    );
    const remote = state as BitsRouletteOverlayState;

    const [local, setLocal] = useState<BitsRouletteOverlayState>(() =>
        createInitialBitsRouletteLocalState(urlConfig.options)
    );

    const {
        phase,
        setPhase,
        schedule,
        clearSpinTimers,
        armHide,
        requestLeave,
        leavingRef
    } = useBitsRouletteOverlayRoundPhase(setLocal);

    const handledCheerId = useRef<string | null>(null);
    /** El primer poll solo ancla el cheer que ya estaba en KV. No se gira al recargar OBS. */
    const primedRef = useRef(false);
    const lastSpinAt = useRef(0);
    const wheelRotationRef = useRef(0);
    const roundTokenRef = useRef(0);
    wheelRotationRef.current = local.wheelRotation;

    useEffect(() => {
        unlockBitsConfettiAudio();
    }, []);

    useBitsRouletteOverlayCheerRound(
        connected,
        remote?.lastCheer,
        urlConfig,
        locale,
        session,
        winnerHoldMs,
        local,
        setLocal,
        wheelRotationRef,
        roundTokenRef,
        handledCheerId,
        primedRef,
        lastSpinAt,
        { phase, setPhase, schedule, clearSpinTimers, armHide, leavingRef }
    );

    const display = buildBitsRouletteDisplayState(local, urlConfig.options, phase);

    const wheelVisible = useRouletteOverlayVisible(display, winnerHoldMs);
    const isRouletteMode = urlConfig.reactionMode === 'roulette';
    const visible = isRouletteMode ? wheelVisible : phase === 'react' || phase === 'leave';

    useEffect(() => {
        if (!isRouletteMode) return;
        if (wheelVisible || phase === 'enter' || phase === 'spin' || phase === 'leave') return;
        if (!local.winner && !local.isOpen && phase === 'idle') return;
        requestLeave();
    }, [isRouletteMode, wheelVisible, phase, local.winner, local.isOpen, requestLeave]);

    return {
        connected,
        stale,
        unauthorized,
        retrying,
        retry,
        display,
        phase,
        urlConfig,
        channelAvatar,
        isRouletteMode,
        visible
    };
}