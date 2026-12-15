import type { CSSProperties } from 'react';
import type { BitsFontSize } from '@/features/alerts/lib/bitsRouletteTypes';
import {
    bitsFontFamilyStyle,
    bitsLayoutOffsetStyle
} from '@/features/alerts/lib/bitsOverlayLayout';
import type {
    TimersLabelSize,
    TimersOverlayUrlConfig
} from '@/features/tools/timers/lib/timersOverlayTypes';
import {
    normalizeTimersOverlayColor,
    resolveTimersAccent,
    timersTextDecorStyle
} from '@/features/tools/timers/lib/timersOverlayUrl';

export function timersClockFontSizeStyle(size: BitsFontSize, preview = false): CSSProperties {
    if (preview) {
        switch (size) {
            case 'sm':
                return { fontSize: '1.75rem' };
            case 'lg':
                return { fontSize: '3.25rem' };
            case 'md':
            default:
                return { fontSize: '2.4rem' };
        }
    }
    switch (size) {
        case 'sm':
            return { fontSize: '3.5rem' };
        case 'lg':
            return { fontSize: '6.5rem' };
        case 'md':
        default:
            return { fontSize: '5rem' };
    }
}

function resolveClockColor(config: TimersOverlayUrlConfig, primaryFallback?: string): string {
    const textColor = normalizeTimersOverlayColor(config.textColor);
    return textColor === 'auto' ? primaryFallback || '#ffffff' : textColor;
}

function labelSizeCss(size: TimersLabelSize, preview = false): CSSProperties {
    if (preview) {
        switch (size) {
            case 'md':
                return { fontSize: '0.7rem' };
            case 'lg':
                return { fontSize: '0.8rem' };
            case 'sm':
            default:
                return { fontSize: '0.6rem' };
        }
    }
    switch (size) {
        case 'md':
            return { fontSize: '0.85rem' };
        case 'lg':
            return { fontSize: '1rem' };
        case 'sm':
        default:
            return { fontSize: '0.75rem' };
    }
}

function hexToRgba(hex: string, alpha: number): string {
    const h = hex.replace('#', '');
    const full =
        h.length === 3
            ? h
                  .split('')
                  .map((c) => c + c)
                  .join('')
            : h;
    if (full.length !== 6) return `rgba(0,0,0,${alpha})`;
    const r = parseInt(full.slice(0, 2), 16);
    const g = parseInt(full.slice(2, 4), 16);
    const b = parseInt(full.slice(4, 6), 16);
    return `rgba(${r},${g},${b},${alpha})`;
}

/** Digits: glow + outline + shadow siempre según knobs. */
export function timersClockStyle(
    config: TimersOverlayUrlConfig,
    opts?: { preview?: boolean; primaryFallback?: string }
): CSSProperties {
    const color = resolveClockColor(config, opts?.primaryFallback);
    const accent = resolveTimersAccent(config, color);
    const glowHex = normalizeTimersOverlayColor(config.glowColor);
    const glowPaint = glowHex === 'auto' ? accent : glowHex;
    const outlineHex = normalizeTimersOverlayColor(config.outlineColor);
    const outlinePaint = outlineHex === 'auto' ? glowPaint : outlineHex;
    const shadowHex = normalizeTimersOverlayColor(config.shadowColor);
    const shadowPaint = shadowHex === 'auto' ? 'rgba(0,0,0,0.75)' : shadowHex;
    const glow = config.glowStrength / 100;
    const tracking = `${config.letterSpacing / 100}em`;
    const outline = Math.max(0, config.outlineWidth);
    const decor = timersTextDecorStyle(config);

    const shadows: string[] = [];
    if (glow > 0) {
        const a = Math.round(3 + glow * 8);
        const b = Math.round(10 + glow * 18);
        shadows.push(`0 0 ${a}px ${glowPaint}`, `0 0 ${b}px ${glowPaint}`);
    }
    if (config.textShadow) {
        shadows.push(`0 2px ${config.shadowBlur}px ${shadowPaint}`);
    }

    return {
        ...bitsFontFamilyStyle(config.fontFamily),
        ...timersClockFontSizeStyle(config.fontSize, opts?.preview),
        fontWeight: decor.fontWeight,
        fontStyle: decor.fontStyle,
        color,
        opacity: config.digitOpacity / 100,
        lineHeight: config.lineHeight / 100,
        letterSpacing: tracking,
        transform: config.digitScale !== 100 ? `scale(${config.digitScale / 100})` : undefined,
        transformOrigin: 'center center',
        WebkitTextStroke: outline > 0 ? `${outline}px ${outlinePaint}` : undefined,
        paintOrder: outline > 0 ? 'stroke fill' : undefined,
        textShadow: shadows.length ? shadows.join(', ') : 'none'
    };
}

