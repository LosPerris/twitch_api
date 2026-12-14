import type { BitsConfettiSoundId } from '@/features/alerts/lib/bitsConfettiSound';

export type BitsMatchMode = 'exact' | 'min';
export type BitsWinnerCardStyle = 'glass' | 'solid' | 'none';
export type BitsReactionMode = 'roulette' | 'message' | 'image';
export type BitsImagePickMode = 'random' | 'sequential';
export type BitsLayoutAlign = 'center' | 'tl' | 'tr' | 'bl' | 'br';
export type BitsFontSize = 'sm' | 'md' | 'lg';
export type BitsFontFamily = 'sans' | 'display' | 'mono' | 'rounded';
export type BitsLayoutOffset = { x: number; y: number };
export type { BitsConfettiSoundId };

export interface BitsRouletteUrlConfig {
    threshold: number;
    matchMode: BitsMatchMode;
    options: string[];
    cooldownSec: number;
    announceChat: boolean;
    showDonor: boolean;
    confetti: boolean;
    confettiSound: BitsConfettiSoundId;
    cardStyle: BitsWinnerCardStyle;
    frameShape: 'none' | 'card' | 'pill';
    borderWidth: number;
    radiusPx: number;
    blurPx: number;
    frameOpacity: number;
    letterSpacing: number;
    textOpacity: number;
    outlineWidth: number;
    winnerHoldSec: number;
    spinBanner: string;
    reactionMode: BitsReactionMode;
    imageUrl: string;
    imageUrls: string[];
    imagePickMode: BitsImagePickMode;
    messageTemplate: string;
    messageTemplates: string[];
    layoutAlign: BitsLayoutAlign;
    layoutOffset: BitsLayoutOffset;
    fontSize: BitsFontSize;
    fontFamily: BitsFontFamily;
}

export const DEFAULT_BITS_MESSAGE_TEMPLATE = '{name} cheerió {bits} bits';
export const DEFAULT_BITS_LAYOUT_OFFSET: BitsLayoutOffset = { x: 50, y: 50 };

export const BITS_LAYOUT_ALIGNS: BitsLayoutAlign[] = ['center', 'tl', 'tr', 'bl', 'br'];
export const BITS_FONT_SIZES: BitsFontSize[] = ['sm', 'md', 'lg'];
export const BITS_FONT_FAMILIES: BitsFontFamily[] = ['sans', 'display', 'mono', 'rounded'];

export const DEFAULT_BITS_ROULETTE_URL: BitsRouletteUrlConfig = {
    threshold: 100,
    matchMode: 'exact',
    options: ['Premio 1', 'Premio 2', 'Premio 3'],
    cooldownSec: 45,
    announceChat: false,
    showDonor: false,
    confetti: false,
    confettiSound: 'none',
    cardStyle: 'glass',
    frameShape: 'card',
    borderWidth: 1,
    radiusPx: 16,
    blurPx: 16,
    frameOpacity: 100,
    letterSpacing: 0,
    textOpacity: 100,
    outlineWidth: 0,
    winnerHoldSec: 10,
    spinBanner: '',
    reactionMode: 'roulette',
    imageUrl: '',
    imageUrls: [],
    imagePickMode: 'random',
    messageTemplate: DEFAULT_BITS_MESSAGE_TEMPLATE,
    messageTemplates: [DEFAULT_BITS_MESSAGE_TEMPLATE],
    layoutAlign: 'center',
    layoutOffset: { ...DEFAULT_BITS_LAYOUT_OFFSET },
    fontSize: 'md',
    fontFamily: 'sans'
};

export const BITS_WINNER_HOLD_MIN_SEC = 3;
export const BITS_WINNER_HOLD_MAX_SEC = 15;

export const DEFAULT_BITS_SPIN_BANNER = '{name} giró la ruleta con {bits} bits';
export const BITS_SPIN_BANNER_MAX = 80;
export const BITS_MESSAGE_TEMPLATE_MAX = 120;
export const BITS_IMAGE_URL_MAX = 500;

export const BITS_MESSAGE_TEMPLATES_MAX = 5;
export const BITS_MESSAGE_TEMPLATES_MIN = 1;
export const BITS_ROULETTE_PREF = 'bits_roulette_url_config';
export const BITS_IMAGE_URLS_MAX = 5;
export const BITS_IMAGE_URLS_MIN = 1;

/** Techo absoluto (Partner). El panel corta antes según plan. */
export const BITS_ROULETTE_OPTIONS_HARD_MAX = 10;
export const BITS_ROULETTE_OPTIONS_MIN = 2;

/** Fallback FE si el perfil aún no cargó — alineado con USER_ROLES. */
export const BITS_ROULETTE_OPTIONS_BY_ROLE: Record<string, number> = {
    default: 4,
    pro: 5,
    vip: 8,
    partner: 10
};

/** Un cheer más viejo que esto no debe girar (replay al recargar OBS). */
export const BITS_CHEER_MAX_AGE_MS = 3 * 60 * 1000;