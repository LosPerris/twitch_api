import type { CSSProperties } from 'react';
import {
    BITS_ALIGN_TO_OFFSET,
    normalizeBitsFontFamily,
    normalizeBitsFontSize,
    normalizeLayoutAlign,
    normalizeLayoutOffset,
    resolveBitsLayoutOffset
} from '@/features/alerts/lib/bitsRouletteNormalize';
import type { BitsLayoutOffset } from '@/features/alerts/lib/bitsRouletteTypes';
import { normalizeFollowBool } from '@/features/alerts/lib/followAlertExtras';
import {
    DEFAULT_TIMERS_OVERLAY_URL,
    TIMERS_BORDER_STYLES,
    TIMERS_FRAME_PADDINGS,
    TIMERS_FRAME_RADII,
    TIMERS_FRAME_SHAPES,
    TIMERS_LABEL_ALIGNS,
    TIMERS_LABEL_MAX,
    TIMERS_LABEL_POSITIONS,
    TIMERS_LABEL_SIZES,
    type TimersBorderStyle,
    type TimersLabelAlign,
    type TimersFramePadding,
    type TimersFrameRadius,
    type TimersFrameShape,
    type TimersLabelPosition,
    type TimersLabelSize,
    type TimersOverlayColor,
    type TimersOverlayUrlConfig
} from '@/features/tools/timers/lib/timersOverlayTypes';

function parseFlag(raw: string | null): boolean {
    const v = (raw || '').toLowerCase();
    return v === '1' || v === 'true';
}

function offsetsNearlyEqual(a: BitsLayoutOffset, b: BitsLayoutOffset, eps = 0.05): boolean {
    return Math.abs(a.x - b.x) < eps && Math.abs(a.y - b.y) < eps;
}

function clampInt(raw: unknown, min: number, max: number, fallback: number): number {
    const n = Math.round(Number(raw));
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
}

/** Mapa legacy mood/card → shape + flags. */
type LegacyPack = {
    frameShape: TimersFrameShape;
    glassBlur?: boolean;
    hardShadow?: boolean;
    scanlines?: boolean;
};

const LEGACY_TO_SHAPE: Record<string, LegacyPack> = {
    none: { frameShape: 'none' },
    plain: { frameShape: 'none' },
    // shapes directos
    card: { frameShape: 'card' },
    banner: { frameShape: 'banner' },
    pill: { frameShape: 'pill' },
    hud: { frameShape: 'hud' },
    // moods / cards viejos
    cinema: { frameShape: 'banner' },
    starwars: { frameShape: 'banner' },
    neon: { frameShape: 'hud' },
    cyber: { frameShape: 'hud' },
    crt: { frameShape: 'card', scanlines: true },
    arcade: { frameShape: 'card', scanlines: true },
    led: { frameShape: 'card', scanlines: true },
    glass: { frameShape: 'card', glassBlur: true },
    holo: { frameShape: 'card', glassBlur: true },
    ember: { frameShape: 'card', hardShadow: true },
    royal: { frameShape: 'card', hardShadow: true },
    solid: { frameShape: 'card', hardShadow: true },
    tactical: { frameShape: 'hud' },
    paper: { frameShape: 'pill' },
    ticker: { frameShape: 'pill' },
    comic: { frameShape: 'pill' },
    outline: { frameShape: 'pill' }
};

export function normalizeTimersFrameShape(raw: unknown): TimersFrameShape {
    const v = String(raw ?? '')
        .trim()
        .toLowerCase();
    if ((TIMERS_FRAME_SHAPES as readonly string[]).includes(v)) return v as TimersFrameShape;
    const legacy = LEGACY_TO_SHAPE[v];
    if (legacy) return legacy.frameShape;
    return DEFAULT_TIMERS_OVERLAY_URL.frameShape;
}

/** Resuelve shape + flags desde un id legacy o campos nuevos. */
export function migrateTimersLookToFrame(
    raw: unknown
): Pick<TimersOverlayUrlConfig, 'frameShape' | 'glassBlur' | 'hardShadow' | 'scanlines'> {
    const v = String(raw ?? '')
        .trim()
        .toLowerCase();
    const pack = LEGACY_TO_SHAPE[v];
    if (pack) {
        return {
            frameShape: pack.frameShape,
            glassBlur: Boolean(pack.glassBlur),
            hardShadow: Boolean(pack.hardShadow),
            scanlines: Boolean(pack.scanlines)
        };
    }
    return {
        frameShape: normalizeTimersFrameShape(raw),
        glassBlur: false,
        hardShadow: false,
        scanlines: false
    };
}

/** @deprecated — alias de normalizeTimersFrameShape para prefs viejas. */
export function normalizeTimersLookStyle(raw: unknown): TimersFrameShape {
    return normalizeTimersFrameShape(raw);
}

