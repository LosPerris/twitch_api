import type { SectionBase } from '@/features/commands/components/shoutoutOverlayConfigUi';

export type ShoutoutStyleBlockProps = Pick<
    SectionBase,
    'overlay' | 'overlayT' | 'controlsOff' | 'patch'
>;

export type ShoutoutStyleMessageProps = ShoutoutStyleBlockProps &
    Pick<SectionBase, 'overlayRef' | 'messageInputRef'>;