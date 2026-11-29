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
import { SHOUTOUT_ANIMS, clampHudOpacity } from '@/features/commands/lib/shoutoutOverlaySchema';
import type { CSSProperties } from 'react';

/** Layout libre: ancla en el centro del chip. */
export function hudOffsetStyle(offset: ShoutoutHudOffset): CSSProperties {
    return {
        left: `${offset.x}%`,
        top: `${offset.y}%`,
        transform: 'translate(-50%, -50%)'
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

export function previewAvatarSizeClass(size: ShoutoutAvatarSize): string {
    switch (size) {
        case 'sm':
            return 'h-8 w-8';
        case 'lg':
            return 'h-14 w-14';
        case 'md':
        default:
            return 'h-11 w-11';
    }
}

/** Portada grande tipo overlays.guru (no el iconito junto al nombre). */
export function boxArtSizeClass(size: ShoutoutAvatarSize, compact = false): string {
    if (compact) {
        switch (size) {
            case 'sm':
                return 'h-14 w-10';
            case 'lg':
                return 'h-24 w-[4.3rem]';
            case 'md':
            default:
                return 'h-[4.5rem] w-[3.25rem]';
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
                name: 'text-[0.7rem]',
                game: 'text-[0.6rem]',
                message: 'text-[0.6rem]'
            };
        case 'lg':
            return {
                name: 'text-[0.9375rem]',
                game: 'text-[0.75rem]',
                message: 'text-[0.75rem]'
            };
        case 'md':
        default:
            return {
                name: 'text-[0.8125rem]',
                game: 'text-[0.7rem]',
                message: 'text-[0.7rem]'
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