export function timersFrameClassName(config: TimersOverlayUrlConfig): string {
    const base = 'relative flex flex-col items-center';
    const parts = [base];
    switch (config.frameShape) {
        case 'banner':
            parts.push('timers-frame-banner w-max max-w-[min(92vw,28rem)]');
            break;
        case 'card':
            parts.push('timers-frame-card');
            break;
        case 'pill':
            parts.push('timers-frame-pill');
            break;
        case 'hud':
            parts.push('timers-frame-hud');
            break;
        default:
            break;
    }
    if (config.frameShape !== 'none' && config.scanlines) parts.push('timers-fx-scanlines');
    if (config.frameShape !== 'none' && config.blurPx > 0) parts.push('timers-fx-glass');
    if (!config.showDecor) parts.push('timers-no-decor');
    return parts.filter(Boolean).join(' ');
}

/** @deprecated */
export function timersCardClassName(config: TimersOverlayUrlConfig): string {
    return timersFrameClassName(config);
}

export function timersFrameStyle(
    config: TimersOverlayUrlConfig,
    primaryFallback = '#ffffff'
): CSSProperties | undefined {
    if (config.frameShape === 'none') return undefined;

    const bg = normalizeTimersOverlayColor(config.cardBg);
    const border = normalizeTimersOverlayColor(config.borderColor);
    const accent = resolveTimersAccent(config, primaryFallback);
    const opacity = config.frameOpacity / 100;
    const pad = `${config.padY}px ${config.padX}px`;
    const bw = config.borderWidth;
    const userBorder =
        border !== 'auto' ? hexToRgba(border, Math.min(1, opacity + 0.2)) : null;

    const fillDefault =
        bg !== 'auto'
            ? hexToRgba(bg, config.blurPx > 0 ? opacity * 0.55 : opacity)
            : config.blurPx > 0
              ? `rgba(15,23,42,${opacity * 0.45})`
              : `rgba(12,12,18,${opacity})`;

    const shadows: string[] = [];
    if (config.hardShadow) {
        const shade = normalizeTimersOverlayColor(config.boxShadowColor);
        const paint = shade === 'auto' ? hexToRgba(accent, 0.85) : shade;
        shadows.push(
            `${config.boxShadowX}px ${config.boxShadowY}px ${config.boxShadowBlur}px ${paint}`
        );
    }
    if (config.blurPx > 0) {
        shadows.push(
            'inset 0 1px 0 rgba(255,255,255,0.4)',
            'inset 0 -1px 0 rgba(255,255,255,0.06)',
            '0 12px 36px rgba(0,0,0,0.22)'
        );
    }
    if (config.glowStrength > 0) {
        const glowHex = normalizeTimersOverlayColor(config.glowColor);
        const glowPaint = glowHex === 'auto' ? accent : glowHex;
        shadows.push(
            `0 0 ${Math.round(6 + config.glowStrength / 4)}px ${hexToRgba(glowPaint, 0.35)}`
        );
    }
    const boxShadow = shadows.length ? shadows.join(', ') : undefined;

    const bg2 = normalizeTimersOverlayColor(config.cardBg2);
    const gradient =
        config.useGradient && bg !== 'auto' && bg2 !== 'auto'
            ? `linear-gradient(${config.gradientAngle}deg, ${hexToRgba(bg, opacity)}, ${hexToRgba(bg2, opacity)})`
            : undefined;

    const base: CSSProperties = {
        backgroundColor: gradient ? 'transparent' : fillDefault,
        backgroundImage: gradient,
        padding: pad,
        borderStyle: config.borderStyle,
        borderWidth: Math.max(0, bw),
        borderColor: userBorder || hexToRgba(accent, 0.45),
        boxShadow,
        color: accent,
        gap: `${config.stackGap}px`,
        alignItems:
            config.labelAlign === 'left' ? 'flex-start' : config.labelAlign === 'right' ? 'flex-end' : 'center',
        ['--scan' as string]: String(config.scanlineStrength / 100)
    };

    if (config.blurPx > 0) {
        base.backdropFilter = `blur(${config.blurPx}px) saturate(1.45)`;
        base.WebkitBackdropFilter = `blur(${config.blurPx}px) saturate(1.45)`;
    }

    return {
        ...base,
        borderRadius: `${config.radiusPx}px`,
        minWidth: config.frameShape === 'banner' ? '18rem' : undefined,
        width: config.frameShape === 'banner' ? 'max-content' : undefined
    };
}

