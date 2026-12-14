import type { BitsConfettiSoundId } from '@/features/alerts/lib/bitsConfettiSound';
import type {
    BitsFontFamily,
    BitsFontSize,
    BitsImagePickMode,
    BitsLayoutAlign,
    BitsLayoutOffset
} from '@/features/alerts/lib/bitsRouletteTypes';
import type {
    ShoutoutAnimMode,
    ShoutoutAnimSpeed,
    ShoutoutAvatarShape,
    ShoutoutAvatarSize
} from '@/features/overlay/lib/types';

export type SubscribeReactionMode = 'message' | 'image';
export type SubscribeOverlayColor = 'auto' | `#${string}`;
/** Subscribe-only: `none` quita borde y fondo del bloque. */
export type SubscribeCardStyle = 'glass' | 'solid' | 'none';
export type SubscribeSubKind = 'new' | 'resub' | 'gift';
export type SubscribeTierDisplay = 'label' | 'raw';

export type SubscribeAnimMode = ShoutoutAnimMode;
export type SubscribeAnimSpeed = ShoutoutAnimSpeed;
export type SubscribeAvatarSize = ShoutoutAvatarSize;
export type SubscribeAvatarShape = ShoutoutAvatarShape;

export interface SubscribeAlertUrlConfig {
    cooldownSec: number;
    announceChat: boolean;
    confetti: boolean;
    confettiSound: BitsConfettiSoundId;
    /** Sonido de alerta (independiente del confeti). */
    alertSound: BitsConfettiSoundId;
    /** Volumen 0–100 del sonido de alerta. */
    alertSoundVolume: number;
    cardStyle: SubscribeCardStyle;
    frameShape: 'none' | 'card' | 'pill';
    borderWidth: number;
    radiusPx: number;
    blurPx: number;
    frameOpacity: number;
    letterSpacing: number;
    textOpacity: number;
    outlineWidth: number;
    holdSec: number;
    reactionMode: SubscribeReactionMode;
    imageUrl: string;
    imageUrls: string[];
    imagePickMode: BitsImagePickMode;
    /** Caption modo imagen / legacy single. */
    messageTemplate: string;
    /** Plantillas sub nuevo (también legacy `messageTemplates`). */
    messageTemplates: string[];
    messageTemplatesResub: string[];
    messageTemplatesGift: string[];
    alertNew: boolean;
    alertResub: boolean;
    alertGift: boolean;
    showTierBadge: boolean;
    showMonthsBadge: boolean;
    showGiftBadge: boolean;
    tierDisplay: SubscribeTierDisplay;
    layoutAlign: BitsLayoutAlign;
    /** Ancla de grupo / legacy; al elegir ancla se sincronizan las capas. */
    layoutOffset: BitsLayoutOffset;
    /** Posición del texto (mensaje o caption). */
    textOffset: BitsLayoutOffset;
    /** Posición del avatar (independiente del texto). */
    avatarOffset: BitsLayoutOffset;
    /** Posición de la imagen de reacción (modo imagen). */
    imageOffset: BitsLayoutOffset;
    fontSize: BitsFontSize;
    fontFamily: BitsFontFamily;
    textBold: boolean;
    textItalic: boolean;
    textUnderline: boolean;
    textUppercase: boolean;
    textShadow: boolean;
    enterAnim: SubscribeAnimMode;
    exitAnim: SubscribeAnimMode;
    animSpeed: SubscribeAnimSpeed;
    showAvatar: boolean;
    avatarSize: SubscribeAvatarSize;
    avatarShape: SubscribeAvatarShape;
    textColor: SubscribeOverlayColor;
    cardBg: SubscribeOverlayColor;
    ignoreKnownBots: boolean;
    blockedLogins: string[];
}

export const DEFAULT_SUBSCRIBE_MESSAGE_TEMPLATE = '¡Gracias por el sub, {name} ({tier_label})!';
export const DEFAULT_SUBSCRIBE_RESUB_TEMPLATE =
    '¡{name} renovó {months} meses ({tier_label})!';