/** @deprecated */
export function normalizeTimersCardStyle(raw: unknown): TimersFrameShape {
    return normalizeTimersFrameShape(raw);
}

export function normalizeTimersOverlayColor(
    raw: unknown,
    fallback: TimersOverlayColor = 'auto'
): TimersOverlayColor {
    const v = String(raw ?? '')
        .trim()
        .toLowerCase();
    if (!v || v === 'auto') return 'auto';
    const hex = v.startsWith('#') ? v : `#${v}`;
    if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex)) return hex as TimersOverlayColor;
    return fallback;
}

export function normalizeTimersFrameRadius(raw: unknown): TimersFrameRadius {
    const v = String(raw ?? '')
        .trim()
        .toLowerCase();
    return (TIMERS_FRAME_RADII as readonly string[]).includes(v)
        ? (v as TimersFrameRadius)
        : DEFAULT_TIMERS_OVERLAY_URL.frameRadius;
}

export function normalizeTimersFramePadding(raw: unknown): TimersFramePadding {
    const v = String(raw ?? '')
        .trim()
        .toLowerCase();
    return (TIMERS_FRAME_PADDINGS as readonly string[]).includes(v)
        ? (v as TimersFramePadding)
        : DEFAULT_TIMERS_OVERLAY_URL.framePadding;
}

export function normalizeTimersBorderStyle(raw: unknown): TimersBorderStyle {
    const v = String(raw ?? '')
        .trim()
        .toLowerCase();
    return (TIMERS_BORDER_STYLES as readonly string[]).includes(v)
        ? (v as TimersBorderStyle)
        : DEFAULT_TIMERS_OVERLAY_URL.borderStyle;
}

export function normalizeTimersLabelAlign(raw: unknown): TimersLabelAlign {
    const v = String(raw ?? '')
        .trim()
        .toLowerCase();
    return (TIMERS_LABEL_ALIGNS as readonly string[]).includes(v)
        ? (v as TimersLabelAlign)
        : DEFAULT_TIMERS_OVERLAY_URL.labelAlign;
}

export function normalizeTimersLabelPosition(raw: unknown): TimersLabelPosition {
    const v = String(raw ?? '')
        .trim()
        .toLowerCase();
    return (TIMERS_LABEL_POSITIONS as readonly string[]).includes(v)
        ? (v as TimersLabelPosition)
        : DEFAULT_TIMERS_OVERLAY_URL.labelPosition;
}

export function normalizeTimersLabelSize(raw: unknown): TimersLabelSize {
    const v = String(raw ?? '')
        .trim()
        .toLowerCase();
    return (TIMERS_LABEL_SIZES as readonly string[]).includes(v)
        ? (v as TimersLabelSize)
        : DEFAULT_TIMERS_OVERLAY_URL.labelSize;
}

/** Al escribir: no hace trim (si no, el espacio entre palabras se come al teclear). */
export function draftTimersLabelText(raw: unknown): string {
    return String(raw ?? '')
        .replace(/\r?\n/g, ' ')
        .slice(0, TIMERS_LABEL_MAX);
}

/** Al guardar / URL: colapsa espacios y recorta extremos. */
export function normalizeTimersLabelText(raw: unknown): string {
    return draftTimersLabelText(raw).replace(/\s+/g, ' ').trim();
}

export function timersOffsetsForAlign(
    alignRaw: unknown
): Pick<TimersOverlayUrlConfig, 'layoutAlign' | 'layoutOffset'> {
    const layoutAlign = normalizeLayoutAlign(alignRaw);
    return {
        layoutAlign,
        layoutOffset: { ...BITS_ALIGN_TO_OFFSET[layoutAlign] }
    };
}

type PartialLegacy = Partial<TimersOverlayUrlConfig> & {
    lookStyle?: unknown;
    cardStyle?: unknown;
};

function frameFromPartial(parsed: PartialLegacy): Pick<
    TimersOverlayUrlConfig,
    'frameShape' | 'glassBlur' | 'hardShadow' | 'scanlines'
