import {
    DEFAULT_TIMERS_OVERLAY_URL,
    TIMERS_SEED_IDS,
    type TimersOverlayUrlConfig,
    type TimersSeedId
} from '@/features/tools/timers/lib/timersOverlayTypes';

/**
 * Seed opcional (“Empezar desde…”).
 * No es la identidad del overlay: shape + flags + knobs mandan después.
 */
export type TimersThemePresetPatch = Omit<
    Partial<TimersOverlayUrlConfig>,
    'layoutAlign' | 'layoutOffset'
>;

const SEEDS: Record<TimersSeedId, TimersThemePresetPatch> = {
    clean: {
        frameShape: 'none',
        textColor: '#fafafa',
        fontFamily: 'mono',
        fontSize: 'lg',
        textBold: true,
        textItalic: false,
        textShadow: true,
        shadowBlur: 10,
        glowStrength: 0,
        outlineWidth: 0,
        letterSpacing: 6,
        digitScale: 100,
        showLabel: false,
        showAccentBar: false,
        showDecor: false
    },
    broadcast: {
        frameShape: 'card',
        showDecor: false,
        cardBg: '#16181e',
        textColor: '#f5f5f4',
        accentColor: '#e7e5e4',
        borderColor: '#3f3f46',
        borderWidth: 1,
        borderStyle: 'solid',
        radiusPx: 12,
        padX: 22,
        padY: 12,
        frameOpacity: 92,
        fontFamily: 'sans',
        fontSize: 'lg',
        textBold: true,
        textShadow: false,
        glowStrength: 0,
        outlineWidth: 0,
        letterSpacing: 4,
        blurPx: 0,
        hardShadow: false,
        scanlines: false,
        useGradient: false,
        showLabel: false,
        showAccentBar: false
    },
    neon: {
        frameShape: 'card',
        showDecor: false,
        cardBg: '#0e1520',
        textColor: '#f8fafc',
        accentColor: '#7dd3fc',
        borderColor: '#38bdf8',
        glowColor: '#38bdf8',
        borderWidth: 1,
        radiusPx: 10,
        padX: 20,
        padY: 12,
        frameOpacity: 94,
        fontFamily: 'mono',
        glowStrength: 8,
        textShadow: false,
        outlineWidth: 0,
        letterSpacing: 8,
        blurPx: 0,
        hardShadow: false,
        scanlines: false,
        useGradient: false,
        showAccentBar: false,
        showLabel: false
    },
    crt: {
        frameShape: 'card',
        showDecor: false,
        cardBg: '#0c0f0d',
        textColor: '#f0fff4',
        accentColor: '#bbf7d0',
        borderColor: '#3f6212',
        glowColor: '#bbf7d0',
        borderWidth: 1,
        radiusPx: 8,
        padX: 18,
        padY: 12,
        frameOpacity: 96,
        fontFamily: 'mono',
        glowStrength: 0,
        textShadow: false,
        scanlines: true,
        scanlineStrength: 18,
        letterSpacing: 6,
        blurPx: 0,
        hardShadow: false,
        useGradient: false,
        showLabel: false,
        showAccentBar: false
    },
    paper: {
        frameShape: 'card',
        showDecor: false,
        cardBg: '#f3f0e8',
        textColor: '#1c1917',
        accentColor: '#1c1917',
        borderColor: '#1c1917',
        borderWidth: 1,
        borderStyle: 'solid',
        radiusPx: 2,
        padX: 20,
        padY: 12,
        frameOpacity: 100,
        fontFamily: 'display',
        fontSize: 'lg',
        textBold: true,
        textShadow: false,
        glowStrength: 0,
        outlineWidth: 0,
        letterSpacing: 8,
        blurPx: 0,
        hardShadow: false,
        scanlines: false,
        useGradient: false,
        showLabel: false,
        showAccentBar: false
    }
};

export const TIMERS_THEME_PRESET_IDS = TIMERS_SEED_IDS;

export function isTimersThemePresetId(raw: unknown): raw is TimersSeedId {
    return (TIMERS_SEED_IDS as readonly string[]).includes(String(raw ?? '').trim().toLowerCase());
}

export function getTimersThemePreset(id: TimersSeedId): TimersThemePresetPatch {
    const { layoutAlign, layoutOffset, ...visual } = DEFAULT_TIMERS_OVERLAY_URL;
    void layoutAlign;
    void layoutOffset;
    return { ...visual, ...SEEDS[id] };
}

export function applyTimersThemePreset(
    current: TimersOverlayUrlConfig,
    id: TimersSeedId
): TimersOverlayUrlConfig {
    const pack = getTimersThemePreset(id);
    return {
        ...current,
        ...pack,
        layoutAlign: current.layoutAlign,
        layoutOffset: { ...current.layoutOffset }
    };
}

export function timersThemePresetIds(): TimersSeedId[] {
    return [...TIMERS_SEED_IDS];
}

export function timersPlainPreset(): TimersThemePresetPatch {
    return getTimersThemePreset('clean');
}

/** Defaults del seed limpio (útil si se referencia lookStyle antiguo). */
export function getTimersDefaultSeed(): TimersThemePresetPatch {
    return {
        ...getTimersThemePreset('clean'),
        frameShape: DEFAULT_TIMERS_OVERLAY_URL.frameShape
    };
}
