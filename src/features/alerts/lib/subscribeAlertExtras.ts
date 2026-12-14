import type { CSSProperties } from 'react';
import {
    BITS_ALIGN_TO_OFFSET,
    normalizeLayoutAlign,
    normalizeLayoutOffset,
    resolveBitsLayoutOffset
} from '@/features/alerts/lib/bitsRouletteNormalize';
import type { BitsLayoutOffset } from '@/features/alerts/lib/bitsRouletteTypes';
import {
    DEFAULT_SUBSCRIBE_ALERT_URL,
    SUBSCRIBE_BLOCKED_LOGINS_MAX,
    SUBSCRIBE_KNOWN_BOTS,
    type SubscribeAlertUrlConfig,
    type SubscribeAnimMode,
    type SubscribeAnimSpeed,
    type SubscribeAvatarShape,
    type SubscribeAvatarSize,
    type SubscribeCardStyle,
    type SubscribeOverlayColor
} from '@/features/alerts/lib/subscribeAlertTypes';
import {
    parseAnim,
    parseAnimSpeed,
    parseAvatarShape,
    parseAvatarSize,
    clampOverlayColor
} from '@/features/commands/lib/shoutoutOverlaySchema';

export type SubscribeLayerId = 'text' | 'avatar' | 'image';

const AVATAR_Y_DELTA = 12;

export function defaultAvatarOffsetFromText(text: BitsLayoutOffset): BitsLayoutOffset {
    return normalizeLayoutOffset({ x: text.x, y: text.y - AVATAR_Y_DELTA }, text);
}

/** Ancla de grupo: mueve texto/avatar/imagen juntos (avatar un poco arriba). */
export function subscribeOffsetsForAlign(alignRaw: unknown): Pick<
    SubscribeAlertUrlConfig,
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

export function resolveSubscribeLayerOffsets(
    config: Pick<
        SubscribeAlertUrlConfig,
        'layoutAlign' | 'layoutOffset' | 'textOffset' | 'avatarOffset' | 'imageOffset'
    >
): Record<SubscribeLayerId, BitsLayoutOffset> {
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
export function migrateSubscribeLayerOffsets(
    parsed: Partial<SubscribeAlertUrlConfig>
): Pick<SubscribeAlertUrlConfig, 'layoutOffset' | 'textOffset' | 'avatarOffset' | 'imageOffset'> {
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

export function isDefaultSubscribeTextOffset(offset: BitsLayoutOffset): boolean {
    return offsetsNearlyEqual(offset, DEFAULT_SUBSCRIBE_ALERT_URL.textOffset);
}

export type SubscribeTextStyleFlags = Pick<
    SubscribeAlertUrlConfig,
    'textBold' | 'textItalic' | 'textUnderline' | 'textUppercase' | 'textShadow'
>;

export function normalizeSubscribeBool(raw: unknown, fallback: boolean): boolean {
    if (raw == null || raw === '') return fallback;
    if (typeof raw === 'boolean') return raw;
    const v = String(raw).trim().toLowerCase();
    if (v === '1' || v === 'true' || v === 'yes' || v === 'on') return true;
    if (v === '0' || v === 'false' || v === 'no' || v === 'off') return false;
    return fallback;
}

/** Estilos tipográficos del mensaje (sin font-size/family). */
export function subscribeTextDecorStyle(flags: SubscribeTextStyleFlags): CSSProperties {
    return {
        fontWeight: flags.textBold ? 800 : 400,
        fontStyle: flags.textItalic ? 'italic' : 'normal',
        textDecoration: flags.textUnderline ? 'underline' : 'none',
        textTransform: flags.textUppercase ? 'uppercase' : 'none',
        textShadow: flags.textShadow ? '0 2px 8px rgba(0,0,0,0.75), 0 0 2px rgba(0,0,0,0.9)' : 'none'
    };
}

export function normalizeSubscribeCardStyle(raw: unknown): SubscribeCardStyle {
    const v = String(raw ?? '')
        .trim()
        .toLowerCase();
    if (v === 'solid') return 'solid';
    if (v === 'none') return 'none';
    return 'glass';
}

export function normalizeSubscribeAnim(raw: unknown, fallback: SubscribeAnimMode = 'pop'): SubscribeAnimMode {
    return parseAnim(raw, fallback);
}

export function normalizeSubscribeAnimSpeed(raw: unknown): SubscribeAnimSpeed {
    return parseAnimSpeed(raw);
}

export function normalizeSubscribeAvatarSize(raw: unknown): SubscribeAvatarSize {
    return parseAvatarSize(raw);
}

export function normalizeSubscribeAvatarShape(raw: unknown): SubscribeAvatarShape {
    return parseAvatarShape(raw);
}

export function normalizeSubscribeOverlayColor(raw: unknown, fallback: SubscribeOverlayColor = 'auto'): SubscribeOverlayColor {
    const v = String(raw ?? '')
        .trim()
        .toLowerCase();
    if (!v || v === 'auto') return 'auto';
    const clamped = clampOverlayColor(v.startsWith('#') ? v : `#${v}`);
    return clamped === 'auto' ? fallback : (clamped as SubscribeOverlayColor);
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
        if (out.length >= SUBSCRIBE_BLOCKED_LOGINS_MAX) break;
    }
    return out;
}

export function isSubscribeLoginBlocked(
    loginOrName: string | undefined,
    config: Pick<SubscribeAlertUrlConfig, 'ignoreKnownBots' | 'blockedLogins'>
): boolean {
    const login = String(loginOrName ?? '')
        .trim()
        .toLowerCase();
    if (!login) return false;
    if (config.blockedLogins.some((b) => b === login)) return true;
    if (config.ignoreKnownBots && (SUBSCRIBE_KNOWN_BOTS as readonly string[]).includes(login)) {
        return true;
    }
    return false;
}