/** @deprecated */
export function timersCardStyle(
    config: TimersOverlayUrlConfig,
    primaryFallback = '#ffffff'
): CSSProperties | undefined {
    return timersFrameStyle(config, primaryFallback);
}

export function timersLabelStyle(
    config: TimersOverlayUrlConfig,
    opts?: { preview?: boolean; primaryFallback?: string }
): CSSProperties {
    const accent = resolveTimersAccent(config, opts?.primaryFallback || '#ffffff');
    const label = normalizeTimersOverlayColor(config.labelColor);
    return {
        ...labelSizeCss(config.labelSize, opts?.preview),
        fontWeight: config.labelBold ? 700 : 400,
        fontStyle: config.labelItalic ? 'italic' : 'normal',
        textTransform: config.labelUppercase ? 'uppercase' : 'none',
        letterSpacing: `${config.labelTracking / 100}em`,
        color: label === 'auto' ? accent : label,
        opacity: config.labelOpacity / 100,
        textAlign: config.labelAlign
    };
}

export function timersAccentBarStyle(
    config: TimersOverlayUrlConfig,
    primaryFallback = '#ffffff'
): CSSProperties {
    const own = normalizeTimersOverlayColor(config.accentBarColor);
    const accent = own === 'auto' ? resolveTimersAccent(config, primaryFallback) : own;
    return {
        width: `${config.accentBarWidth}%`,
        height: config.accentBarHeight,
        borderRadius: config.accentBarRadius,
        backgroundColor: accent,
        marginTop: config.accentBarGap
    };
}

export function timersStackStyle(config: TimersOverlayUrlConfig): CSSProperties {
    return {
        gap: `${config.stackGap}px`,
        alignItems:
            config.labelAlign === 'left'
                ? 'flex-start'
                : config.labelAlign === 'right'
                  ? 'flex-end'
                  : 'center'
    };
}

export function timersBadgeStyle(
    config: TimersOverlayUrlConfig,
    primaryFallback = '#ffffff'
): CSSProperties {
    const bg = normalizeTimersOverlayColor(config.badgeBg);
    const text = normalizeTimersOverlayColor(config.badgeText);
    const accent = resolveTimersAccent(config, primaryFallback);
    return {
        backgroundColor:
            bg === 'auto' ? `color-mix(in srgb, ${accent} 22%, transparent)` : bg,
        color: text === 'auto' ? accent : text,
        borderRadius: config.badgeRadius,
        padding: '0.12rem 0.55rem',
        fontWeight: 600,
        fontSize: '0.8rem'
    };
}

export function timersPositionStyle(config: TimersOverlayUrlConfig): CSSProperties {
    return bitsLayoutOffsetStyle(config.layoutOffset);
}

/** CSS extra: banner arrows, HUD corners, scanlines. */
export const TIMERS_LOOK_EXTRA_CSS = `
.timers-frame-banner::before,
.timers-frame-banner::after {
  content: '';
  position: absolute;
  top: 50%;
  width: 0;
  height: 0;
  transform: translateY(-50%);
  border-style: solid;
  pointer-events: none;
}
.timers-frame-banner::before {
  left: 0.35rem;
  border-width: 0.45rem 0.55rem 0.45rem 0;
  border-color: transparent currentColor transparent transparent;
  opacity: 0.9;
}
.timers-frame-banner::after {
  right: 0.35rem;
  border-width: 0.45rem 0 0.45rem 0.55rem;
  border-color: transparent transparent transparent currentColor;
  opacity: 0.9;
}
.timers-frame-hud::before,
.timers-frame-hud::after {
  content: '';
  position: absolute;
  width: 10px;
  height: 10px;
  border-color: currentColor;
  border-style: solid;
  pointer-events: none;
  opacity: 0.9;
}
.timers-frame-hud::before {
  top: 4px;
  left: 4px;
  border-width: 2px 0 0 2px;
}
.timers-frame-hud::after {
  bottom: 4px;
  right: 4px;
  border-width: 0 2px 2px 0;
}
.timers-fx-scanlines::after {
  content: '';
  pointer-events: none;
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: repeating-linear-gradient(
    0deg,
    transparent,
    transparent 2px,
    rgba(0,0,0,0.12) 2px,
    rgba(0,0,0,0.12) 3px
  );
  opacity: var(--scan, 0.55);
}
.timers-fx-glass {
  isolation: isolate;
}
.timers-no-decor::before,
.timers-no-decor::after {
  display: none !important;
}
`;
