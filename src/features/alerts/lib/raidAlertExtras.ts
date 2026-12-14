import type { CSSProperties } from 'react';
import {
    BITS_ALIGN_TO_OFFSET,
    normalizeLayoutAlign,
    normalizeLayoutOffset,
    resolveBitsLayoutOffset
} from '@/features/alerts/lib/bitsRouletteNormalize';
import type { BitsLayoutOffset } from '@/features/alerts/lib/bitsRouletteTypes';
import {
    DEFAULT_RAID_ALERT_URL,
    RAID_BLOCKED_LOGINS_MAX,
    RAID_KNOWN_BOTS,
    type RaidAlertUrlConfig,
    type RaidAnimMode,
    type RaidAnimSpeed,
    type RaidAvatarShape,
    type RaidAvatarSize,
    type RaidCardStyle,
    type RaidOverlayColor
} from '@/features/alerts/lib/raidAlertTypes';
import {
    parseAnim,
    parseAnimSpeed,
    parseAvatarShape,
    parseAvatarSize,
    clampOverlayColor
} from '@/features/commands/lib/shoutoutOverlaySchema';

export type RaidLayerId = 'text' | 'avatar' | 'image';

const AVATAR_Y_DELTA = 12;

export function defaultAvatarOffsetFromText(text: BitsLayoutOffset): BitsLayoutOffset {
    return normalizeLayoutOffset({ x: text.x, y: text.y - AVATAR_Y_DELTA }, text);
}

/** Ancla de grupo: mueve texto/avatar/imagen juntos (avatar un poco arriba). */
export function raidOffsetsForAlign(alignRaw: unknown): Pick<
    RaidAlertUrlConfig,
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

export function resolveRaidLayerOffsets(
    config: Pick<
        RaidAlertUrlConfig,
        'layoutAlign' | 'layoutOffset' | 'textOffset' | 'avatarOffset' | 'imageOffset'
    >
): Record<RaidLayerId, BitsLayoutOffset> {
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
export function migrateRaidLayerOffsets(
    parsed: Partial<RaidAlertUrlConfig>
): Pick<RaidAlertUrlConfig, 'layoutOffset' | 'textOffset' | 'avatarOffset' | 'imageOffset'> {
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

export function isDefaultRaidTextOffset(offset: BitsLayoutOffset): boolean {
    return offsetsNearlyEqual(offset, DEFAULT_RAID_ALERT_URL.textOffset);
}

export type RaidTextStyleFlags = Pick<
    RaidAlertUrlConfig,
    'textBold' | 'textItalic' | 'textUnderline' | 'textUppercase' | 'textShadow'
>;

export function normalizeRaidBool(raw: unknown, fallback: boolean): boolean {
    if (raw == null || raw === '') return fallback;
    if (typeof raw === 'boolean') return raw;
    const v = String(raw).trim().toLowerCase();
    if (v === '1' || v === 'true' || v === 'yes' || v === 'on') return true;
    if (v === '0' || v === 'false' || v === 'no' || v === 'off') return false;
    return fallback;
}

/** Estilos tipográficos del mensaje (sin font-size/family). */
export function raidTextDecorStyle(flags: RaidTextStyleFlags): CSSProperties {
    return {
        fontWeight: flags.textBold ? 800 : 400,
        fontStyle: flags.textItalic ? 'italic' : 'normal',
        textDecoration: flags.textUnderline ? 'underline' : 'none',
        textTransform: flags.textUppercase ? 'uppercase' : 'none',
        textShadow: flags.textShadow ? '0 2px 8px rgba(0,0,0,0.75), 0 0 2px rgba(0,0,0,0.9)' : 'none'
    };
}

export function normalizeRaidCardStyle(raw: unknown): RaidCardStyle {
    const v = String(raw ?? '')
        .trim()
        .toLowerCase();
    if (v === 'solid') return 'solid';
    if (v === 'none') return 'none';
    return 'glass';
}

export function normalizeRaidAnim(raw: unknown, fallback: RaidAnimMode = 'pop'): RaidAnimMode {
    return parseAnim(raw, fallback);
}

export function normalizeRaidAnimSpeed(raw: unknown): RaidAnimSpeed {
    return parseAnimSpeed(raw);
}

export function normalizeRaidAvatarSize(raw: unknown): RaidAvatarSize {
    return parseAvatarSize(raw);
}

export function normalizeRaidAvatarShape(raw: unknown): RaidAvatarShape {
    return parseAvatarShape(raw);
}

export function normalizeRaidOverlayColor(raw: unknown, fallback: RaidOverlayColor = 'auto'): RaidOverlayColor {
    const v = String(raw ?? '')
        .trim()
        .toLowerCase();
    if (!v || v === 'auto') return 'auto';
    const clamped = clampOverlayColor(v.startsWith('#') ? v : `#${v}`);
    return clamped === 'auto' ? fallback : (clamped as RaidOverlayColor);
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
        if (out.length >= RAID_BLOCKED_LOGINS_MAX) break;
    }
    return out;
}

export function isRaidLoginBlocked(
    loginOrName: string | undefined,
    config: Pick<RaidAlertUrlConfig, 'ignoreKnownBots' | 'blockedLogins'>
): boolean {
    const login = String(loginOrName ?? '')
        .trim()
        .toLowerCase();
    if (!login) return false;
    if (config.blockedLogins.some((b) => b === login)) return true;
    if (config.ignoreKnownBots && (RAID_KNOWN_BOTS as readonly string[]).includes(login)) {
        return true;
    }
    return false;
}
