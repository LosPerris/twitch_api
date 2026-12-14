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

export type FollowReactionMode = 'message' | 'image';
export type FollowOverlayColor = 'auto' | `#${string}`;
/** Follow-only: `none` quita borde y fondo del bloque. */
export type FollowCardStyle = 'glass' | 'solid' | 'none';
export type FollowFrameShape = 'none' | 'card' | 'pill';

export type FollowAnimMode = ShoutoutAnimMode;
export type FollowAnimSpeed = ShoutoutAnimSpeed;
export type FollowAvatarSize = ShoutoutAvatarSize;
export type FollowAvatarShape = ShoutoutAvatarShape;

export interface FollowAlertUrlConfig {
    cooldownSec: number;
    announceChat: boolean;
    confetti: boolean;
    confettiSound: BitsConfettiSoundId;
    /** Sonido de alerta (independiente del confeti). */
    alertSound: BitsConfettiSoundId;
    /** Volumen 0–100 del sonido de alerta. */
    alertSoundVolume: number;
    cardStyle: FollowCardStyle;
    frameShape: FollowFrameShape;
    borderWidth: number;
    radiusPx: number;
    blurPx: number;
    frameOpacity: number;
    letterSpacing: number;
    textOpacity: number;
    outlineWidth: number;
    holdSec: number;
    reactionMode: FollowReactionMode;
    imageUrl: string;
    imageUrls: string[];
    imagePickMode: BitsImagePickMode;
    messageTemplate: string;
    messageTemplates: string[];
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
    enterAnim: FollowAnimMode;
    exitAnim: FollowAnimMode;
    animSpeed: FollowAnimSpeed;
    showAvatar: boolean;
    avatarSize: FollowAvatarSize;
    avatarShape: FollowAvatarShape;
    textColor: FollowOverlayColor;
    cardBg: FollowOverlayColor;
    ignoreKnownBots: boolean;
    blockedLogins: string[];
}

export const DEFAULT_FOLLOW_MESSAGE_TEMPLATE = '¡Gracias por seguir, {name}!';
export const FOLLOW_ALERT_PREF = 'follow_alert_url_config';
export const FOLLOW_ALERT_PRESETS_PREF = 'follow_alert_presets';
export const FOLLOW_MESSAGE_TEMPLATE_MAX = 120;
export const FOLLOW_MESSAGE_TEMPLATES_MAX = 5;
export const FOLLOW_MESSAGE_TEMPLATES_MIN = 1;
export const FOLLOW_IMAGE_URLS_MAX = 5;
export const FOLLOW_IMAGE_URLS_MIN = 1;
export const FOLLOW_IMAGE_URL_MAX = 500;
export const FOLLOW_HOLD_MIN_SEC = 3;
export const FOLLOW_HOLD_MAX_SEC = 15;
export const FOLLOW_EVENT_MAX_AGE_MS = 3 * 60 * 1000;
export const FOLLOW_PRESETS_MAX = 3;
export const FOLLOW_BLOCKED_LOGINS_MAX = 40;

export const FOLLOW_KNOWN_BOTS = [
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

export const DEFAULT_FOLLOW_ALERT_URL: FollowAlertUrlConfig = {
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
    messageTemplate: DEFAULT_FOLLOW_MESSAGE_TEMPLATE,
    messageTemplates: [DEFAULT_FOLLOW_MESSAGE_TEMPLATE],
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
