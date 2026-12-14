import type { RouletteUser } from '@/core/types/twitch';

export type OverlayTool =
    | 'roulette'
    | 'trends'
    | 'questions'
    | 'bits-roulette'
    | 'shoutout'
    | 'follow-alert'
    | 'subscribe-alert'
    | 'raid-alert'
    | 'timers';

export type ShoutoutClipMode = 'most_viewed' | 'latest' | 'random';

export const OVERLAY_PAGE_PATHS: Record<OverlayTool, string> = {
    roulette: '/overlay/roulette/',
    trends: '/overlay/trends/',
    questions: '/overlay/questions/',
    'bits-roulette': '/overlay/bits-roulette/',
    shoutout: '/overlay/shoutout/',
    'follow-alert': '/overlay/follow-alert/',
    'subscribe-alert': '/overlay/subscribe-alert/',
    'raid-alert': '/overlay/raid-alert/',
    timers: '/overlay/timers/'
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

export interface FollowAlertOverlayState {
    lastFollow?: {
        id: string;
        userName?: string;
        userLogin?: string;
        userId?: string;
        avatarUrl?: string;
        followerCount?: number;
        at: number;
    } | null;
    reactionImageUrl?: string | null;
    reactionMessageTemplate?: string | null;
    spinSeq?: number;
    updatedAt: number;
}

export type SubscribeOverlaySubKind = 'new' | 'resub' | 'gift';

export interface SubscribeAlertOverlayState {
    lastSubscribe?: {
        id: string;
        subKind?: SubscribeOverlaySubKind;
        userName?: string;
        userLogin?: string;
        userId?: string;
        avatarUrl?: string;
        tier?: string;
        isGift?: boolean;
        months?: number;
        streak?: number;
        duration?: number;
        message?: string;
        gifts?: number;
        cumulativeGifts?: number;
        isAnonymous?: boolean;
        at: number;
    } | null;
    reactionImageUrl?: string | null;
    reactionMessageTemplate?: string | null;
    spinSeq?: number;
    updatedAt: number;
}

export interface RaidAlertOverlayState {
    lastRaid?: {
        id: string;
        userName?: string;
        userLogin?: string;
        userId?: string;
        avatarUrl?: string;
        viewers?: number;
        at: number;
    } | null;
    reactionImageUrl?: string | null;
    reactionMessageTemplate?: string | null;
    spinSeq?: number;
    updatedAt: number;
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

export interface TimersOverlayState {
    running: boolean;
    endsAt: number | null;
    remainingMs: number;
    timerEnded: boolean;
    sessionActive: boolean;
    lastExtension?: {
        id: string;
        source: string;
        userName?: string;
        secondsAdded: number;
        at: number;
        meta?: string;
    } | null;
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
    'follow-alert': FollowAlertOverlayState;
    'subscribe-alert': SubscribeAlertOverlayState;
    'raid-alert': RaidAlertOverlayState;
    timers: TimersOverlayState;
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

export function emptyFollowAlertOverlayState(): FollowAlertOverlayState {
    return {
        lastFollow: null,
        reactionImageUrl: null,
        reactionMessageTemplate: null,
        spinSeq: 0,
        updatedAt: Date.now()
    };
}

export function emptySubscribeAlertOverlayState(): SubscribeAlertOverlayState {
    return {
        lastSubscribe: null,
        reactionImageUrl: null,
        reactionMessageTemplate: null,
        spinSeq: 0,
        updatedAt: Date.now()
    };
}

export function emptyRaidAlertOverlayState(): RaidAlertOverlayState {
    return {
        lastRaid: null,
        reactionImageUrl: null,
        reactionMessageTemplate: null,
        spinSeq: 0,
        updatedAt: Date.now()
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

export function emptyTimersOverlayState(): TimersOverlayState {
    return {
        running: false,
        endsAt: null,
        remainingMs: 0,
        timerEnded: false,
        sessionActive: false,
        lastExtension: null,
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
    if (tool === 'follow-alert') return emptyFollowAlertOverlayState();
    if (tool === 'subscribe-alert') return emptySubscribeAlertOverlayState();
    if (tool === 'raid-alert') return emptyRaidAlertOverlayState();
    if (tool === 'roulette') return emptyRouletteOverlayState();
    if (tool === 'questions') return emptyQuestionsOverlayState();
    if (tool === 'shoutout') return emptyShoutoutOverlayState();
    if (tool === 'timers') return emptyTimersOverlayState();
    return emptyTrendsOverlayState(displayName);
}