> {
    if (parsed.frameShape != null || parsed.glassBlur != null || parsed.hardShadow != null || parsed.scanlines != null) {
        const legacyId = parsed.lookStyle ?? parsed.cardStyle;
        const migrated = legacyId != null ? migrateTimersLookToFrame(legacyId) : null;
        return {
            frameShape:
                parsed.frameShape != null
                    ? normalizeTimersFrameShape(parsed.frameShape)
                    : migrated?.frameShape ?? DEFAULT_TIMERS_OVERLAY_URL.frameShape,
            glassBlur:
                parsed.glassBlur != null
                    ? normalizeFollowBool(parsed.glassBlur, false)
                    : migrated?.glassBlur ?? DEFAULT_TIMERS_OVERLAY_URL.glassBlur,
            hardShadow:
                parsed.hardShadow != null
                    ? normalizeFollowBool(parsed.hardShadow, false)
                    : migrated?.hardShadow ?? DEFAULT_TIMERS_OVERLAY_URL.hardShadow,
            scanlines:
                parsed.scanlines != null
                    ? normalizeFollowBool(parsed.scanlines, false)
                    : migrated?.scanlines ?? DEFAULT_TIMERS_OVERLAY_URL.scanlines
        };
    }
    const legacyId = parsed.lookStyle ?? parsed.cardStyle;
    if (legacyId != null) return migrateTimersLookToFrame(legacyId);
    return {
        frameShape: DEFAULT_TIMERS_OVERLAY_URL.frameShape,
        glassBlur: DEFAULT_TIMERS_OVERLAY_URL.glassBlur,
        hardShadow: DEFAULT_TIMERS_OVERLAY_URL.hardShadow,
        scanlines: DEFAULT_TIMERS_OVERLAY_URL.scanlines
    };
}

