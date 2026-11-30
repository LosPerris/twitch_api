import type {
    ShoutoutAnimMode,
    ShoutoutAnimSpeed,
    ShoutoutAvatarShape,
    ShoutoutAvatarSize,
    ShoutoutClipMode,
    ShoutoutCornerRadius,
    ShoutoutFontSize,
    ShoutoutFrameAlign,
    ShoutoutFrameStyle,
    ShoutoutHudOffset,
    ShoutoutHudPosition
} from '@/features/overlay/lib/types';

export type ShoutoutFallbackMode = 'none' | 'avatar';
export type {
    ShoutoutAnimMode,
    ShoutoutAnimSpeed,
    ShoutoutAvatarShape,
    ShoutoutAvatarSize,
    ShoutoutCornerRadius,
    ShoutoutFontSize,
    ShoutoutFrameAlign,
    ShoutoutFrameStyle,
    ShoutoutHudOffset,
    ShoutoutHudPosition
};

export const SHOUTOUT_DEFAULT_MESSAGE = '¡Ve a seguir a {user}!';
export const SHOUTOUT_MESSAGE_VARS = ['{user}', '{game}'] as const;
/** Just Chatting — preview local sin llamar a Helix. */
export const SHOUTOUT_PREVIEW_GAME_ID = '509658';

/** Box art directo de CDN Twitch (el navegador/OBS lo pide a jtvnw, no a nuestro API). */
export function twitchGameBoxArtUrl(
    gameId: string | undefined | null,
    width = 52,
    height = 72
): string {
    const id = String(gameId ?? '').replace(/\D/g, '');
    if (!id) return '';
    return `https://static-cdn.jtvnw.net/ttv-boxart/${id}-${width}x${height}.jpg`;
}

export function sanitizeTwitchGameId(raw: unknown): string {
    const id = String(raw ?? '').replace(/\D/g, '');
    return id.length > 0 && id.length <= 20 ? id : '';
}

export const SHOUTOUT_HUD_POSITIONS: ShoutoutHudPosition[] = [
    'tl',
    'tc',
    'tr',
    'ml',
    'mc',
    'mr',
    'bl',
    'bc',
    'br'
];
export const SHOUTOUT_FRAME_ALIGNS: ShoutoutFrameAlign[] = [
    'center',
    'tl',
    'tr',
    'bl',
    'br'
];
export const SHOUTOUT_AVATAR_SIZES: ShoutoutAvatarSize[] = ['sm', 'md', 'lg'];
export const SHOUTOUT_AVATAR_SHAPES: ShoutoutAvatarShape[] = ['circle', 'rounded', 'square'];
export const SHOUTOUT_FONT_SIZES: ShoutoutFontSize[] = ['sm', 'md', 'lg'];
export const SHOUTOUT_FRAME_STYLES: ShoutoutFrameStyle[] = ['card', 'bleed'];
export const SHOUTOUT_CORNER_RADII: ShoutoutCornerRadius[] = ['none', 'sm', 'md', 'lg'];
export const SHOUTOUT_ANIM_SPEEDS: ShoutoutAnimSpeed[] = ['slow', 'normal', 'fast'];
export const SHOUTOUT_ANIMS: ShoutoutAnimMode[] = ['fade', 'slide', 'zoom', 'pop'];

export const SHOUTOUT_MESSAGE_TEMPLATE_IDS = ['follow', 'game', 'raid', 'hype'] as const;
export type ShoutoutMessageTemplateId = (typeof SHOUTOUT_MESSAGE_TEMPLATE_IDS)[number];

export const SHOUTOUT_MESSAGE_TEMPLATES: Record<ShoutoutMessageTemplateId, string> = {
    follow: '¡Ve a seguir a {user}!',
    game: 'Mira a {user} jugando {game}',
    raid: '¡Gracias por el raid, {user}!',
    hype: '¡Dale follow a {user}!'
};

