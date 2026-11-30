import {
    HUD_POSITION_TO_OFFSET,
    resolveHudOffset,
    snapHudOffset,
    DEFAULT_LOGO_OFFSET,
    DEFAULT_BOX_ART_OFFSET
} from '../../../src/features/commands/lib/shoutoutOverlaySchema';
import { normalizeShoutoutOverlayState } from '../../../src/features/commands/lib/shoutoutOverlayNormalize';

describe('shoutout HUD offsets', () => {
    it('migra posición 3×3 a offset cuando falta logoOffset', () => {
        expect(resolveHudOffset(undefined, 'br', 'tl', DEFAULT_LOGO_OFFSET)).toEqual(
            HUD_POSITION_TO_OFFSET.br
        );
        expect(resolveHudOffset(undefined, 'mc', 'tl', DEFAULT_LOGO_OFFSET)).toEqual(
            HUD_POSITION_TO_OFFSET.mc
        );
    });

    it('prioriza offset explícito sobre posición legacy', () => {
        expect(
            resolveHudOffset({ x: 40, y: 60 }, 'tl', 'tl', DEFAULT_LOGO_OFFSET)
        ).toEqual({ x: 40, y: 60 });
    });

    it('snap magnético suave a 8/50/92; el hueco cerca del borde queda libre', () => {
        expect(snapHudOffset({ x: 9, y: 49 })).toEqual({ x: 8, y: 50 });
        expect(snapHudOffset({ x: 14, y: 14 })).toEqual({ x: 14, y: 14 });
        expect(snapHudOffset({ x: 30, y: 30 })).toEqual({ x: 30, y: 30 });
    });

    it('normalize migra positions a offsets', () => {
        const state = normalizeShoutoutOverlayState({
            enabled: true,
            logoPosition: 'tr',
            namePosition: 'bl',
            boxArtPosition: 'br'
        });
        expect(state.logoOffset).toEqual(HUD_POSITION_TO_OFFSET.tr);
        expect(state.nameOffset).toEqual(HUD_POSITION_TO_OFFSET.bl);
        expect(state.boxArtOffset).toEqual(DEFAULT_BOX_ART_OFFSET);
    });
});
