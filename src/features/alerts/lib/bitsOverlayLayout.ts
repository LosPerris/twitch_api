import type { CSSProperties } from 'react';
import type {
    BitsFontFamily,
    BitsFontSize,
    BitsLayoutOffset
} from '@/features/alerts/lib/bitsRouletteTypes';

export function bitsLayoutOffsetStyle(offset: BitsLayoutOffset): CSSProperties {
    return {
        position: 'absolute',
        left: `${offset.x}%`,
        top: `${offset.y}%`,
        right: 'auto',
        bottom: 'auto',
        transform: 'translate3d(-50%, -50%, 0)'
    };
}

export function bitsFontSizeStyle(size: BitsFontSize, compact = false): CSSProperties {
    switch (size) {
        case 'sm':
            return { fontSize: compact ? '0.85rem' : '1.35rem' };
        case 'lg':
            return { fontSize: compact ? '1.55rem' : '2.75rem' };
        case 'md':
        default:
            return { fontSize: compact ? '1.1rem' : '1.9rem' };
    }
}

export function bitsFontFamilyStyle(family: BitsFontFamily): CSSProperties {
    switch (family) {
        case 'display':
            return {
                fontFamily: 'Georgia, "Times New Roman", "Palatino Linotype", serif',
                fontWeight: 700,
                letterSpacing: '0.02em'
            };
        case 'mono':
            return {
                fontFamily: 'ui-monospace, "Cascadia Code", "Segoe UI Mono", Consolas, monospace',
                fontWeight: 600,
                letterSpacing: '-0.02em'
            };
        case 'rounded':
            return {
                fontFamily: '"Trebuchet MS", "Segoe UI", "Arial Rounded MT Bold", sans-serif',
                fontWeight: 800,
                letterSpacing: '0.03em'
            };
        case 'sans':
        default:
            return {
                fontFamily: 'ui-sans-serif, system-ui, "Segoe UI", sans-serif',
                fontWeight: 700,
                letterSpacing: '0'
            };
    }
}
