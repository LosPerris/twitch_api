import { useEffect, type Dispatch, type MutableRefObject, type SetStateAction } from 'react';
import type { BitsRouletteUrlConfig } from '@/features/alerts/lib/bitsRouletteTypes';
import {
    pickBitsImageUrl,
    pickBitsMessageTemplate
} from '@/features/alerts/lib/bitsRouletteNormalize';
import type { BitsRouletteOverlayState } from '@/features/overlay/lib/types';
import type { Session } from '@/core/config/config';
import { winnerIndex } from '@/features/tools/roulette/lib/wheelUtils';
import { playBitsConfettiSound, unlockBitsConfettiAudio } from '@/features/alerts/lib/bitsConfettiSound';
import {
    BITS_ENTER_MS,
    type BitsRoundPhase,
    optionsToChatters
} from '@/features/overlay/apps/bitsRoulette/bitsRouletteOverlayHelpers';
import {
    computeRouletteSpinMetrics,
    decideCheerRoundAction,
    fireBitsOverlayConfetti,
    postBitsRouletteWinnerAnnounce,
    prefersReducedMotion,
    type BitsOverlayCheer,
    type OverlayLocale
} from '@/features/overlay/apps/bitsRoulette/bitsRouletteOverlayRoundUtils';

type RoundPhaseControls = {
    phase: BitsRoundPhase;
    setPhase: Dispatch<SetStateAction<BitsRoundPhase>>;
    schedule: (fn: () => void, ms: number) => number;
    clearSpinTimers: () => void;
    armHide: (ms: number) => void;
    leavingRef: MutableRefObject<boolean>;
};

export function useBitsRouletteOverlayCheerRound(
    connected: boolean,
    lastCheer: BitsRouletteOverlayState['lastCheer'] | undefined,
    urlConfig: BitsRouletteUrlConfig,
    locale: OverlayLocale,
    session: Session,
    winnerHoldMs: number,
    local: BitsRouletteOverlayState,
    setLocal: Dispatch<SetStateAction<BitsRouletteOverlayState>>,
    wheelRotationRef: MutableRefObject<number>,
    roundTokenRef: MutableRefObject<number>,
    handledCheerId: MutableRefObject<string | null>,
    primedRef: MutableRefObject<boolean>,
    lastSpinAt: MutableRefObject<number>,
    phaseControls: RoundPhaseControls
) {
    const { phase, setPhase, schedule, clearSpinTimers, armHide, leavingRef } = phaseControls;

    useEffect(() => {
        if (!connected) return;
        const cheer = lastCheer;
        if (!primedRef.current) {
            primedRef.current = true;
            handledCheerId.current = cheer?.id ?? null;
            return;
        }

        const decision = decideCheerRoundAction({
            cheer,
            handledCheerId: handledCheerId.current,
            urlConfig,
            lastSpinAtMs: lastSpinAt.current,
            now: Date.now(),
            phase,
            isSpinning: local.isSpinning,
            isOpen: local.isOpen,
            leaving: leavingRef.current
        });

        if (decision.kind === 'skip' || decision.kind === 'wait') return;
        if (decision.kind === 'ack') {
            handledCheerId.current = decision.cheerId;
            return;
        }
        if (decision.kind === 'dismiss') {
            handledCheerId.current = decision.cheer.id;
            lastSpinAt.current = Date.now();
            return;
        }

        const activeCheer = decision.cheer;
        handledCheerId.current = activeCheer.id;
        lastSpinAt.current = Date.now();

        if (decision.kind === 'react') {
            runReactionRound(
                activeCheer,
                urlConfig,
                winnerHoldMs,
                clearSpinTimers,
                armHide,
                setPhase,
                setLocal
            );
            return;
        }

        runRouletteSpinRound({
            cheer: activeCheer,
            urlConfig,
            locale,
            session,
            winnerHoldMs,
            wheelRotationRef,
            roundTokenRef,
            clearSpinTimers,
            schedule,
            armHide,
            setPhase,
            setLocal
        });
    }, [
        connected,
        lastCheer,
        urlConfig,
        local.isSpinning,
        local.isOpen,
        phase,
        locale,
        session,
        armHide,
        clearSpinTimers,
        schedule,
        winnerHoldMs,
        setLocal,
        setPhase,
        wheelRotationRef,
        roundTokenRef,
        handledCheerId,
        primedRef,
        lastSpinAt,
        leavingRef
    ]);
}