export function normalizeTimersOverlayConfig(
    parsed: PartialLegacy | null | undefined
): TimersOverlayUrlConfig {
    if (!parsed) {
        return {
            ...DEFAULT_TIMERS_OVERLAY_URL,
            layoutOffset: { ...DEFAULT_TIMERS_OVERLAY_URL.layoutOffset }
        };
    }
    const layoutAlign = normalizeLayoutAlign(parsed.layoutAlign);
    const layoutOffset = resolveBitsLayoutOffset(parsed.layoutOffset, layoutAlign);
    const frame = frameFromPartial(parsed);
    return {
        ...frame,
        layoutAlign,
        layoutOffset,
        fontSize: normalizeBitsFontSize(parsed.fontSize),
        fontFamily: normalizeBitsFontFamily(parsed.fontFamily),
        textBold: normalizeFollowBool(parsed.textBold, DEFAULT_TIMERS_OVERLAY_URL.textBold),
        textItalic: normalizeFollowBool(parsed.textItalic, false),
        textShadow: normalizeFollowBool(parsed.textShadow, DEFAULT_TIMERS_OVERLAY_URL.textShadow),
        textColor: normalizeTimersOverlayColor(parsed.textColor),
        cardBg: normalizeTimersOverlayColor(parsed.cardBg),
        accentColor: normalizeTimersOverlayColor(parsed.accentColor),
        borderColor: normalizeTimersOverlayColor(parsed.borderColor),
        glowColor: normalizeTimersOverlayColor(parsed.glowColor),
        cardBg2: normalizeTimersOverlayColor(parsed.cardBg2),
        useGradient: normalizeFollowBool(parsed.useGradient, DEFAULT_TIMERS_OVERLAY_URL.useGradient),
        gradientAngle: clampInt(parsed.gradientAngle, 0, 360, DEFAULT_TIMERS_OVERLAY_URL.gradientAngle),
        ...(() => {
            // glassBlur:true con blurPx:0 no debe apagar el cristal (bug del toggle).
            const glassOn = normalizeFollowBool(parsed.glassBlur, false);
            const blurNum = parsed.blurPx != null ? Number(parsed.blurPx) : NaN;
            const blurPx =
                Number.isFinite(blurNum) && blurNum > 0
                    ? clampInt(blurNum, 0, 40, 0)
                    : glassOn
                      ? 18
                      : 0;
            return { blurPx, glassBlur: blurPx > 0 };
        })(),
        glowStrength: clampInt(parsed.glowStrength, 0, 100, DEFAULT_TIMERS_OVERLAY_URL.glowStrength),
        digitOpacity: clampInt(parsed.digitOpacity, 0, 100, DEFAULT_TIMERS_OVERLAY_URL.digitOpacity),
        lineHeight: clampInt(parsed.lineHeight, 80, 160, DEFAULT_TIMERS_OVERLAY_URL.lineHeight),
        shadowColor: normalizeTimersOverlayColor(parsed.shadowColor),
        shadowBlur: clampInt(parsed.shadowBlur, 0, 40, DEFAULT_TIMERS_OVERLAY_URL.shadowBlur),
        outlineColor: normalizeTimersOverlayColor(parsed.outlineColor),
        outlineWidth: clampInt(parsed.outlineWidth, 0, 16, DEFAULT_TIMERS_OVERLAY_URL.outlineWidth),
        letterSpacing: clampInt(parsed.letterSpacing, -20, 40, DEFAULT_TIMERS_OVERLAY_URL.letterSpacing),
        digitScale: clampInt(parsed.digitScale, 70, 160, DEFAULT_TIMERS_OVERLAY_URL.digitScale),
        frameOpacity: clampInt(parsed.frameOpacity, 0, 100, DEFAULT_TIMERS_OVERLAY_URL.frameOpacity),
        frameRadius: normalizeTimersFrameRadius(parsed.frameRadius),
        framePadding: normalizeTimersFramePadding(parsed.framePadding),
        borderWidth: clampInt(parsed.borderWidth, 0, 16, DEFAULT_TIMERS_OVERLAY_URL.borderWidth),
        padX: clampInt(parsed.padX, 0, 64, DEFAULT_TIMERS_OVERLAY_URL.padX),
        padY: clampInt(parsed.padY, 0, 64, DEFAULT_TIMERS_OVERLAY_URL.padY),
        boxShadowColor: normalizeTimersOverlayColor(parsed.boxShadowColor),
        boxShadowX: clampInt(parsed.boxShadowX, -24, 24, DEFAULT_TIMERS_OVERLAY_URL.boxShadowX),
        boxShadowY: clampInt(parsed.boxShadowY, -24, 24, DEFAULT_TIMERS_OVERLAY_URL.boxShadowY),
        boxShadowBlur: clampInt(parsed.boxShadowBlur, 0, 40, DEFAULT_TIMERS_OVERLAY_URL.boxShadowBlur),
        scanlineStrength: clampInt(
            parsed.scanlineStrength,
            0,
            100,
            DEFAULT_TIMERS_OVERLAY_URL.scanlineStrength
        ),
        radiusPx: clampInt(parsed.radiusPx, 0, 999, DEFAULT_TIMERS_OVERLAY_URL.radiusPx),
        borderStyle: normalizeTimersBorderStyle(parsed.borderStyle),
        showDecor: normalizeFollowBool(parsed.showDecor, DEFAULT_TIMERS_OVERLAY_URL.showDecor),
        labelColor: normalizeTimersOverlayColor(parsed.labelColor),
        labelPosition: normalizeTimersLabelPosition(parsed.labelPosition),
        labelAlign: normalizeTimersLabelAlign(parsed.labelAlign),
        labelSize: normalizeTimersLabelSize(parsed.labelSize),
        labelOpacity: clampInt(parsed.labelOpacity, 0, 100, DEFAULT_TIMERS_OVERLAY_URL.labelOpacity),
        labelBold: normalizeFollowBool(parsed.labelBold, DEFAULT_TIMERS_OVERLAY_URL.labelBold),
        labelItalic: normalizeFollowBool(parsed.labelItalic, false),
        labelUppercase: normalizeFollowBool(
            parsed.labelUppercase,
            DEFAULT_TIMERS_OVERLAY_URL.labelUppercase
        ),
        labelTracking: clampInt(parsed.labelTracking, -10, 40, DEFAULT_TIMERS_OVERLAY_URL.labelTracking),
        stackGap: clampInt(parsed.stackGap, 0, 32, DEFAULT_TIMERS_OVERLAY_URL.stackGap),
        accentBarColor: normalizeTimersOverlayColor(parsed.accentBarColor),
        accentBarHeight: clampInt(
            parsed.accentBarHeight,
            0,
            16,
            DEFAULT_TIMERS_OVERLAY_URL.accentBarHeight
        ),
        accentBarWidth: clampInt(
            parsed.accentBarWidth,
            0,
            100,
            DEFAULT_TIMERS_OVERLAY_URL.accentBarWidth
        ),
        accentBarRadius: clampInt(
            parsed.accentBarRadius,
            0,
            20,
            DEFAULT_TIMERS_OVERLAY_URL.accentBarRadius
        ),
        accentBarGap: clampInt(parsed.accentBarGap, 0, 32, DEFAULT_TIMERS_OVERLAY_URL.accentBarGap),
        badgeBg: normalizeTimersOverlayColor(parsed.badgeBg),
        badgeText: normalizeTimersOverlayColor(parsed.badgeText),
        badgeRadius: clampInt(parsed.badgeRadius, 0, 24, DEFAULT_TIMERS_OVERLAY_URL.badgeRadius),
        pulseScale: clampInt(parsed.pulseScale, 100, 140, DEFAULT_TIMERS_OVERLAY_URL.pulseScale),
        showAccentBar: normalizeFollowBool(
            parsed.showAccentBar,
            DEFAULT_TIMERS_OVERLAY_URL.showAccentBar
        ),
        showLabel: normalizeFollowBool(parsed.showLabel, DEFAULT_TIMERS_OVERLAY_URL.showLabel),
        labelText: normalizeTimersLabelText(parsed.labelText),
        showLastExtension: normalizeFollowBool(
            parsed.showLastExtension,
            DEFAULT_TIMERS_OVERLAY_URL.showLastExtension
        ),
        pulseOnExtend: normalizeFollowBool(
            parsed.pulseOnExtend,
            DEFAULT_TIMERS_OVERLAY_URL.pulseOnExtend
        )
    };
}

