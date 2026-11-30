import { hoverSubtleControl, textInput } from '@/core/utils/tw';

export const CLIPS_GRID =
    'grid grid-cols-4 gap-5 max-[900px]:grid-cols-3 max-[600px]:grid-cols-2 max-[400px]:grid-cols-1';

export const CLIP_CARD =
    'group/card relative overflow-hidden rounded-xl border border-border-strong bg-bg-secondary transition-all duration-200 hover:border-border-subtle hover:bg-text-main/[0.03]';

export const CLIP_OVERLAY_BTN =
    'flex h-7 w-7 items-center justify-center rounded-md bg-black/40 text-white/70 backdrop-blur-[2px] transition hover:bg-primary/20 hover:text-white';

export const CLIP_TOOLBAR_BTN = (active = false) =>
    `flex h-8 w-8 items-center justify-center rounded-md border transition ${
        active
            ? 'border-primary/40 bg-primary/15 text-primary'
            : `border-border-strong bg-text-main/5 text-text-muted ${hoverSubtleControl} hover:text-text-main`
    }`;

export const CLIPS_SEARCH = `${textInput} pl-9`;