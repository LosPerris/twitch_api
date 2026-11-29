import type { ShoutoutOverlayState } from '@/features/overlay/lib/types';
import {
    SHOUTOUT_MESSAGE_TEMPLATE_IDS,
    SHOUTOUT_MESSAGE_TEMPLATES
} from '@/features/commands/lib/shoutoutOverlaySchema';

export const SHOUTOUT_VISUAL_PRESET_IDS = ['minimal', 'bold', 'soft'] as const;
export type ShoutoutVisualPresetId = (typeof SHOUTOUT_VISUAL_PRESET_IDS)[number];

/** Atajos de UI — no se persisten como id; parchean campos. */
export const SHOUTOUT_VISUAL_PRESETS: Record<
    ShoutoutVisualPresetId,
    Partial<ShoutoutOverlayState>
> = {
    minimal: {
        shadow: false,
        cornerRadius: 'sm',
        avatarSize: 'sm',
        avatarShape: 'circle',
        hudOpacity: 40,
        fontSize: 'sm',
        enterAnim: 'fade',
        exitAnim: 'fade',
        animSpeed: 'fast',
        showProgress: false,
        frameStyle: 'card',
        showBoxArt: false,
        boxArtPosition: 'br',
        boxArtOffset: { x: 88, y: 88 },
        boxArtSize: 'sm'
    },
    bold: {
        shadow: true,
        cornerRadius: 'md',
        avatarSize: 'lg',
        avatarShape: 'square',
        hudOpacity: 80,
        fontSize: 'lg',
        enterAnim: 'zoom',
        exitAnim: 'pop',
        animSpeed: 'normal',
        showProgress: true,
        frameStyle: 'card',
        showBoxArt: true,
        boxArtPosition: 'br',
        boxArtOffset: { x: 88, y: 88 },
        boxArtSize: 'lg'
    },
    soft: {
        shadow: true,
        cornerRadius: 'lg',
        avatarSize: 'md',
        avatarShape: 'rounded',
        hudOpacity: 50,
        fontSize: 'md',
        enterAnim: 'slide',
        exitAnim: 'fade',
        animSpeed: 'slow',
        showProgress: true,
        frameStyle: 'card',
        showBoxArt: true,
        boxArtPosition: 'br',
        boxArtOffset: { x: 88, y: 88 },
        boxArtSize: 'md'
    }
};

export function isShoutoutPresetMessage(message: string): boolean {
    return SHOUTOUT_MESSAGE_TEMPLATE_IDS.some((id) => message === SHOUTOUT_MESSAGE_TEMPLATES[id]);
}

export function matchesVisualPreset(
    state: ShoutoutOverlayState,
    id: ShoutoutVisualPresetId
): boolean {
    const preset = SHOUTOUT_VISUAL_PRESETS[id];
    return (Object.keys(preset) as (keyof typeof preset)[]).every((key) => {
        const left = state[key as keyof ShoutoutOverlayState];
        const right = preset[key];
        if (left && right && typeof left === 'object' && typeof right === 'object') {
            return JSON.stringify(left) === JSON.stringify(right);
        }
        return left === right;
    });
}
