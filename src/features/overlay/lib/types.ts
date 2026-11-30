import type { RouletteUser } from '@/core/types/twitch';

export type OverlayTool = 'roulette' | 'trends' | 'questions' | 'bits-roulette' | 'shoutout';

export type ShoutoutClipMode = 'most_viewed' | 'latest' | 'random';

export const OVERLAY_PAGE_PATHS: Record<OverlayTool, string> = {
    roulette: '/overlay/roulette/',
    trends: '/overlay/trends/',
    questions: '/overlay/questions/',
    'bits-roulette': '/overlay/bits-roulette/',
    shoutout: '/overlay/shoutout/'
};

export function isRouletteLikeOverlay(tool: OverlayTool): boolean {
    return tool === 'roulette' || tool === 'bits-roulette';
}

export interface RouletteOverlayState {
    chatters: RouletteUser[];
    isOpen: boolean;
    isSpinning: boolean;
    wheelRotation: number;
    wheelTransition: string;
    winner: RouletteUser | null;
    lastSpinCount: number;
    spinSeq: number;
    targetRotation?: number;
    spinDuration?: number;
    wheelColor?: string;
    updatedAt: number;
}

export interface BitsRouletteOverlayState extends RouletteOverlayState {
    lastCheer?: {
        id: string;
        bits: number;
        userName?: string;
        at: number;
    } | null;
    reactionImageUrl?: string | null;
    reactionMessageTemplate?: string | null;
}

export interface TrendsOverlayState {
    tracking: boolean;
    remaining: number;
    timerEnded: boolean;
    wordCounts: Record<string, number>;
    minutes: number;
    displayName: string;
    sessionActive: boolean;
    /** Timestamp absoluto de fin — el overlay calcula la cuenta atrás sin polling. */
    timerEndsAt?: number;
    updatedAt: number;
}

export interface QuestionsOverlayCurrent {
    displayName: string;
    text: string;
}

export interface QuestionsOverlayState {
    isActive: boolean;
    keyword: string;
    pendingCount: number;
    current: QuestionsOverlayCurrent | null;
    updatedAt: number;
}

export type ShoutoutFallbackMode = 'none' | 'avatar';
export type ShoutoutAnimMode = 'fade' | 'slide' | 'zoom' | 'pop';
/** Esquinas + bordes + centro (rejilla 3×3) — legacy / migración. */
export type ShoutoutHudPosition =
    | 'tl'
    | 'tc'
    | 'tr'
    | 'ml'
    | 'mc'
    | 'mr'
    | 'bl'
    | 'bc'
    | 'br';
/** Posición libre en el canvas (0–100 %, ancla = centro del chip). */
export type ShoutoutHudOffset = { x: number; y: number };
export type ShoutoutAvatarSize = 'sm' | 'md' | 'lg';
export type ShoutoutAvatarShape = 'circle' | 'rounded' | 'square';
export type ShoutoutFontSize = 'sm' | 'md' | 'lg';
export type ShoutoutFrameAlign = 'center' | 'tl' | 'tr' | 'bl' | 'br';
export type ShoutoutFrameStyle = 'card' | 'bleed';
export type ShoutoutCornerRadius = 'none' | 'sm' | 'md' | 'lg';
export type ShoutoutAnimSpeed = 'slow' | 'normal' | 'fast';

export interface ShoutoutOverlayLast {
    id: string;
    clipId: string;
    videoUrl?: string;
    login: string;
    displayName: string;
    avatarUrl?: string;
    gameName: string;
    /** Helix game id — respaldo si no hay boxArtUrl. */
    gameId?: string;
    /** CDN Twitch (Helix box_art_url) — portada de categoría. */
    boxArtUrl?: string;
    durationMs: number;
    at: number;
}

