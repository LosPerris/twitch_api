import type { ReactNode } from 'react';
import { OverlayAppearanceRoot } from '@/features/overlay/components/OverlayAppearanceRoot';
import { OverlayConnectionBanners } from '@/features/overlay/components/OverlayConnectionBanners';
import type { BitsRoundPhase } from '@/features/overlay/apps/bitsRoulette/bitsRouletteOverlayHelpers';

type BitsRouletteOverlayFrameProps = {
    spinSeq: number | undefined;
    phase: BitsRoundPhase;
    popKey: string;
    connected: boolean;
    stale: boolean;
    unauthorized: boolean;
    retrying: boolean;
    onRetry: () => void;
    children: ReactNode;
};

export function BitsRouletteOverlayFrame({
    spinSeq,
    phase,
    popKey,
    connected,
    stale,
    unauthorized,
    retrying,
    onRetry,
    children
}: BitsRouletteOverlayFrameProps) {
    return (
        <OverlayAppearanceRoot>
            <div className="flex min-h-screen items-center justify-center overflow-hidden p-4">
                <div className="flex flex-col items-center gap-2">
                    <OverlayConnectionBanners
                        connected={connected}
                        stale={stale}
                        unauthorized={unauthorized}
                        retrying={retrying}
                        onRetry={onRetry}
                    />
                    <div
                        key={spinSeq || popKey}
                        className={`origin-center motion-reduce:animate-none ${
                            phase === 'leave'
                                ? 'motion-safe:animate-overlay-pop-out'
                                : 'motion-safe:animate-overlay-pop-in'
                        }`}
                    >
                        {children}
                    </div>
                </div>
            </div>
        </OverlayAppearanceRoot>
    );
}