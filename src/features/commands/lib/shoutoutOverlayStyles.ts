import type {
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
} from '@/features/overlay/lib/types';
import {
    SHOUTOUT_ANIMS,
    clampHudOpacity,
    clampOverlayColor
} from '@/features/commands/lib/shoutoutOverlaySchema';
import type { CSSProperties } from 'react';

/** Layout libre: ancla en el centro del chip. */
export function hudOffsetStyle(offset: ShoutoutHudOffset): CSSProperties {
    return {
        position: 'absolute',
        left: `${offset.x}%`,
        top: `${offset.y}%`,
        right: 'auto',
        bottom: 'auto',
        transform: 'translate3d(-50%, -50%, 0)'
    };
}

export function hudPositionClass(pos: ShoutoutHudPosition): string {
    switch (pos) {
        case 'tc':
            return 'left-1/2 top-3.5 -translate-x-1/2 items-center text-center';
        case 'tr':
            return 'right-3.5 top-3.5 items-end text-right';
        case 'ml':
            return 'left-3.5 top-1/2 -translate-y-1/2 items-start text-left';
        case 'mc':
            return 'left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 items-center text-center';
        case 'mr':
            return 'right-3.5 top-1/2 -translate-y-1/2 items-end text-right';
        case 'bl':
            return 'bottom-3.5 left-3.5 items-start text-left';
        case 'bc':
            return 'left-1/2 bottom-3.5 -translate-x-1/2 items-center text-center';
        case 'br':
            return 'bottom-3.5 right-3.5 items-end text-right';
        case 'tl':
        default:
            return 'left-3.5 top-3.5 items-start text-left';
    }
}

export function hudRowDir(pos: ShoutoutHudPosition): 'flex-row' | 'flex-row-reverse' {
    return pos === 'tr' || pos === 'mr' || pos === 'br' ? 'flex-row-reverse' : 'flex-row';
}

export function frameAlignClass(align: ShoutoutFrameAlign): string {
    switch (align) {
        case 'tl':
            return 'items-start justify-start';
        case 'tr':
            return 'items-start justify-end';
        case 'bl':
            return 'items-end justify-start';
        case 'br':
            return 'items-end justify-end';
        case 'center':
        default:
            return 'items-center justify-center';
    }
}

export function cornerRadiusClass(radius: ShoutoutCornerRadius, frameStyle: ShoutoutFrameStyle): string {
    if (frameStyle === 'bleed') return 'rounded-none';
    switch (radius) {
        case 'none':
            return 'rounded-none';
        case 'sm':
            return 'rounded-lg';
        case 'lg':
            return 'rounded-3xl';
        case 'md':
        default:
            return 'rounded-2xl';
    }
}

export function avatarShapeClass(shape: ShoutoutAvatarShape): string {
    switch (shape) {
        case 'rounded':
            return 'rounded-xl';
        case 'square':
            return 'rounded-md';
        case 'circle':
        default:
            return 'rounded-full';
    }
}

export function avatarSizeClass(size: ShoutoutAvatarSize, context: 'hud' | 'fallback' = 'hud'): string {
    if (context === 'fallback') {
        switch (size) {
            case 'sm':
                return 'h-24 w-24';
            case 'lg':
                return 'h-48 w-48';
            case 'md':
            default:
                return 'h-40 w-40';
        }
    }
    switch (size) {
        case 'sm':
            return 'h-10 w-10';
        case 'lg':
            return 'h-16 w-16';
        case 'md':
        default:
            return 'h-14 w-14';
    }
}

/**
 * Tamaños del HUD en la vista previa del panel.
 * Usan `cqw` respecto al frame (`container-type: size`) para
 * guardar las mismas proporciones que OBS al achicar/agrandar el preview.
 * Referencia ≈ 900px de ancho de overlay.
 */
export function previewAvatarSizeClass(size: ShoutoutAvatarSize): string {
    switch (size) {
        case 'sm':
            return 'h-[4.5cqw] w-[4.5cqw]';
        case 'lg':
            return 'h-[7cqw] w-[7cqw]';
        case 'md':
        default:
            return 'h-[6cqw] w-[6cqw]';
    }
}

