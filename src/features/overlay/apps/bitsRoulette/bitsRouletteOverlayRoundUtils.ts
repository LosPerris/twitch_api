import type { BitsRouletteUrlConfig } from '@/features/alerts/lib/bitsRouletteTypes';
import { isCheerFresh, matchesBitsThreshold } from '@/features/alerts/lib/bitsRouletteUrl';
import type { BitsRouletteOverlayState } from '@/features/overlay/lib/types';
import type { Session } from '@/core/config/config';
import { API_ENDPOINTS } from '@/core/config/config';
import { withApiCredentials } from '@/core/auth/apiCredentials';
import { overlayAuthHeaders } from '@/features/overlay/lib/overlayApi';
import type { useTranslation } from '@/core/i18n/I18nContext';
import type { BitsRoundPhase } from '@/features/overlay/apps/bitsRoulette/bitsRouletteOverlayHelpers';
import { optionsToChatters } from '@/features/overlay/apps/bitsRoulette/bitsRouletteOverlayHelpers';

export type OverlayLocale = ReturnType<typeof useTranslation>['locale'];

export type BitsOverlayCheer = NonNullable<BitsRouletteOverlayState['lastCheer']>;

const BITS_OVERLAY_CONFETTI_COLORS = ['#9146ff', '#a78bfa', '#7c3aed', '#c4b5fd', '#6d28d9'];

export function prefersReducedMotion(): boolean {
    return (
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
}

export function fireBitsOverlayConfetti(particleCount: number, spread: number): void {
    void import('canvas-confetti').then(({ default: confetti }) => {
        confetti({
            particleCount,
            spread,
            origin: { y: 0.55 },
            colors: BITS_OVERLAY_CONFETTI_COLORS
        });
    });
}

export function createInitialBitsRouletteLocalState(
    options: string[]
): BitsRouletteOverlayState {
    return {
        chatters: optionsToChatters(options),
        isOpen: false,
        isSpinning: false,
        wheelRotation: 0,
        wheelTransition: 'none',
        winner: null,
        lastSpinCount: options.length,
        spinSeq: 0,
        updatedAt: Date.now(),
        lastCheer: null
    };
}

export function buildBitsRouletteDisplayState(
    local: BitsRouletteOverlayState,
    options: string[],
    phase: BitsRoundPhase
): BitsRouletteOverlayState {
    return {
        ...local,
        chatters: local.chatters.length ? local.chatters : optionsToChatters(options),
        // isOpen solo durante la aparición. Si se queda en true, la ruleta no se apaga nunca.
        isOpen: phase === 'enter'
    };
}

export type CheerRoundDecision =
    | { kind: 'skip' }
    | { kind: 'ack'; cheerId: string }
    | { kind: 'wait' }
    /** Consume cooldown after passing busy gate (p. ej. imagen sin URL). */
    | { kind: 'dismiss'; cheer: BitsOverlayCheer }
    | { kind: 'react'; cheer: BitsOverlayCheer }
    | { kind: 'spin'; cheer: BitsOverlayCheer };

export function decideCheerRoundAction(input: {
    cheer: BitsRouletteOverlayState['lastCheer'] | undefined;
    handledCheerId: string | null;
    urlConfig: BitsRouletteUrlConfig;
    lastSpinAtMs: number;
    now: number;
    phase: BitsRoundPhase;
    isSpinning: boolean;
    isOpen: boolean;
    leaving: boolean;
}): CheerRoundDecision {
    const { cheer, urlConfig } = input;
    if (!cheer?.id || cheer.id === input.handledCheerId) return { kind: 'skip' };
    if (!isCheerFresh(cheer.at)) return { kind: 'ack', cheerId: cheer.id };
    if (!matchesBitsThreshold(cheer.bits, urlConfig.threshold, urlConfig.matchMode)) {
        return { kind: 'ack', cheerId: cheer.id };
    }
    if (input.now - input.lastSpinAtMs < urlConfig.cooldownSec * 1000) {
        return { kind: 'ack', cheerId: cheer.id };
    }
    if (input.phase !== 'idle' || input.isSpinning || input.isOpen || input.leaving) {
        return { kind: 'wait' };
    }
    if (urlConfig.reactionMode === 'message' || urlConfig.reactionMode === 'image') {
        if (urlConfig.reactionMode === 'image') {
            const hasImage =
                (urlConfig.imageUrls?.length ?? 0) > 0 || Boolean(urlConfig.imageUrl);
            if (!hasImage) return { kind: 'dismiss', cheer };
        }
        return { kind: 'react', cheer };
    }
    return { kind: 'spin', cheer };
}

export function computeRouletteSpinMetrics(currentRotation: number): {
    duration: number;
    targetRotation: number;
} {
    const extraTurns = 5 + Math.random() * 4;
    const totalDelta = 360 * extraTurns + Math.random() * 360;
    const duration = Math.round(4200 + Math.random() * 2800);
    const targetRotation = currentRotation + totalDelta;
    return { duration, targetRotation };
}

export function postBitsRouletteWinnerAnnounce(
    session: Session,
    locale: OverlayLocale,
    cheerId: string,
    prize: string
): void {
    void fetch(
        API_ENDPOINTS.ALERTS_BITS_ROULETTE_ANNOUNCE,
        withApiCredentials({
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...overlayAuthHeaders(session)
            },
            body: JSON.stringify({
                cheerId,
                prize,
                lang: locale === 'en' || locale === 'pt' ? locale : 'es'
            })
        })
    ).catch(() => undefined);
}