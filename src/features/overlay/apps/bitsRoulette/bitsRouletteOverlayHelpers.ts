import type { RouletteUser } from '@/core/types/twitch';
import { BITS_ROULETTE_OPTIONS_HARD_MAX } from '@/features/alerts/lib/bitsRouletteUrl';

export function optionsToChatters(options: string[]): RouletteUser[] {
    return options.map((label, i) => ({
        user_login: `prize_${i + 1}`,
        user_name: label
    }));
}

export function decodeBase64UrlJson(token: string): string {
    const lastDot = token.lastIndexOf('.');
    if (lastDot <= 0) throw new Error('token');
    let padded = token.slice(0, lastDot).replace(/-/g, '+').replace(/_/g, '/');
    while (padded.length % 4) padded += '=';
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return new TextDecoder().decode(bytes);
}

export function isTwitchCdnAvatarUrl(url: string): boolean {
    try {
        const parsed = new URL(url);
        return (
            parsed.protocol === 'https:' &&
            (parsed.hostname === 'static-cdn.jtvnw.net' || parsed.hostname.endsWith('.jtvnw.net'))
        );
    } catch {
        return false;
    }
}

export function channelAvatarFromOverlayToken(token?: string): string | null {
    if (!token) return null;
    try {
        const data = JSON.parse(decodeBase64UrlJson(token)) as { profile_image_url?: string };
        const url = data.profile_image_url?.trim() || '';
        return url && isTwitchCdnAvatarUrl(url) ? url : null;
    } catch {
        return null;
    }
}

/** Aparición antes del giro — da tiempo a leer los premios. */
export const BITS_ENTER_MS = 900;
/** Duración de overlayPopOut. La entrada sigue en 0.45 s. */
export const BITS_POP_MS = 220;

export type BitsRoundPhase = 'idle' | 'enter' | 'spin' | 'result' | 'react' | 'leave';

export function maxPrizesFromOverlayToken(token?: string): number {
    if (!token) return BITS_ROULETTE_OPTIONS_HARD_MAX;
    try {
        const lastDot = token.lastIndexOf('.');
        if (lastDot <= 0) return BITS_ROULETTE_OPTIONS_HARD_MAX;
        const data = JSON.parse(decodeBase64UrlJson(token)) as { maxPrizes?: number };
        const max = Math.floor(Number(data.maxPrizes));
        if (max >= 2 && max <= BITS_ROULETTE_OPTIONS_HARD_MAX) return max;
    } catch {
        /* token ilegible: techo absoluto */
    }
    return BITS_ROULETTE_OPTIONS_HARD_MAX;
}