export function parseTimersOverlayUrlConfig(search = ''): TimersOverlayUrlConfig {
    const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
    const ox = params.get('ox');
    const oy = params.get('oy');
    const offsetRaw =
        ox != null && oy != null ? { x: Number(ox), y: Number(oy) } : undefined;

    const shapeParam = params.get('shape');
    const legacyStyle = params.get('style') ?? params.get('card');
    const migrated = !shapeParam && legacyStyle ? migrateTimersLookToFrame(legacyStyle) : null;

    const hasBlur = params.has('blur');
    const hasHard = params.has('hard');
    const hasScan = params.has('scan');

    return normalizeTimersOverlayConfig({
        frameShape: shapeParam
            ? normalizeTimersFrameShape(shapeParam)
            : migrated?.frameShape ?? DEFAULT_TIMERS_OVERLAY_URL.frameShape,
        glassBlur: hasBlur
            ? parseFlag(params.get('blur'))
            : migrated?.glassBlur ?? DEFAULT_TIMERS_OVERLAY_URL.glassBlur,
        hardShadow: hasHard
            ? parseFlag(params.get('hard'))
            : migrated?.hardShadow ?? DEFAULT_TIMERS_OVERLAY_URL.hardShadow,
        scanlines: hasScan
            ? parseFlag(params.get('scan'))
            : migrated?.scanlines ?? DEFAULT_TIMERS_OVERLAY_URL.scanlines,
        layoutAlign: params.get('align')
            ? normalizeLayoutAlign(params.get('align'))
            : DEFAULT_TIMERS_OVERLAY_URL.layoutAlign,
        layoutOffset: resolveBitsLayoutOffset(
            offsetRaw,
            params.get('align') ?? DEFAULT_TIMERS_OVERLAY_URL.layoutAlign
        ),
        fontSize: params.get('fs')
            ? normalizeBitsFontSize(params.get('fs'))
            : DEFAULT_TIMERS_OVERLAY_URL.fontSize,
        fontFamily: params.get('ff')
            ? normalizeBitsFontFamily(params.get('ff'))
            : DEFAULT_TIMERS_OVERLAY_URL.fontFamily,
        textBold:
            params.get('tb') == null
                ? DEFAULT_TIMERS_OVERLAY_URL.textBold
                : normalizeFollowBool(params.get('tb'), true),
        textItalic: normalizeFollowBool(params.get('ti'), false),
        textShadow:
            params.get('ts') == null
                ? DEFAULT_TIMERS_OVERLAY_URL.textShadow
                : normalizeFollowBool(params.get('ts'), true),
        textColor: normalizeTimersOverlayColor(params.get('tc')),
        cardBg: normalizeTimersOverlayColor(params.get('cb')),
        accentColor: normalizeTimersOverlayColor(params.get('ac')),
        borderColor: normalizeTimersOverlayColor(params.get('bc')),
        glowColor: normalizeTimersOverlayColor(params.get('gc')),
        cardBg2: normalizeTimersOverlayColor(params.get('cb2')),
        useGradient: parseFlag(params.get('grad')),
        glowStrength:
            params.get('gs') == null
                ? DEFAULT_TIMERS_OVERLAY_URL.glowStrength
                : clampInt(params.get('gs'), 0, 100, DEFAULT_TIMERS_OVERLAY_URL.glowStrength),
        outlineWidth:
            params.get('ow') == null
                ? DEFAULT_TIMERS_OVERLAY_URL.outlineWidth
                : clampInt(params.get('ow'), 0, 16, DEFAULT_TIMERS_OVERLAY_URL.outlineWidth),
        digitOpacity:
            params.get('dop') == null
                ? undefined
                : clampInt(params.get('dop'), 0, 100, DEFAULT_TIMERS_OVERLAY_URL.digitOpacity),
        lineHeight:
            params.get('lh') == null
                ? undefined
                : clampInt(params.get('lh'), 80, 160, DEFAULT_TIMERS_OVERLAY_URL.lineHeight),
        shadowColor: normalizeTimersOverlayColor(params.get('shc')),
        shadowBlur:
            params.get('shb') == null
                ? undefined
                : clampInt(params.get('shb'), 0, 40, DEFAULT_TIMERS_OVERLAY_URL.shadowBlur),
        outlineColor: normalizeTimersOverlayColor(params.get('oc')),
        gradientAngle:
            params.get('ga') == null
                ? undefined
                : clampInt(params.get('ga'), 0, 360, DEFAULT_TIMERS_OVERLAY_URL.gradientAngle),
        blurPx: params.get('blurpx') == null ? undefined : Number(params.get('blurpx')),
        padX: params.get('px') == null ? undefined : Number(params.get('px')),
        padY: params.get('py') == null ? undefined : Number(params.get('py')),
        boxShadowColor: normalizeTimersOverlayColor(params.get('bsc')),
        boxShadowX: params.get('bsx') == null ? undefined : Number(params.get('bsx')),
        boxShadowY: params.get('bsy') == null ? undefined : Number(params.get('bsy')),
        boxShadowBlur: params.get('bsb') == null ? undefined : Number(params.get('bsb')),
        scanlineStrength: params.get('scn') == null ? undefined : Number(params.get('scn')),
        labelAlign: normalizeTimersLabelAlign(params.get('la')),
        labelOpacity: params.get('lop') == null ? undefined : Number(params.get('lop')),
        labelBold: params.get('lb') == null ? undefined : parseFlag(params.get('lb')),
        labelItalic: params.get('li') == null ? undefined : parseFlag(params.get('li')),
        labelUppercase: params.get('lu') == null ? undefined : parseFlag(params.get('lu')),
        labelTracking: params.get('ltk') == null ? undefined : Number(params.get('ltk')),
        stackGap: params.get('gap') == null ? undefined : Number(params.get('gap')),
        accentBarColor: normalizeTimersOverlayColor(params.get('abc')),
        accentBarHeight: params.get('abh') == null ? undefined : Number(params.get('abh')),
        accentBarWidth: params.get('abw') == null ? undefined : Number(params.get('abw')),
        accentBarRadius: params.get('abr') == null ? undefined : Number(params.get('abr')),
        accentBarGap: params.get('abg') == null ? undefined : Number(params.get('abg')),
        badgeBg: normalizeTimersOverlayColor(params.get('bbg')),
        badgeText: normalizeTimersOverlayColor(params.get('btx')),
        badgeRadius: params.get('brd') == null ? undefined : Number(params.get('brd')),
        pulseScale: params.get('psc') == null ? undefined : Number(params.get('psc')),
        letterSpacing:
            params.get('ls') == null
                ? DEFAULT_TIMERS_OVERLAY_URL.letterSpacing
                : clampInt(params.get('ls'), -20, 40, DEFAULT_TIMERS_OVERLAY_URL.letterSpacing),
        digitScale:
            params.get('ds') == null
                ? DEFAULT_TIMERS_OVERLAY_URL.digitScale
                : clampInt(params.get('ds'), 70, 140, DEFAULT_TIMERS_OVERLAY_URL.digitScale),
        frameOpacity:
            params.get('fo') == null
                ? DEFAULT_TIMERS_OVERLAY_URL.frameOpacity
                : clampInt(params.get('fo'), 0, 100, DEFAULT_TIMERS_OVERLAY_URL.frameOpacity),
        frameRadius: params.get('fr')
            ? normalizeTimersFrameRadius(params.get('fr'))
            : DEFAULT_TIMERS_OVERLAY_URL.frameRadius,
        framePadding: params.get('fp')
            ? normalizeTimersFramePadding(params.get('fp'))
            : DEFAULT_TIMERS_OVERLAY_URL.framePadding,
        borderWidth:
            params.get('bw') == null
                ? DEFAULT_TIMERS_OVERLAY_URL.borderWidth
                : clampInt(params.get('bw'), 0, 12, DEFAULT_TIMERS_OVERLAY_URL.borderWidth),
        radiusPx:
            params.get('rp') == null
                ? DEFAULT_TIMERS_OVERLAY_URL.radiusPx
                : clampInt(params.get('rp'), 0, 999, DEFAULT_TIMERS_OVERLAY_URL.radiusPx),
        borderStyle: params.get('bst')
            ? normalizeTimersBorderStyle(params.get('bst'))
            : DEFAULT_TIMERS_OVERLAY_URL.borderStyle,
        showDecor:
            params.get('deco') == null
                ? DEFAULT_TIMERS_OVERLAY_URL.showDecor
                : parseFlag(params.get('deco')),
        labelColor: normalizeTimersOverlayColor(params.get('lc')),
        labelPosition: params.get('lp')
            ? normalizeTimersLabelPosition(params.get('lp'))
            : DEFAULT_TIMERS_OVERLAY_URL.labelPosition,
        labelSize: params.get('lbs')
            ? normalizeTimersLabelSize(params.get('lbs'))
            : DEFAULT_TIMERS_OVERLAY_URL.labelSize,
        showAccentBar: parseFlag(params.get('bar')),
        showLabel: parseFlag(params.get('label')),
        labelText: normalizeTimersLabelText(params.get('lt') || ''),
        showLastExtension:
            params.get('ext') == null
                ? DEFAULT_TIMERS_OVERLAY_URL.showLastExtension
                : parseFlag(params.get('ext')),
        pulseOnExtend:
            params.get('pulse') == null
                ? DEFAULT_TIMERS_OVERLAY_URL.pulseOnExtend
                : parseFlag(params.get('pulse'))
    });
}

