import { timersFrameStyle } from '@/features/tools/timers/lib/timersOverlayStyles';
import {
    appendTimersOverlayParams,
    migrateTimersLookToFrame,
    normalizeTimersFrameShape,
    normalizeTimersOverlayConfig,
    normalizeTimersOverlayColor,
    parseTimersOverlayUrlConfig,
    resolveTimersAccent,
    timersOffsetsForAlign
} from '@/features/tools/timers/lib/timersOverlayUrl';
import {
    applyTimersThemePreset,
    getTimersThemePreset
} from '@/features/tools/timers/lib/timersOverlayPresets';
import { DEFAULT_TIMERS_OVERLAY_URL } from '@/features/tools/timers/lib/timersOverlayTypes';

describe('timersOverlayUrl', () => {
    it('normaliza frameShape y migra moods/cards legacy', () => {
        expect(normalizeTimersFrameShape('card')).toBe('card');
        expect(normalizeTimersFrameShape('hud')).toBe('hud');
        expect(normalizeTimersFrameShape('banner')).toBe('banner');
        expect(migrateTimersLookToFrame('cinema')).toEqual({
            frameShape: 'banner',
            glassBlur: false,
            hardShadow: false,
            scanlines: false
        });
        expect(migrateTimersLookToFrame('crt')).toEqual({
            frameShape: 'card',
            glassBlur: false,
            hardShadow: false,
            scanlines: true
        });
        expect(migrateTimersLookToFrame('glass')).toEqual({
            frameShape: 'card',
            glassBlur: true,
            hardShadow: false,
            scanlines: false
        });
        expect(migrateTimersLookToFrame('ember')).toEqual({
            frameShape: 'card',
            glassBlur: false,
            hardShadow: true,
            scanlines: false
        });
        expect(migrateTimersLookToFrame('starwars').frameShape).toBe('banner');
        expect(migrateTimersLookToFrame('cyber').frameShape).toBe('hud');
        expect(migrateTimersLookToFrame('solid').hardShadow).toBe(true);
        expect(normalizeTimersOverlayColor('#abc')).toBe('#abc');
        expect(normalizeTimersOverlayColor('zzz')).toBe('auto');
    });

    it('migra lookStyle/cardStyle legacy en prefs', () => {
        const fromLook = normalizeTimersOverlayConfig({
            lookStyle: 'crt'
        } as never);
        expect(fromLook.frameShape).toBe('card');
        expect(fromLook.scanlines).toBe(true);

        const fromCard = normalizeTimersOverlayConfig({
            cardStyle: 'solid'
        } as never);
        expect(fromCard.frameShape).toBe('card');
        expect(fromCard.hardShadow).toBe(true);
    });

    it('parse omite defaults y append round-trip con shape/flags', () => {
        const defaults = parseTimersOverlayUrlConfig('');
        expect(defaults.frameShape).toBe(DEFAULT_TIMERS_OVERLAY_URL.frameShape);
        expect(defaults.glassBlur).toBe(false);
        expect(defaults.showLastExtension).toBe(true);

        const rich = normalizeTimersOverlayConfig({
            frameShape: 'hud',
            glassBlur: true,
            hardShadow: false,
            scanlines: true,
            fontSize: 'sm',
            fontFamily: 'display',
            textBold: false,
            textItalic: true,
            textShadow: false,
            textColor: '#ff00aa',
            cardBg: '#112233',
            accentColor: '#00ffcc',
            borderColor: '#ffffff',
            glowStrength: 80,
            outlineWidth: 4,
            letterSpacing: 12,
            digitScale: 120,
            frameOpacity: 55,
            frameRadius: 'lg',
            radiusPx: 28,
            borderStyle: 'dashed',
            showDecor: false,
            labelColor: '#abcdef',
            labelPosition: 'below',
            glowColor: '#112233',
            useGradient: true,
            cardBg2: '#445566',
            framePadding: 'sm',
            borderWidth: 3,
            labelSize: 'lg',
            showAccentBar: true,
            showLabel: true,
            labelText: 'Live',
            showLastExtension: false,
            pulseOnExtend: false,
            ...timersOffsetsForAlign('tl')
        });

        const url = appendTimersOverlayParams('https://example.com/overlay/timers/?token=x', rich);
        const u = new URL(url);
        expect(u.searchParams.get('shape')).toBe('hud');
        expect(u.searchParams.get('blur')).toBe('1');
        expect(u.searchParams.get('scan')).toBe('1');
        expect(u.searchParams.get('hard')).toBeNull();
        expect(u.searchParams.get('style')).toBeNull();
        expect(u.searchParams.get('card')).toBeNull();
        expect(u.searchParams.get('gs')).toBe('80');
        expect(u.searchParams.get('rp')).toBe('28');
        expect(u.searchParams.get('bst')).toBe('dashed');
        expect(u.searchParams.get('deco')).toBe('0');
        expect(u.searchParams.get('lc')).toBe('#abcdef');
        expect(u.searchParams.get('lp')).toBe('below');
        expect(u.searchParams.get('gc')).toBe('#112233');
        expect(u.searchParams.get('grad')).toBe('1');
        expect(u.searchParams.get('cb2')).toBe('#445566');

        const parsed = parseTimersOverlayUrlConfig(u.search);
        expect(parsed.radiusPx).toBe(28);
        expect(parsed.borderStyle).toBe('dashed');
        expect(parsed.showDecor).toBe(false);
        expect(parsed.labelPosition).toBe('below');
        expect(parsed.useGradient).toBe(true);
        expect(parsed.frameShape).toBe('hud');
        expect(parsed.glassBlur).toBe(true);
        expect(parsed.scanlines).toBe(true);
        expect(parsed.fontSize).toBe('sm');
        expect(parsed.textColor).toBe('#ff00aa');
        expect(parsed.layoutAlign).toBe('tl');
    });

    it('lee param legacy style=/card= y mapea a shape+flags', () => {
        expect(parseTimersOverlayUrlConfig('?style=crt').frameShape).toBe('card');
        expect(parseTimersOverlayUrlConfig('?style=crt').scanlines).toBe(true);
        expect(parseTimersOverlayUrlConfig('?card=solid').hardShadow).toBe(true);
        expect(parseTimersOverlayUrlConfig('?style=neon').frameShape).toBe('hud');
    });

    it('append no mete params por defecto', () => {
        const url = appendTimersOverlayParams(
            'https://example.com/overlay/timers/',
            DEFAULT_TIMERS_OVERLAY_URL
        );
        const u = new URL(url);
        expect(u.searchParams.get('shape')).toBeNull();
        expect(u.searchParams.get('blur')).toBeNull();
        expect(u.searchParams.get('style')).toBeNull();
        expect(u.searchParams.get('fs')).toBeNull();
    });

    it('sin marco no pinta caja aunque haya borde', () => {
        const cfg = normalizeTimersOverlayConfig({
            frameShape: 'none',
            borderWidth: 4,
            cardBg: '#112233',
            blurPx: 12,
            scanlines: true
        });
        expect(cfg.frameShape).toBe('none');
        expect(timersFrameStyle(cfg)).toBeUndefined();
    });

    it('glassBlur true con blurPx 0 aplica blur por defecto (no apaga el cristal)', () => {
        const cfg = normalizeTimersOverlayConfig({
            frameShape: 'card',
            glassBlur: true,
            blurPx: 0
        });
        expect(cfg.glassBlur).toBe(true);
        expect(cfg.blurPx).toBe(18);
    });

    it('accent auto usa primaryFallback, no el textColor fijo', () => {
        const cfg = normalizeTimersOverlayConfig({
            textColor: '#fafafa',
            accentColor: 'auto'
        });
        expect(resolveTimersAccent(cfg, '#f59e0b')).toBe('#f59e0b');
    });

    it('seeds aplican pack y preservan posición', () => {
        const neon = getTimersThemePreset('neon');
        expect(neon.frameShape).toBe('card');
        expect(neon.glowStrength).toBe(8);

        const base = {
            ...DEFAULT_TIMERS_OVERLAY_URL,
            ...timersOffsetsForAlign('br')
        };
        const next = applyTimersThemePreset(base, 'crt');
        expect(next.frameShape).toBe('card');
        expect(next.scanlines).toBe(true);
        expect(next.layoutAlign).toBe('br');
        expect(next.layoutOffset).toEqual(base.layoutOffset);
    });
});
