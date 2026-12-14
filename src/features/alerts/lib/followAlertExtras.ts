import type { CSSProperties } from 'react';
import { alertTextChromeStyle, cardFromChrome, resolveAlertChrome } from '@/features/alerts/lib/alertChrome';
import {
    BITS_ALIGN_TO_OFFSET,
    normalizeLayoutAlign,
    normalizeLayoutOffset,
    resolveBitsLayoutOffset
} from '@/features/alerts/lib/bitsRouletteNormalize';
import type { BitsLayoutOffset } from '@/features/alerts/lib/bitsRouletteTypes';
import {
    DEFAULT_FOLLOW_ALERT_URL,
    FOLLOW_BLOCKED_LOGINS_MAX,
    FOLLOW_KNOWN_BOTS,
    type FollowAlertUrlConfig,
    type FollowAnimMode,
    type FollowAnimSpeed,
    type FollowAvatarShape,
    type FollowAvatarSize,
    type FollowCardStyle,
    type FollowFrameShape,
    type FollowOverlayColor
} from '@/features/alerts/lib/followAlertTypes';
import {
    parseAnim,
    parseAnimSpeed,
    parseAvatarShape,
    parseAvatarSize,
    clampOverlayColor
} from '@/features/commands/lib/shoutoutOverlaySchema';

export type FollowLayerId = 'text' | 'avatar' | 'image';

const AVATAR_Y_DELTA = 12;

export function defaultAvatarOffsetFromText(text: BitsLayoutOffset): BitsLayoutOffset {
    return normalizeLayoutOffset({ x: text.x, y: text.y - AVATAR_Y_DELTA }, text);
}

/** Ancla de grupo: mueve texto/avatar/imagen juntos (avatar un poco arriba). */
export function followOffsetsForAlign(alignRaw: unknown): Pick<
    FollowAlertUrlConfig,
    'layoutAlign' | 'layoutOffset' | 'textOffset' | 'avatarOffset' | 'imageOffset'
> {
    const align = normalizeLayoutAlign(alignRaw);
    const base = { ...BITS_ALIGN_TO_OFFSET[align] };
    return {
        layoutAlign: align,
        layoutOffset: { ...base },
        textOffset: { ...base },
        avatarOffset: defaultAvatarOffsetFromText(base),
        imageOffset: { ...base }
    };
}

export function resolveFollowLayerOffsets(
    config: Pick<
        FollowAlertUrlConfig,
        'layoutAlign' | 'layoutOffset' | 'textOffset' | 'avatarOffset' | 'imageOffset'
    >
): Record<FollowLayerId, BitsLayoutOffset> {
    const legacy = resolveBitsLayoutOffset(config.layoutOffset, config.layoutAlign);
    const text = normalizeLayoutOffset(config.textOffset ?? legacy, legacy);
    const avatar = normalizeLayoutOffset(
        config.avatarOffset ?? defaultAvatarOffsetFromText(text),
        defaultAvatarOffsetFromText(text)
    );
    const image = normalizeLayoutOffset(config.imageOffset ?? legacy, legacy);
    return { text, avatar, image };
}

/** Migra prefs antiguas (solo layoutOffset) a capas. */
export function migrateFollowLayerOffsets(
    parsed: Partial<FollowAlertUrlConfig>
): Pick<FollowAlertUrlConfig, 'layoutOffset' | 'textOffset' | 'avatarOffset' | 'imageOffset'> {
    const legacy = resolveBitsLayoutOffset(parsed.layoutOffset, parsed.layoutAlign);
    const hasText = parsed.textOffset && typeof parsed.textOffset === 'object';
    const hasAvatar = parsed.avatarOffset && typeof parsed.avatarOffset === 'object';
    const hasImage = parsed.imageOffset && typeof parsed.imageOffset === 'object';
    const text = hasText ? normalizeLayoutOffset(parsed.textOffset, legacy) : { ...legacy };
    const avatar = hasAvatar
        ? normalizeLayoutOffset(parsed.avatarOffset, defaultAvatarOffsetFromText(text))
        : defaultAvatarOffsetFromText(text);
    const image = hasImage ? normalizeLayoutOffset(parsed.imageOffset, legacy) : { ...legacy };
    return {
        layoutOffset: normalizeLayoutOffset(parsed.layoutOffset ?? text, text),
        textOffset: text,
        avatarOffset: avatar,
        imageOffset: image
    };
}

export function offsetsNearlyEqual(a: BitsLayoutOffset, b: BitsLayoutOffset, eps = 0.05): boolean {
    return Math.abs(a.x - b.x) < eps && Math.abs(a.y - b.y) < eps;
}

export function isDefaultFollowTextOffset(offset: BitsLayoutOffset): boolean {
    return offsetsNearlyEqual(offset, DEFAULT_FOLLOW_ALERT_URL.textOffset);
}