export interface ShoutoutOverlayState {
    enabled: boolean;
    clipMode: ShoutoutClipMode;
    volume: number;
    maxDurationSec: number;
    fallback: ShoutoutFallbackMode;
    showLogo: boolean;
    showGame: boolean;
    showBoxArt: boolean;
    showMessage: boolean;
    message: string;
    accentColor: string;
    nameColor: string;
    gameColor: string;
    messageTextColor: string;
    chipColor: string;
    messageBgColor: string;
    enterAnim: ShoutoutAnimMode;
    exitAnim: ShoutoutAnimMode;
    animSpeed: ShoutoutAnimSpeed;
    showProgress: boolean;
    /**
     * Legacy / atajo: alinear logo+nombre+mensaje juntos.
     * Preferir *Offset; *Position se usa solo para migración.
     */
    hudPosition: ShoutoutHudPosition;
    logoPosition: ShoutoutHudPosition;
    namePosition: ShoutoutHudPosition;
    messagePosition: ShoutoutHudPosition;
    boxArtPosition: ShoutoutHudPosition;
    logoOffset: ShoutoutHudOffset;
    nameOffset: ShoutoutHudOffset;
    messageOffset: ShoutoutHudOffset;
    boxArtOffset: ShoutoutHudOffset;
    boxArtSize: ShoutoutAvatarSize;
    scalePercent: number;
    exitDelaySec: number;
    avatarSize: ShoutoutAvatarSize;
    avatarShape: ShoutoutAvatarShape;
    hudOpacity: number;
    fontSize: ShoutoutFontSize;
    frameAlign: ShoutoutFrameAlign;
    frameStyle: ShoutoutFrameStyle;
    cornerRadius: ShoutoutCornerRadius;
    shadow: boolean;
    lastShoutout: ShoutoutOverlayLast | null;
    updatedAt: number;
}

export type OverlayStateMap = {
    roulette: RouletteOverlayState;
    trends: TrendsOverlayState;
    questions: QuestionsOverlayState;
    'bits-roulette': BitsRouletteOverlayState;
    shoutout: ShoutoutOverlayState;
};

export type OverlayStateForTool<T extends OverlayTool> = OverlayStateMap[T];
export type AnyOverlayState = OverlayStateMap[OverlayTool];

export function emptyRouletteOverlayState(): RouletteOverlayState {
    return {
        chatters: [],
        isOpen: false,
        isSpinning: false,
        wheelRotation: 0,
        wheelTransition: 'none',
        winner: null,
        lastSpinCount: 0,
        spinSeq: 0,
        updatedAt: Date.now()
    };
}

export function emptyBitsRouletteOverlayState(): BitsRouletteOverlayState {
    return {
        ...emptyRouletteOverlayState(),
        lastCheer: null,
        reactionImageUrl: null,
        reactionMessageTemplate: null
    };
}

export function emptyTrendsOverlayState(displayName = 'Channel'): TrendsOverlayState {
    return {
        tracking: false,
        remaining: 0,
        timerEnded: false,
        wordCounts: {},
        minutes: 5,
        displayName,
        sessionActive: false,
        updatedAt: Date.now()
    };
}

export function emptyQuestionsOverlayState(): QuestionsOverlayState {
    return {
        isActive: false,
        keyword: 'pregunta',
        pendingCount: 0,
        current: null,
        updatedAt: Date.now()
    };
}

export function emptyShoutoutOverlayState(): ShoutoutOverlayState {
    return {
        enabled: false,
        clipMode: 'most_viewed',
        volume: 80,
        maxDurationSec: 30,
        fallback: 'avatar',
        showLogo: true,
        showGame: true,
        showBoxArt: true,
        showMessage: true,
        message: '¡Ve a seguir a {user}!',
        accentColor: 'auto',
        nameColor: 'auto',
        gameColor: 'auto',
        messageTextColor: 'auto',
        chipColor: 'auto',
        messageBgColor: 'auto',
        enterAnim: 'slide',
        exitAnim: 'fade',
        animSpeed: 'normal',
        showProgress: true,
        hudPosition: 'tl',
        logoPosition: 'tl',
        namePosition: 'tl',
        messagePosition: 'tl',
        boxArtPosition: 'br',
        logoOffset: { x: 12, y: 12 },
        nameOffset: { x: 28, y: 12 },
        messageOffset: { x: 28, y: 22 },
        boxArtOffset: { x: 88, y: 88 },
        boxArtSize: 'md',
        scalePercent: 100,
        exitDelaySec: 0,
        avatarSize: 'md',
        avatarShape: 'circle',
        hudOpacity: 55,
        fontSize: 'md',
        frameAlign: 'center',
        frameStyle: 'card',
        cornerRadius: 'md',
        shadow: true,
        lastShoutout: null,
        updatedAt: Date.now()
    };
}

export function emptyOverlayState(
    tool: OverlayTool,
    displayName = 'Channel'
): AnyOverlayState {
    if (tool === 'bits-roulette') return emptyBitsRouletteOverlayState();
    if (tool === 'roulette') return emptyRouletteOverlayState();
    if (tool === 'questions') return emptyQuestionsOverlayState();
    if (tool === 'shoutout') return emptyShoutoutOverlayState();
    return emptyTrendsOverlayState(displayName);
}