const CLIP_MODES: ShoutoutClipMode[] = ['most_viewed', 'latest', 'random'];
const FALLBACKS: ShoutoutFallbackMode[] = ['none', 'avatar'];

function pick<T extends string>(raw: unknown, allowed: readonly T[], fallback: T): T {
    return allowed.includes(raw as T) ? (raw as T) : fallback;
}

export function parseClipMode(raw: unknown): ShoutoutClipMode {
    return CLIP_MODES.includes(raw as ShoutoutClipMode) ? (raw as ShoutoutClipMode) : 'most_viewed';
}

export function parseFallback(raw: unknown): ShoutoutFallbackMode {
    return FALLBACKS.includes(raw as ShoutoutFallbackMode) ? (raw as ShoutoutFallbackMode) : 'avatar';
}

export function parseAnim(raw: unknown, fallback: ShoutoutAnimMode = 'fade'): ShoutoutAnimMode {
    return pick(raw, SHOUTOUT_ANIMS, fallback);
}

export function parseAnimSpeed(raw: unknown): ShoutoutAnimSpeed {
    return pick(raw, SHOUTOUT_ANIM_SPEEDS, 'normal');
}

export function parseHudPosition(raw: unknown): ShoutoutHudPosition {
    return pick(raw, SHOUTOUT_HUD_POSITIONS, 'tl');
}

/** Anclas 3×3 → % (centro del chip). */
export const HUD_POSITION_TO_OFFSET: Record<ShoutoutHudPosition, ShoutoutHudOffset> = {
    tl: { x: 12, y: 12 },
    tc: { x: 50, y: 12 },
    tr: { x: 88, y: 12 },
    ml: { x: 12, y: 50 },
    mc: { x: 50, y: 50 },
    mr: { x: 88, y: 50 },
    bl: { x: 12, y: 88 },
    bc: { x: 50, y: 88 },
    br: { x: 88, y: 88 }
};

export const DEFAULT_LOGO_OFFSET: ShoutoutHudOffset = { x: 12, y: 12 };
export const DEFAULT_NAME_OFFSET: ShoutoutHudOffset = { x: 28, y: 12 };
export const DEFAULT_MESSAGE_OFFSET: ShoutoutHudOffset = { x: 28, y: 22 };
export const DEFAULT_BOX_ART_OFFSET: ShoutoutHudOffset = { x: 88, y: 88 };

/** Guías suaves: centro + inset cerca de bordes (el chip ancla en su centro). */
export const HUD_SNAP_GUIDES = [8, 50, 92] as const;
/** Umbral bajo: la zona entre borde y guía queda libre (antes 6% “comía” ese hueco). */
export const HUD_SNAP_THRESHOLD = 2.5;

export function clampHudAxis(raw: unknown, fallback: number): number {
    const n = typeof raw === 'number' ? raw : Number(raw);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(100, Math.max(0, Math.round(n * 10) / 10));
}

export function parseHudOffset(
    raw: unknown,
    fallback: ShoutoutHudOffset
): ShoutoutHudOffset {
    if (!raw || typeof raw !== 'object') return { ...fallback };
    const o = raw as Record<string, unknown>;
    return {
        x: clampHudAxis(o.x, fallback.x),
        y: clampHudAxis(o.y, fallback.y)
    };
}

/** Preferir offset; si falta, migrar desde posición 3×3. */
export function resolveHudOffset(
    offsetRaw: unknown,
    positionRaw: unknown,
    fallbackPosition: ShoutoutHudPosition,
    fallbackOffset: ShoutoutHudOffset
): ShoutoutHudOffset {
    if (offsetRaw && typeof offsetRaw === 'object') {
        return parseHudOffset(offsetRaw, fallbackOffset);
    }
    const pos = parseHudPosition(positionRaw ?? fallbackPosition);
    return { ...HUD_POSITION_TO_OFFSET[pos] };
}