export type FollowTextStyleFlags = Pick<
    FollowAlertUrlConfig,
    'textBold' | 'textItalic' | 'textUnderline' | 'textUppercase' | 'textShadow'
> &
    Partial<Pick<FollowAlertUrlConfig, 'letterSpacing' | 'textOpacity' | 'outlineWidth'>>;

export function normalizeFollowBool(raw: unknown, fallback: boolean): boolean {
    if (raw == null || raw === '') return fallback;
    if (typeof raw === 'boolean') return raw;
    const v = String(raw).trim().toLowerCase();
    if (v === '1' || v === 'true' || v === 'yes' || v === 'on') return true;
    if (v === '0' || v === 'false' || v === 'no' || v === 'off') return false;
    return fallback;
}

export function followTextDecorStyle(flags: FollowTextStyleFlags): CSSProperties {
    return {
        fontWeight: flags.textBold ? 800 : 400,
        fontStyle: flags.textItalic ? 'italic' : 'normal',
        textDecoration: flags.textUnderline ? 'underline' : 'none',
        textTransform: flags.textUppercase ? 'uppercase' : 'none',
        textShadow: flags.textShadow ? '0 2px 8px rgba(0,0,0,0.75), 0 0 2px rgba(0,0,0,0.9)' : 'none',
        ...alertTextChromeStyle({
            letterSpacing: flags.letterSpacing ?? 0,
            textOpacity: flags.textOpacity ?? 100,
            outlineWidth: flags.outlineWidth ?? 0
        })
    };
}

export function normalizeFollowFrameShape(raw: unknown): FollowFrameShape | null {
    const v = String(raw ?? '').trim().toLowerCase();
    if (v === 'none' || v === 'card' || v === 'pill') return v;
    return null;
}

export function followCardFromChrome(shape: FollowFrameShape, blurPx: number): FollowCardStyle {
    return cardFromChrome(shape, blurPx);
}

export function resolveFollowChrome(parsed: Partial<FollowAlertUrlConfig>) {
    return resolveAlertChrome(parsed);
}

export function normalizeFollowCardStyle(raw: unknown): FollowCardStyle {
    const v = String(raw ?? '')
        .trim()
        .toLowerCase();
    if (v === 'solid') return 'solid';
    if (v === 'none') return 'none';
    return 'glass';
}

export function normalizeFollowAnim(raw: unknown, fallback: FollowAnimMode = 'pop'): FollowAnimMode {
    return parseAnim(raw, fallback);
}

export function normalizeFollowAnimSpeed(raw: unknown): FollowAnimSpeed {
    return parseAnimSpeed(raw);
}

export function normalizeFollowAvatarSize(raw: unknown): FollowAvatarSize {
    return parseAvatarSize(raw);
}

export function normalizeFollowAvatarShape(raw: unknown): FollowAvatarShape {
    return parseAvatarShape(raw);
}

export function normalizeFollowOverlayColor(raw: unknown, fallback: FollowOverlayColor = 'auto'): FollowOverlayColor {
    const v = String(raw ?? '')
        .trim()
        .toLowerCase();
    if (!v || v === 'auto') return 'auto';
    const clamped = clampOverlayColor(v.startsWith('#') ? v : `#${v}`);
    return clamped === 'auto' ? fallback : (clamped as FollowOverlayColor);
}

export function normalizeAlertSoundVolume(raw: unknown, fallback = 70): number {
    const n = Math.floor(Number(raw));
    if (!Number.isFinite(n)) return fallback;
    return Math.min(100, Math.max(0, n));
}

export function normalizeBlockedLogins(raw: unknown): string[] {
    const list = Array.isArray(raw)
        ? raw
        : typeof raw === 'string'
          ? raw.split(/[,|\s]+/)
          : [];
    const seen = new Set<string>();
    const out: string[] = [];
    for (const item of list) {
        const login = String(item ?? '')
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9_]/g, '')
            .slice(0, 25);
        if (!login || seen.has(login)) continue;
        seen.add(login);
        out.push(login);
        if (out.length >= FOLLOW_BLOCKED_LOGINS_MAX) break;
    }
    return out;
}

export function isFollowLoginBlocked(
    loginOrName: string | undefined,
    config: Pick<FollowAlertUrlConfig, 'ignoreKnownBots' | 'blockedLogins'>
): boolean {
    const login = String(loginOrName ?? '')
        .trim()
        .toLowerCase();
    if (!login) return false;
    if (config.blockedLogins.some((b) => b === login)) return true;
    if (config.ignoreKnownBots && (FOLLOW_KNOWN_BOTS as readonly string[]).includes(login)) {
        return true;
    }
    return false;
}
