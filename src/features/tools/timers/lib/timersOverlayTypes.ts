import type {
    BitsFontFamily,
    BitsFontSize,
    BitsLayoutAlign,
    BitsLayoutOffset
} from '@/features/alerts/lib/bitsRouletteTypes';
import { DEFAULT_BITS_LAYOUT_OFFSET } from '@/features/alerts/lib/bitsRouletteTypes';

/** Forma estructural del marco (eje independiente). */
export type TimersFrameShape = 'none' | 'card' | 'banner' | 'pill' | 'hud';

/** @deprecated moods / cards viejos — se migran a frameShape + flags. */
export type TimersLookStyle = TimersFrameShape | string;

export type TimersOverlayColor = 'auto' | `#${string}`;
export type TimersFrameRadius = 'none' | 'sm' | 'md' | 'lg' | 'full';
export type TimersFramePadding = 'sm' | 'md' | 'lg';
export type TimersLabelSize = 'sm' | 'md' | 'lg';
export type TimersBorderStyle = 'solid' | 'dashed' | 'dotted' | 'double';
export type TimersLabelPosition = 'above' | 'below';
export type TimersLabelAlign = 'left' | 'center' | 'right';

export const TIMERS_FRAME_SHAPES: TimersFrameShape[] = ['none', 'card', 'banner', 'pill', 'hud'];
export const TIMERS_FRAME_RADII: TimersFrameRadius[] = ['none', 'sm', 'md', 'lg', 'full'];
export const TIMERS_FRAME_PADDINGS: TimersFramePadding[] = ['sm', 'md', 'lg'];
export const TIMERS_LABEL_SIZES: TimersLabelSize[] = ['sm', 'md', 'lg'];
export const TIMERS_BORDER_STYLES: TimersBorderStyle[] = ['solid', 'dashed', 'dotted', 'double'];
export const TIMERS_LABEL_POSITIONS: TimersLabelPosition[] = ['above', 'below'];
export const TIMERS_LABEL_ALIGNS: TimersLabelAlign[] = ['left', 'center', 'right'];

/** Seeds opcionales (“Empezar desde…”), no identidad del overlay. */
export type TimersSeedId = 'clean' | 'broadcast' | 'neon' | 'crt' | 'paper';
export const TIMERS_SEED_IDS: TimersSeedId[] = ['clean', 'broadcast', 'neon', 'crt', 'paper'];

export interface TimersOverlayUrlConfig {
    frameShape: TimersFrameShape;
    glassBlur: boolean;
    hardShadow: boolean;
    scanlines: boolean;
    layoutAlign: BitsLayoutAlign;
    layoutOffset: BitsLayoutOffset;
    fontSize: BitsFontSize;
    fontFamily: BitsFontFamily;
    textBold: boolean;
    textItalic: boolean;
    textShadow: boolean;
    textColor: TimersOverlayColor;
    digitOpacity: number;
    lineHeight: number;
    shadowColor: TimersOverlayColor;
    shadowBlur: number;
    outlineColor: TimersOverlayColor;
    cardBg: TimersOverlayColor;
    accentColor: TimersOverlayColor;
    borderColor: TimersOverlayColor;
    glowColor: TimersOverlayColor;
    cardBg2: TimersOverlayColor;
    useGradient: boolean;
    gradientAngle: number;
    blurPx: number;
    boxShadowColor: TimersOverlayColor;
    boxShadowX: number;
    boxShadowY: number;
    boxShadowBlur: number;
    scanlineStrength: number;
    padX: number;
    padY: number;
    glowStrength: number;
    outlineWidth: number;
    letterSpacing: number;
    digitScale: number;
    frameOpacity: number;
    frameRadius: TimersFrameRadius;
    framePadding: TimersFramePadding;
    borderWidth: number;
    radiusPx: number;
    borderStyle: TimersBorderStyle;
    showDecor: boolean;
    labelColor: TimersOverlayColor;
    labelPosition: TimersLabelPosition;
    labelAlign: TimersLabelAlign;
    labelSize: TimersLabelSize;
    labelOpacity: number;
    labelBold: boolean;
    labelItalic: boolean;
    labelUppercase: boolean;
    labelTracking: number;
    stackGap: number;
    showAccentBar: boolean;
    accentBarColor: TimersOverlayColor;
    accentBarHeight: number;
    accentBarWidth: number;
    accentBarRadius: number;
    accentBarGap: number;
    badgeBg: TimersOverlayColor;
    badgeText: TimersOverlayColor;
    badgeRadius: number;
    pulseScale: number;
    showLabel: boolean;
    labelText: string;
    showLastExtension: boolean;
    pulseOnExtend: boolean;
}

export const TIMERS_OVERLAY_PREF = 'timers_overlay_url_config';
export const TIMERS_LABEL_MAX = 40;

export const DEFAULT_TIMERS_OVERLAY_URL: TimersOverlayUrlConfig = {
    frameShape: 'none',
    glassBlur: false,
    hardShadow: false,
    scanlines: false,
    layoutAlign: 'center',
    layoutOffset: { ...DEFAULT_BITS_LAYOUT_OFFSET },
    fontSize: 'lg',
    fontFamily: 'mono',
    textBold: true,
    textItalic: false,
    textShadow: true,
    textColor: 'auto',
    digitOpacity: 100,
    lineHeight: 100,
    shadowColor: 'auto',
    shadowBlur: 12,
    outlineColor: 'auto',
    cardBg: 'auto',
    accentColor: 'auto',
    borderColor: 'auto',
    glowColor: 'auto',
    cardBg2: 'auto',
    useGradient: false,
    gradientAngle: 135,
    blurPx: 0,
    boxShadowColor: 'auto',
    boxShadowX: 6,
    boxShadowY: 6,
    boxShadowBlur: 0,
    scanlineStrength: 55,
    padX: 24,
    padY: 14,
    glowStrength: 40,
    outlineWidth: 0,
    letterSpacing: 0,
    digitScale: 100,
    frameOpacity: 70,
    frameRadius: 'md',
    framePadding: 'md',
    borderWidth: 0,
    radiusPx: 16,
    borderStyle: 'solid',
    showDecor: true,
    labelColor: 'auto',
    labelPosition: 'above',
    labelAlign: 'center',
    labelSize: 'sm',
    labelOpacity: 85,
    labelBold: true,
    labelItalic: false,
    labelUppercase: true,
    labelTracking: 14,
    stackGap: 6,
    showAccentBar: false,
    accentBarColor: 'auto',
    accentBarHeight: 3,
    accentBarWidth: 42,
    accentBarRadius: 20,
    accentBarGap: 6,
    showLabel: false,
    labelText: '',
    showLastExtension: true,
    badgeBg: 'auto',
    badgeText: 'auto',
    badgeRadius: 24,
    pulseOnExtend: true,
    pulseScale: 106,
};