export function snapHudOffset(
    offset: ShoutoutHudOffset,
    threshold = HUD_SNAP_THRESHOLD
): ShoutoutHudOffset {
    const snap = (v: number) => {
        for (const g of HUD_SNAP_GUIDES) {
            if (Math.abs(v - g) <= threshold) return g;
        }
        return clampHudAxis(v, v);
    };
    return { x: snap(offset.x), y: snap(offset.y) };
}

export function parseAvatarSize(raw: unknown): ShoutoutAvatarSize {
    return pick(raw, SHOUTOUT_AVATAR_SIZES, 'md');
}

export function parseAvatarShape(raw: unknown): ShoutoutAvatarShape {
    return pick(raw, SHOUTOUT_AVATAR_SHAPES, 'circle');
}

export function parseFontSize(raw: unknown): ShoutoutFontSize {
    return pick(raw, SHOUTOUT_FONT_SIZES, 'md');
}

export function parseFrameAlign(raw: unknown): ShoutoutFrameAlign {
    return pick(raw, SHOUTOUT_FRAME_ALIGNS, 'center');
}

export function parseFrameStyle(raw: unknown): ShoutoutFrameStyle {
    return pick(raw, SHOUTOUT_FRAME_STYLES, 'card');
}

export function parseCornerRadius(raw: unknown): ShoutoutCornerRadius {
    return pick(raw, SHOUTOUT_CORNER_RADII, 'md');
}

export function clampVolume(raw: unknown): number {
    const n = typeof raw === 'number' ? raw : Number(raw);
    if (!Number.isFinite(n)) return 80;
    return Math.min(100, Math.max(0, Math.round(n)));
}

export function clampMaxDurationSec(raw: unknown): number {
    const n = typeof raw === 'number' ? raw : Number(raw);
    if (!Number.isFinite(n)) return 30;
    return Math.min(45, Math.max(8, Math.round(n)));
}

export function clampScalePercent(raw: unknown): number {
    const n = typeof raw === 'number' ? raw : Number(raw);
    if (!Number.isFinite(n)) return 100;
    return Math.min(100, Math.max(50, Math.round(n)));
}

export function clampExitDelaySec(raw: unknown): number {
    const n = typeof raw === 'number' ? raw : Number(raw);
    if (!Number.isFinite(n)) return 0;
    return Math.min(5, Math.max(0, Math.round(n)));
}

export function clampHudOpacity(raw: unknown): number {
    const n = typeof raw === 'number' ? raw : Number(raw);
    if (!Number.isFinite(n)) return 55;
    return Math.min(90, Math.max(40, Math.round(n)));
}

/** Mientras se escribe: permite vacío (no fuerza “Seguir”). */
export function clampMessageDraft(raw: unknown): string {
    return String(raw ?? '').slice(0, 120);
}

/** Persistencia / blur: permite vacío (Custom sin texto). */
export function clampMessage(raw: unknown): string {
    return String(raw ?? '')
        .trim()
        .slice(0, 120);
}

export function clampAccentColor(raw: unknown): string {
    const s = String(raw ?? '')
        .trim()
        .toLowerCase();
    if (s === 'auto' || s === '') return 'auto';
    if (/^#[0-9a-f]{6}$/.test(s)) return s;
    return 'auto';
}

/** Alias — mismos valores (`auto` | #rrggbb) para nombre/juego/mensaje/chips. */
export const clampOverlayColor = clampAccentColor;

export const SHOUTOUT_COLOR_AUTO_FALLBACKS = {
    accent: '#a855f7',
    name: '#ffffff',
    game: '#ffffff',
    messageText: '#ffffff',
    chip: '#000000',
    messageBg: '#a855f7'
} as const;

export function fillShoutoutMessage(
    template: string,
    vars: { user: string; game: string }
): string {
    return template
        .replaceAll('{user}', vars.user)
        .replaceAll('{game}', vars.game)
        .trim()
        .slice(0, 140);
}