export const DEFAULT_SUBSCRIBE_GIFT_TEMPLATE =
    '¡{name} regaló {gifts} subs ({tier_label})!';

export const SUBSCRIBE_ALERT_PREF = 'subscribe_alert_url_config';
export const SUBSCRIBE_ALERT_PRESETS_PREF = 'subscribe_alert_presets';
export const SUBSCRIBE_MESSAGE_TEMPLATE_MAX = 120;
export const SUBSCRIBE_MESSAGE_TEMPLATES_MAX = 5;
export const SUBSCRIBE_MESSAGE_TEMPLATES_MIN = 1;
export const SUBSCRIBE_IMAGE_URLS_MAX = 5;
export const SUBSCRIBE_IMAGE_URLS_MIN = 1;
export const SUBSCRIBE_IMAGE_URL_MAX = 500;
export const SUBSCRIBE_HOLD_MIN_SEC = 3;
export const SUBSCRIBE_HOLD_MAX_SEC = 15;
export const SUBSCRIBE_EVENT_MAX_AGE_MS = 3 * 60 * 1000;
export const SUBSCRIBE_PRESETS_MAX = 3;
export const SUBSCRIBE_BLOCKED_LOGINS_MAX = 40;

export const SUBSCRIBE_SUB_KINDS: SubscribeSubKind[] = ['new', 'resub', 'gift'];

export const SUBSCRIBE_KNOWN_BOTS = [
    'streamelements',
    'streamlabs',
    'nightbot',
    'moobot',
    'fossabot',
    'wizebot',
    'streamelementsbot',
    'pretzelrocks',
    'sery_bot',
    'commanderroot'
] as const;

export const DEFAULT_SUBSCRIBE_ALERT_URL: SubscribeAlertUrlConfig = {
    cooldownSec: 5,
    announceChat: true,
    confetti: false,
    confettiSound: 'none',
    alertSound: 'chime',
    alertSoundVolume: 70,
    cardStyle: 'glass',
    frameShape: 'card',
    borderWidth: 1,
    radiusPx: 16,
    blurPx: 16,
    frameOpacity: 100,
    letterSpacing: 0,
    textOpacity: 100,
    outlineWidth: 0,
    holdSec: 8,
    reactionMode: 'message',
    imageUrl: '',
    imageUrls: [],
    imagePickMode: 'random',
    messageTemplate: DEFAULT_SUBSCRIBE_MESSAGE_TEMPLATE,
    messageTemplates: [DEFAULT_SUBSCRIBE_MESSAGE_TEMPLATE],
    messageTemplatesResub: [DEFAULT_SUBSCRIBE_RESUB_TEMPLATE],
    messageTemplatesGift: [DEFAULT_SUBSCRIBE_GIFT_TEMPLATE],
    alertNew: true,
    alertResub: true,
    alertGift: true,
    showTierBadge: true,
    showMonthsBadge: true,
    showGiftBadge: true,
    tierDisplay: 'label',
    layoutAlign: 'center',
    layoutOffset: { x: 50, y: 50 },
    textOffset: { x: 50, y: 50 },
    avatarOffset: { x: 50, y: 38 },
    imageOffset: { x: 50, y: 50 },
    fontSize: 'md',
    fontFamily: 'sans',
    textBold: true,
    textItalic: false,
    textUnderline: false,
    textUppercase: false,
    textShadow: false,
    enterAnim: 'pop',
    exitAnim: 'fade',
    animSpeed: 'normal',
    showAvatar: true,
    avatarSize: 'md',
    avatarShape: 'circle',
    textColor: 'auto',
    cardBg: 'auto',
    ignoreKnownBots: true,
    blockedLogins: []
};

export function subscribeTierLabel(tier: string | number | null | undefined): string {
    const raw = String(tier ?? '').trim();
    if (raw === '1000' || raw === '1') return 'Tier 1';
    if (raw === '2000' || raw === '2') return 'Tier 2';
    if (raw === '3000' || raw === '3') return 'Tier 3';
    return raw ? `Tier ${raw}` : '?';
}
