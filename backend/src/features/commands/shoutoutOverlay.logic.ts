import type { TwitchClip } from '../../types/twitch';
import {
    TWITCH_CLIP_VIDEO_URL_MAX,
    sanitizeTwitchClipId,
    sanitizeTwitchClipPlaybackUrl,
    clipThumbnailToMp4Url
} from '../twitch/clipMediaUrl';

export {
    sanitizeTwitchClipId,
    sanitizeTwitchClipPlaybackUrl,
    clipThumbnailToMp4Url
} from '../twitch/clipMediaUrl';

export const SHOUTOUT_CLIP_MODES = ['most_viewed', 'latest', 'random'] as const;
export type ShoutoutClipMode = (typeof SHOUTOUT_CLIP_MODES)[number];

export const SHOUTOUT_CLIP_BATCH = 20;
export const SHOUTOUT_DEDUP_TTL_SEC = 4;
/** Tope de visualización en OBS (ms). */
export const SHOUTOUT_OVERLAY_MAX_MS = 45_000;
export const SHOUTOUT_OVERLAY_MIN_MS = 8_000;

/** @deprecated usa TWITCH_CLIP_VIDEO_URL_MAX de clipMediaUrl */
export const SHOUTOUT_VIDEO_URL_MAX = TWITCH_CLIP_VIDEO_URL_MAX;

export function parseShoutoutClipMode(raw: unknown): ShoutoutClipMode {
    const v = typeof raw === 'string' ? raw.trim() : '';
    return (SHOUTOUT_CLIP_MODES as readonly string[]).includes(v)
        ? (v as ShoutoutClipMode)
        : 'most_viewed';
}

export type ShoutoutFallbackMode = 'none' | 'avatar';
export type ShoutoutAnimMode = 'fade' | 'slide' | 'zoom' | 'pop';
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
export type ShoutoutHudOffset = { x: number; y: number };
export type ShoutoutAvatarSize = 'sm' | 'md' | 'lg';
export type ShoutoutAvatarShape = 'circle' | 'rounded' | 'square';
export type ShoutoutFontSize = 'sm' | 'md' | 'lg';
export type ShoutoutFrameAlign = 'center' | 'tl' | 'tr' | 'bl' | 'br';
export type ShoutoutFrameStyle = 'card' | 'bleed';
export type ShoutoutCornerRadius = 'none' | 'sm' | 'md' | 'lg';
export type ShoutoutAnimSpeed = 'slow' | 'normal' | 'fast';

export interface ShoutoutOverlaySettings {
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
}

const DEFAULT_MESSAGE = '¡Ve a seguir a {user}!';
const HUD_POSITIONS: ShoutoutHudPosition[] = [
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
const ANIMS: ShoutoutAnimMode[] = ['fade', 'slide', 'zoom', 'pop'];
const ANIM_SPEEDS: ShoutoutAnimSpeed[] = ['slow', 'normal', 'fast'];
const AVATAR_SIZES: ShoutoutAvatarSize[] = ['sm', 'md', 'lg'];
const AVATAR_SHAPES: ShoutoutAvatarShape[] = ['circle', 'rounded', 'square'];
const FONT_SIZES: ShoutoutFontSize[] = ['sm', 'md', 'lg'];
const FRAME_ALIGNS: ShoutoutFrameAlign[] = ['center', 'tl', 'tr', 'bl', 'br'];
const FRAME_STYLES: ShoutoutFrameStyle[] = ['card', 'bleed'];
const CORNER_RADII: ShoutoutCornerRadius[] = ['none', 'sm', 'md', 'lg'];

function clampInt(raw: unknown, min: number, max: number, fallback: number): number {
    const n = typeof raw === 'number' ? raw : Number(raw);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, Math.round(n)));
}

function pickEnum<T extends string>(raw: unknown, allowed: readonly T[], fallback: T): T {
    return allowed.includes(raw as T) ? (raw as T) : fallback;
}

function parseHudPosition(raw: unknown): ShoutoutHudPosition {
    return pickEnum(raw, HUD_POSITIONS, 'tl');
}