/** Portada grande tipo overlays.guru (no el iconito junto al nombre). */
export function boxArtSizeClass(size: ShoutoutAvatarSize, compact = false): string {
    if (compact) {
        switch (size) {
            case 'sm':
                return 'h-[9cqw] w-[6.2cqw]';
            case 'lg':
                return 'h-[16cqw] w-[11.5cqw]';
            case 'md':
            default:
                return 'h-[12.5cqw] w-[9cqw]';
        }
    }
    switch (size) {
        case 'sm':
            return 'h-20 w-14';
        case 'lg':
            return 'h-36 w-[6.5rem]';
        case 'md':
        default:
            return 'h-28 w-20';
    }
}

export function fontSizeClasses(size: ShoutoutFontSize): {
    name: string;
    game: string;
    message: string;
} {
    switch (size) {
        case 'sm':
            return {
                name: 'text-base',
                game: 'text-xs',
                message: 'text-xs'
            };
        case 'lg':
            return {
                name: 'text-xl',
                game: 'text-base',
                message: 'text-base'
            };
        case 'md':
        default:
            return {
                name: 'text-lg',
                game: 'text-sm',
                message: 'text-sm'
            };
    }
}

export function previewFontSizeClasses(size: ShoutoutFontSize): {
    name: string;
    game: string;
    message: string;
} {
    switch (size) {
        case 'sm':
            return {
                name: 'text-[1.75cqw]',
                game: 'text-[1.35cqw]',
                message: 'text-[1.35cqw]'
            };
        case 'lg':
            return {
                name: 'text-[2.2cqw]',
                game: 'text-[1.75cqw]',
                message: 'text-[1.75cqw]'
            };
        case 'md':
        default:
            return {
                name: 'text-[2cqw]',
                game: 'text-[1.55cqw]',
                message: 'text-[1.55cqw]'
            };
    }
}

export function animDurationMs(speed: ShoutoutAnimSpeed, phase: 'enter' | 'exit'): number {
    const base = phase === 'enter' ? 420 : 400;
    switch (speed) {
        case 'slow':
            return Math.round(base * 1.45);
        case 'fast':
            return Math.round(base * 0.65);
        case 'normal':
        default:
            return base;
    }
}

export function animClassName(
    mode: ShoutoutAnimMode,
    phase: 'enter' | 'exit',
    prefix = 'so'
): string {
    const p = phase === 'exit' ? 'exit' : 'enter';
    const m = SHOUTOUT_ANIMS.includes(mode) ? mode : 'fade';
    return `${prefix}-${p}-${m}`;
}

export function hudChipBg(opacity: number): string {
    const o = clampHudOpacity(opacity) / 100;
    return `rgba(0,0,0,${o})`;
}

/** #rrggbb + alpha 0–1 → rgba(). */
export function hexWithAlpha(hex: string, alpha01: number): string {
    const h = hex.trim().toLowerCase();
    const m = /^#([0-9a-f]{6})$/.exec(h);
    if (!m) return hex;
    const n = Number.parseInt(m[1], 16);
    const r = (n >> 16) & 255;
    const g = (n >> 8) & 255;
    const b = n & 255;
    const a = Math.min(1, Math.max(0, alpha01));
    return `rgba(${r},${g},${b},${Math.round(a * 1000) / 1000})`;
}

export function resolveOverlayHex(raw: unknown, fallbackHex: string): string {
    const c = clampOverlayColor(raw);
    return c === 'auto' ? fallbackHex : c;
}

export function resolveChipBackground(chipColor: unknown, opacity: number): string {
    const o = clampHudOpacity(opacity) / 100;
    const c = clampOverlayColor(chipColor);
    if (c === 'auto') return hudChipBg(opacity);
    return hexWithAlpha(c, o);
}

export function resolveMessageBackground(
    messageBgColor: unknown,
    accentHex: string
): string {
    const c = clampOverlayColor(messageBgColor);
    if (c === 'auto') return hexWithAlpha(accentHex, 0.8);
    return hexWithAlpha(c, 0.8);
}