function runReactionRound(
    cheer: BitsOverlayCheer,
    urlConfig: BitsRouletteUrlConfig,
    winnerHoldMs: number,
    clearSpinTimers: () => void,
    armHide: (ms: number) => void,
    setPhase: Dispatch<SetStateAction<BitsRoundPhase>>,
    setLocal: Dispatch<SetStateAction<BitsRouletteOverlayState>>
) {
    clearSpinTimers();
    unlockBitsConfettiAudio();
    playBitsConfettiSound(urlConfig.confettiSound);
    if (urlConfig.confetti && !prefersReducedMotion()) {
        fireBitsOverlayConfetti(120, 80);
    }
    const reactionImageUrl =
        urlConfig.reactionMode === 'image' ? pickBitsImageUrl(urlConfig) : null;
    const reactionMessageTemplate =
        urlConfig.reactionMode === 'message' ? pickBitsMessageTemplate(urlConfig) : null;
    setPhase('react');
    setLocal((prev) => ({
        ...prev,
        winner: null,
        isOpen: false,
        isSpinning: false,
        lastCheer: cheer,
        reactionImageUrl,
        reactionMessageTemplate,
        spinSeq: Date.now(),
        updatedAt: Date.now()
    }));
    armHide(winnerHoldMs);
}

function runRouletteSpinRound(input: {
    cheer: BitsOverlayCheer;
    urlConfig: BitsRouletteUrlConfig;
    locale: OverlayLocale;
    session: Session;
    winnerHoldMs: number;
    wheelRotationRef: MutableRefObject<number>;
    roundTokenRef: MutableRefObject<number>;
    clearSpinTimers: () => void;
    schedule: (fn: () => void, ms: number) => number;
    armHide: (ms: number) => void;
    setPhase: Dispatch<SetStateAction<BitsRoundPhase>>;
    setLocal: Dispatch<SetStateAction<BitsRouletteOverlayState>>;
}) {
    const {
        cheer,
        urlConfig,
        locale,
        session,
        winnerHoldMs,
        wheelRotationRef,
        roundTokenRef,
        clearSpinTimers,
        schedule,
        armHide,
        setPhase,
        setLocal
    } = input;

    clearSpinTimers();
    const token = ++roundTokenRef.current;

    const chatters = optionsToChatters(urlConfig.options);
    const { duration, targetRotation } = computeRouletteSpinMetrics(wheelRotationRef.current);
    const spinSeq = Date.now();
    const reduced = prefersReducedMotion();

    const revealWinner = () => {
        if (roundTokenRef.current !== token) return;
        const idx = winnerIndex(targetRotation, chatters.length, 'top');
        setPhase('result');
        setLocal((prev) => ({
            ...prev,
            isSpinning: false,
            isOpen: false,
            wheelRotation: targetRotation,
            wheelTransition: 'none',
            winner: chatters[idx] ?? null,
            updatedAt: Date.now()
        }));
        if (urlConfig.confetti && !prefersReducedMotion()) {
            fireBitsOverlayConfetti(160, 90);
        }
        playBitsConfettiSound(urlConfig.confettiSound);
        armHide(winnerHoldMs);
        if (urlConfig.announceChat && chatters[idx]) {
            postBitsRouletteWinnerAnnounce(session, locale, cheer.id, chatters[idx].user_name);
        }
    };

    unlockBitsConfettiAudio();
    setPhase('enter');
    setLocal((prev) => ({
        ...prev,
        chatters,
        isOpen: true,
        isSpinning: false,
        winner: null,
        lastSpinCount: chatters.length,
        spinSeq,
        targetRotation,
        spinDuration: duration,
        wheelTransition: 'none',
        lastCheer: cheer,
        updatedAt: Date.now()
    }));

    const startSpin = () => {
        if (roundTokenRef.current !== token) return;
        if (reduced) {
            revealWinner();
            return;
        }

        setPhase('spin');
        setLocal((prev) => ({
            ...prev,
            isSpinning: true,
            wheelTransition: 'none',
            updatedAt: Date.now()
        }));

        schedule(() => {
            if (roundTokenRef.current !== token) return;
            const transition = `transform ${duration}ms cubic-bezier(0.15, 0.85, 0.25, 1)`;
            setLocal((prev) => ({
                ...prev,
                wheelTransition: transition,
                wheelRotation: targetRotation,
                updatedAt: Date.now()
            }));
            schedule(() => revealWinner(), duration + 80);
        }, 40);
    };

    schedule(startSpin, reduced ? 0 : BITS_ENTER_MS);
    // Red de seguridad: si el giro no cierra, igual se apaga.
    armHide(BITS_ENTER_MS + duration + winnerHoldMs + 1500);
}