function setOrDelete(url: URLSearchParams, key: string, value: string | null) {
    if (value == null || value === '') url.delete(key);
    else url.set(key, value);
}

export function appendTimersOverlayParams(rawUrl: string, config: TimersOverlayUrlConfig): string {
    if (!rawUrl) return '';
    try {
        const urlObj = new URL(
            rawUrl,
            typeof window !== 'undefined' ? window.location.origin : 'http://localhost'
        );
        const next = normalizeTimersOverlayConfig(config);
        const p = urlObj.searchParams;
        const d = DEFAULT_TIMERS_OVERLAY_URL;

        p.delete('card');
        p.delete('style');
        setOrDelete(p, 'shape', next.frameShape !== d.frameShape ? next.frameShape : null);
        setOrDelete(p, 'blur', next.glassBlur ? '1' : null);
        setOrDelete(p, 'hard', next.hardShadow ? '1' : null);
        setOrDelete(p, 'scan', next.scanlines ? '1' : null);
        setOrDelete(p, 'align', next.layoutAlign !== d.layoutAlign ? next.layoutAlign : null);

        const defaultOffset = BITS_ALIGN_TO_OFFSET[next.layoutAlign];
        const offset = normalizeLayoutOffset(next.layoutOffset, defaultOffset);
        if (!offsetsNearlyEqual(offset, defaultOffset)) {
            p.set('ox', String(offset.x));
            p.set('oy', String(offset.y));
        } else {
            p.delete('ox');
            p.delete('oy');
        }

        setOrDelete(p, 'fs', next.fontSize !== d.fontSize ? next.fontSize : null);
        setOrDelete(p, 'ff', next.fontFamily !== d.fontFamily ? next.fontFamily : null);
        setOrDelete(p, 'tb', next.textBold === false ? '0' : null);
        setOrDelete(p, 'ti', next.textItalic ? '1' : null);
        setOrDelete(p, 'ts', next.textShadow === false ? '0' : null);
        setOrDelete(p, 'tc', next.textColor !== 'auto' ? next.textColor : null);
        setOrDelete(p, 'cb', next.cardBg !== 'auto' ? next.cardBg : null);
        setOrDelete(p, 'ac', next.accentColor !== 'auto' ? next.accentColor : null);
        setOrDelete(p, 'bc', next.borderColor !== 'auto' ? next.borderColor : null);
        setOrDelete(p, 'gc', next.glowColor !== 'auto' ? next.glowColor : null);
        setOrDelete(p, 'cb2', next.cardBg2 !== 'auto' ? next.cardBg2 : null);
        setOrDelete(p, 'grad', next.useGradient ? '1' : null);
        setOrDelete(p, 'gs', next.glowStrength !== d.glowStrength ? String(next.glowStrength) : null);
        setOrDelete(p, 'ow', next.outlineWidth !== d.outlineWidth ? String(next.outlineWidth) : null);
        setOrDelete(
            p,
            'ls',
            next.letterSpacing !== d.letterSpacing ? String(next.letterSpacing) : null
        );
        setOrDelete(p, 'ds', next.digitScale !== d.digitScale ? String(next.digitScale) : null);
        setOrDelete(p, 'fo', next.frameOpacity !== d.frameOpacity ? String(next.frameOpacity) : null);
        setOrDelete(p, 'fr', next.frameRadius !== d.frameRadius ? next.frameRadius : null);
        setOrDelete(p, 'fp', next.framePadding !== d.framePadding ? next.framePadding : null);
        setOrDelete(p, 'bw', next.borderWidth !== d.borderWidth ? String(next.borderWidth) : null);
        setOrDelete(p, 'rp', next.radiusPx !== d.radiusPx ? String(next.radiusPx) : null);
        setOrDelete(p, 'bst', next.borderStyle !== d.borderStyle ? next.borderStyle : null);
        setOrDelete(p, 'deco', next.showDecor ? null : '0');
        setOrDelete(p, 'lc', next.labelColor !== 'auto' ? next.labelColor : null);
        setOrDelete(p, 'lp', next.labelPosition !== d.labelPosition ? next.labelPosition : null);
        setOrDelete(p, 'lbs', next.labelSize !== d.labelSize ? next.labelSize : null);
        setOrDelete(p, 'bar', next.showAccentBar ? '1' : null);
        setOrDelete(p, 'label', next.showLabel ? '1' : null);
        setOrDelete(p, 'lt', next.labelText || null);
        setOrDelete(p, 'ext', next.showLastExtension ? null : '0');
        setOrDelete(p, 'pulse', next.pulseOnExtend ? null : '0');
        setOrDelete(p, 'dop', next.digitOpacity !== d.digitOpacity ? String(next.digitOpacity) : null);
        setOrDelete(p, 'lh', next.lineHeight !== d.lineHeight ? String(next.lineHeight) : null);
        setOrDelete(p, 'shc', next.shadowColor !== 'auto' ? next.shadowColor : null);
        setOrDelete(p, 'shb', next.shadowBlur !== d.shadowBlur ? String(next.shadowBlur) : null);
        setOrDelete(p, 'oc', next.outlineColor !== 'auto' ? next.outlineColor : null);
        setOrDelete(p, 'ga', next.gradientAngle !== d.gradientAngle ? String(next.gradientAngle) : null);
        setOrDelete(p, 'blurpx', next.blurPx !== d.blurPx ? String(next.blurPx) : null);
        setOrDelete(p, 'px', next.padX !== d.padX ? String(next.padX) : null);
        setOrDelete(p, 'py', next.padY !== d.padY ? String(next.padY) : null);
        setOrDelete(p, 'bsc', next.boxShadowColor !== 'auto' ? next.boxShadowColor : null);
        setOrDelete(p, 'bsx', next.boxShadowX !== d.boxShadowX ? String(next.boxShadowX) : null);
        setOrDelete(p, 'bsy', next.boxShadowY !== d.boxShadowY ? String(next.boxShadowY) : null);
        setOrDelete(p, 'bsb', next.boxShadowBlur !== d.boxShadowBlur ? String(next.boxShadowBlur) : null);
        setOrDelete(p, 'scn', next.scanlineStrength !== d.scanlineStrength ? String(next.scanlineStrength) : null);
        setOrDelete(p, 'la', next.labelAlign !== d.labelAlign ? next.labelAlign : null);
        setOrDelete(p, 'lop', next.labelOpacity !== d.labelOpacity ? String(next.labelOpacity) : null);
        setOrDelete(p, 'lb', next.labelBold ? null : '0');
        setOrDelete(p, 'li', next.labelItalic ? '1' : null);
        setOrDelete(p, 'lu', next.labelUppercase ? null : '0');
        setOrDelete(p, 'ltk', next.labelTracking !== d.labelTracking ? String(next.labelTracking) : null);
        setOrDelete(p, 'gap', next.stackGap !== d.stackGap ? String(next.stackGap) : null);
        setOrDelete(p, 'abc', next.accentBarColor !== 'auto' ? next.accentBarColor : null);
        setOrDelete(p, 'abh', next.accentBarHeight !== d.accentBarHeight ? String(next.accentBarHeight) : null);
        setOrDelete(p, 'abw', next.accentBarWidth !== d.accentBarWidth ? String(next.accentBarWidth) : null);
        setOrDelete(p, 'abr', next.accentBarRadius !== d.accentBarRadius ? String(next.accentBarRadius) : null);
        setOrDelete(p, 'abg', next.accentBarGap !== d.accentBarGap ? String(next.accentBarGap) : null);
        setOrDelete(p, 'bbg', next.badgeBg !== 'auto' ? next.badgeBg : null);
        setOrDelete(p, 'btx', next.badgeText !== 'auto' ? next.badgeText : null);
        setOrDelete(p, 'brd', next.badgeRadius !== d.badgeRadius ? String(next.badgeRadius) : null);
        setOrDelete(p, 'psc', next.pulseScale !== d.pulseScale ? String(next.pulseScale) : null);
        p.delete('img');
        p.delete('emo');
        p.delete('emos');
        p.delete('msz');

        return urlObj.toString();
    } catch {
        return rawUrl;
    }
}

export function timersTextDecorStyle(config: TimersOverlayUrlConfig): CSSProperties {
    const glow = config.glowStrength / 100;
    const softShadow = config.textShadow
        ? `0 2px ${Math.round(8 + glow * 10)}px rgba(0,0,0,${0.55 + glow * 0.25}), 0 0 2px rgba(0,0,0,0.9)`
        : 'none';
    return {
        fontWeight: config.textBold ? 800 : 400,
        fontStyle: config.textItalic ? 'italic' : 'normal',
        textShadow: softShadow
    };
}

export function timersUsesFrameBg(shape: TimersFrameShape): boolean {
    return shape !== 'none';
}

/** @deprecated usar timersUsesFrameBg */
export function timersLookUsesFrameBg(shape: TimersFrameShape | string): boolean {
    return timersUsesFrameBg(normalizeTimersFrameShape(shape));
}

export function resolveTimersAccent(
    config: TimersOverlayUrlConfig,
    primaryFallback = '#ffffff'
): string {
    const accent = normalizeTimersOverlayColor(config.accentColor);
    // Auto sigue el color de Apariencia / --primary, no el color de texto fijo.
    if (accent !== 'auto') return accent;
    return primaryFallback;
}