const HUD_POSITION_TO_OFFSET: Record<ShoutoutHudPosition, ShoutoutHudOffset> = {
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

function clampHudAxis(raw: unknown, fallback: number): number {
    const n = typeof raw === 'number' ? raw : Number(raw);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(100, Math.max(0, Math.round(n * 10) / 10));
}

function parseHudOffset(raw: unknown, fallback: ShoutoutHudOffset): ShoutoutHudOffset {
    if (!raw || typeof raw !== 'object') return { ...fallback };
    const o = raw as Record<string, unknown>;
    return {
        x: clampHudAxis(o.x, fallback.x),
        y: clampHudAxis(o.y, fallback.y)
    };
}

function resolveHudOffset(
    offsetRaw: unknown,
    positionRaw: unknown,
    fallbackPosition: ShoutoutHudPosition
): ShoutoutHudOffset {
    const fromPos = HUD_POSITION_TO_OFFSET[parseHudPosition(positionRaw ?? fallbackPosition)];
    if (offsetRaw && typeof offsetRaw === 'object') {
        return parseHudOffset(offsetRaw, fromPos);
    }
    return { ...fromPos };
}

function parseAnim(raw: unknown, fallback: ShoutoutAnimMode): ShoutoutAnimMode {
    return pickEnum(raw, ANIMS, fallback);
}

/** Settings del panel (sin lastShoutout) — defaults seguros. */
export function sanitizeShoutoutOverlaySettings(
    incoming: Record<string, unknown>,
    prev?: Record<string, unknown> | null
): ShoutoutOverlaySettings {
    const src = { ...(prev || {}), ...incoming };
    const clipMode = parseShoutoutClipMode(src.clipMode);
    const fallbackRaw = typeof src.fallback === 'string' ? src.fallback : 'avatar';
    const fallback: ShoutoutFallbackMode = fallbackRaw === 'none' ? 'none' : 'avatar';
    const parseColor = (raw: unknown): string => {
        const s = String(raw ?? 'auto')
            .trim()
            .toLowerCase();
        if (s === 'auto' || s === '') return 'auto';
        return /^#[0-9a-f]{6}$/.test(s) ? s : 'auto';
    };
    const accentColor = parseColor(src.accentColor);
    // Vacío permitido (Custom sin texto). Solo default si el campo no viene en absoluto.
    const message =
        typeof src.message === 'string'
            ? src.message.trim().slice(0, 120)
            : DEFAULT_MESSAGE;

    return {
        enabled: src.enabled === true,
        clipMode,
        volume: clampInt(src.volume, 0, 100, 80),
        maxDurationSec: clampInt(src.maxDurationSec, 8, 45, 30),
        fallback,
        showLogo: src.showLogo !== false,
        showGame: src.showGame !== false,
        showBoxArt: src.showBoxArt !== false,
        showMessage: src.showMessage !== false,
        message,
        accentColor,
        nameColor: parseColor(src.nameColor),
        gameColor: parseColor(src.gameColor),
        messageTextColor: parseColor(src.messageTextColor),
        chipColor: parseColor(src.chipColor),
        messageBgColor: parseColor(src.messageBgColor),
        enterAnim: parseAnim(src.enterAnim, 'slide'),
        exitAnim: parseAnim(src.exitAnim, 'fade'),
        animSpeed: pickEnum(src.animSpeed, ANIM_SPEEDS, 'normal'),
        showProgress: src.showProgress !== false,
        hudPosition: parseHudPosition(src.hudPosition),
        logoPosition: parseHudPosition(src.logoPosition ?? src.hudPosition),
        namePosition: parseHudPosition(src.namePosition ?? src.hudPosition),
        messagePosition: parseHudPosition(src.messagePosition ?? src.hudPosition),
        boxArtPosition: parseHudPosition(src.boxArtPosition ?? 'br'),
        logoOffset: resolveHudOffset(
            src.logoOffset,
            src.logoPosition ?? src.hudPosition,
            'tl'
        ),
        nameOffset: resolveHudOffset(
            src.nameOffset,
            src.namePosition ?? src.hudPosition,
            'tl'
        ),
        messageOffset: resolveHudOffset(
            src.messageOffset,
            src.messagePosition ?? src.hudPosition,
            'tl'
        ),
        boxArtOffset: resolveHudOffset(src.boxArtOffset, src.boxArtPosition ?? 'br', 'br'),
        boxArtSize: pickEnum(src.boxArtSize, AVATAR_SIZES, 'md'),
        scalePercent: clampInt(src.scalePercent, 50, 100, 100),
        exitDelaySec: clampInt(src.exitDelaySec, 0, 5, 0),
        avatarSize: pickEnum(src.avatarSize, AVATAR_SIZES, 'md'),
        avatarShape: pickEnum(src.avatarShape, AVATAR_SHAPES, 'circle'),
        hudOpacity: clampInt(src.hudOpacity, 40, 90, 55),
        fontSize: pickEnum(src.fontSize, FONT_SIZES, 'md'),
        frameAlign: pickEnum(src.frameAlign, FRAME_ALIGNS, 'center'),
        frameStyle: pickEnum(src.frameStyle, FRAME_STYLES, 'card'),
        cornerRadius: pickEnum(src.cornerRadius, CORNER_RADII, 'md'),
        shadow: src.shadow !== false
    };
}

export function resolveShoutoutDurationMs(
    clipDurationSec: number,
    maxDurationSec = 30
): number {
    const clipSec = Number.isFinite(clipDurationSec) ? clipDurationSec : 30;
    const capSec = clampInt(maxDurationSec, 8, 45, 30);
    const capped = Math.min(clipSec, capSec);
    const ms = Math.round(capped * 1000) + 1500;
    return Math.min(Math.max(ms, SHOUTOUT_OVERLAY_MIN_MS), SHOUTOUT_OVERLAY_MAX_MS);
}

/** Orden de candidatos según modo (para reintentar si un clip no tiene MP4). */
export function orderShoutoutClips(
    clips: TwitchClip[],
    mode: ShoutoutClipMode,
    randomIndex: (maxExclusive: number) => number = (n) => Math.floor(Math.random() * n)
): TwitchClip[] {
    if (!clips.length) return [];
    if (mode === 'latest') {
        return [...clips].sort(
            (a, b) => Date.parse(b.created_at) - Date.parse(a.created_at)
        );
    }
    if (mode === 'random') {
        const copy = [...clips];
        for (let i = copy.length - 1; i > 0; i--) {
            const j = randomIndex(i + 1);
            const tmp = copy[i];
            copy[i] = copy[j];
            copy[j] = tmp;
        }
        return copy;
    }
    return [...clips].sort((a, b) => (b.view_count || 0) - (a.view_count || 0));
}

/** Selección pura — testeable sin Helix. */
export function selectShoutoutClip(
    clips: TwitchClip[],
    mode: ShoutoutClipMode,
    randomIndex: (maxExclusive: number) => number = (n) => Math.floor(Math.random() * n)
): TwitchClip | null {
    return orderShoutoutClips(clips, mode, randomIndex)[0] ?? null;
}

/** Candidatos con id válido (la URL de video se resuelve aparte vía GQL). */
export function listShoutoutClipCandidates(
    clips: TwitchClip[],
    mode: ShoutoutClipMode,
    randomIndex: (maxExclusive: number) => number = (n) => Math.floor(Math.random() * n),
    limit = 8
): TwitchClip[] {
    const out: TwitchClip[] = [];
    for (const clip of orderShoutoutClips(clips, mode, randomIndex)) {
        if (!sanitizeTwitchClipId(clip.id)) continue;
        out.push(clip);
        if (out.length >= limit) break;
    }
    return out;
}

/** Primer clip con MP4 legacy derivable del thumbnail (fallback). */
export function selectShoutoutClipWithVideo(
    clips: TwitchClip[],
    mode: ShoutoutClipMode,
    randomIndex: (maxExclusive: number) => number = (n) => Math.floor(Math.random() * n)
): { clip: TwitchClip; videoUrl: string } | null {
    for (const clip of orderShoutoutClips(clips, mode, randomIndex)) {
        const clipId = sanitizeTwitchClipId(clip.id);
        const videoUrl = sanitizeTwitchClipPlaybackUrl(
            clipThumbnailToMp4Url(clip.thumbnail_url || '')
        );
        if (clipId && videoUrl) return { clip, videoUrl };
    }
    return null;
}

export function shoutoutDedupKey(userId: string, touser: string): string {
    return `overlay:shoutout:dedup:${userId}:${touser.toLowerCase()}`;
}

/** Solo dígitos — el cliente arma box art en static-cdn.jtvnw.net sin Helix Games. */
export function sanitizeTwitchGameId(raw: unknown): string {
    const id = String(raw ?? '').replace(/\D/g, '');
    return id.length > 0 && id.length <= 20 ? id : '';
}
