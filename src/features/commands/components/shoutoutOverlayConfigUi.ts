import type { MutableRefObject } from 'react';
import type { ShoutoutClipMode, ShoutoutOverlayState } from '@/features/overlay/lib/types';
import {
    SHOUTOUT_ANIMS,
    SHOUTOUT_ANIM_SPEEDS,
    SHOUTOUT_HUD_POSITIONS,
    type ShoutoutFallbackMode,
    type ShoutoutHudPosition
} from '@/features/commands/lib/shoutoutOverlayPrefs';
import type { useShoutoutOverlayConfig } from '@/features/commands/hooks/useShoutoutOverlayConfig';

export const btnAction =
    'inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-primary-btn px-4 text-[0.75rem] font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50';

export const CLIP_MODES: ShoutoutClipMode[] = ['most_viewed', 'latest', 'random'];
export const FALLBACKS: ShoutoutFallbackMode[] = ['avatar', 'none'];
export const HUD_POS: ShoutoutHudPosition[] = SHOUTOUT_HUD_POSITIONS;

export { SHOUTOUT_ANIMS, SHOUTOUT_ANIM_SPEEDS };

export const chipToggleOff =
    'border-border-subtle text-text-muted hover:bg-white/[0.02] hover:text-text-main';
export const chipBtn =
    'inline-flex h-9 items-center justify-center rounded-lg border px-2 text-[0.75rem] font-medium transition disabled:cursor-not-allowed disabled:opacity-50';

export const fieldLabel =
    'mb-1.5 block text-[0.6875rem] font-medium uppercase tracking-[0.04em] text-text-muted';

export type OverlayT = ReturnType<typeof useShoutoutOverlayConfig>['overlayT'];

export type SectionBase = {
    overlay: ShoutoutOverlayState;
    overlayT: OverlayT;
    controlsOff: boolean;
    patch: (partial: Partial<ShoutoutOverlayState>, immediate?: boolean) => void;
    overlayRef: MutableRefObject<ShoutoutOverlayState>;
    messageInputRef: MutableRefObject<HTMLInputElement | null>;
};