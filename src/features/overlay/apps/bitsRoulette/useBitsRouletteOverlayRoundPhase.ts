import { useCallback, useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import type { BitsRouletteOverlayState } from '@/features/overlay/lib/types';
import {
    BITS_POP_MS,
    type BitsRoundPhase
} from '@/features/overlay/apps/bitsRoulette/bitsRouletteOverlayHelpers';
import { prefersReducedMotion } from '@/features/overlay/apps/bitsRoulette/bitsRouletteOverlayRoundUtils';

export function useBitsRouletteOverlayRoundPhase(
    setLocal: Dispatch<SetStateAction<BitsRouletteOverlayState>>
) {
    const [phase, setPhase] = useState<BitsRoundPhase>('idle');

    const timersRef = useRef<number[]>([]);
    /** Cierre de la ronda: no entra en timersRef para que ningún re-render lo cancele. */
    const hideTimerRef = useRef<number | null>(null);
    const leavingRef = useRef(false);

    const clearSpinTimers = useCallback(() => {
        for (const id of timersRef.current) window.clearTimeout(id);
        timersRef.current = [];
    }, []);

    const schedule = useCallback((fn: () => void, ms: number) => {
        const id = window.setTimeout(fn, ms);
        timersRef.current.push(id);
        return id;
    }, []);

    const forceHide = useCallback(() => {
        leavingRef.current = false;
        if (hideTimerRef.current !== null) {
            window.clearTimeout(hideTimerRef.current);
            hideTimerRef.current = null;
        }
        clearSpinTimers();
        setPhase('idle');
        setLocal((prev) => ({
            ...prev,
            winner: null,
            isOpen: false,
            isSpinning: false,
            updatedAt: Date.now()
        }));
    }, [clearSpinTimers, setLocal]);

    const requestLeave = useCallback(() => {
        if (leavingRef.current) return;
        if (prefersReducedMotion()) {
            forceHide();
            return;
        }
        leavingRef.current = true;
        setPhase('leave');
    }, [forceHide]);

    const armHide = useCallback(
        (ms: number) => {
            if (hideTimerRef.current !== null) window.clearTimeout(hideTimerRef.current);
            hideTimerRef.current = window.setTimeout(() => {
                hideTimerRef.current = null;
                requestLeave();
            }, ms);
        },
        [requestLeave]
    );

    useEffect(
        () => () => {
            clearSpinTimers();
            if (hideTimerRef.current !== null) window.clearTimeout(hideTimerRef.current);
        },
        [clearSpinTimers]
    );

    useEffect(() => {
        if (phase !== 'leave') return;
        const id = window.setTimeout(() => forceHide(), BITS_POP_MS);
        return () => window.clearTimeout(id);
    }, [phase, forceHide]);

    return {
        phase,
        setPhase,
        schedule,
        clearSpinTimers,
        armHide,
        requestLeave,
        leavingRef
    };
}