import { useCallback, useRef, useState, type TransitionEvent } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { RouletteWheelDisplay } from '@/features/tools/roulette/RouletteWheelDisplay';
import type { RouletteUser } from '@/core/types/twitch';
import {
    OVERLAY_SCALE_VALUES,
    type OverlayScaleId
} from '@/features/overlay/lib/overlayAppearance';
import { btnSecondary } from '@/core/utils/tw';
import { useTranslation } from '@/core/i18n/I18nContext';
import { useRequiredSession } from '@/core/session/useSession';

const SAMPLE_CHATTERS: RouletteUser[] = [
    { user_login: 'luna', user_name: 'Luna' },
    { user_login: 'nexus', user_name: 'Nexus' },
    { user_login: 'kira', user_name: 'Kira' },
    { user_login: 'orbit', user_name: 'Orbit' },
    { user_login: 'pixel', user_name: 'Pixel' },
    { user_login: 'nova', user_name: 'Nova' }
];

type RouletteOverlayPreviewProps = {
    wheelColor: string;
    scale: OverlayScaleId;
};

export function RouletteOverlayPreview({ wheelColor, scale }: RouletteOverlayPreviewProps) {
    const { t } = useTranslation();
    const cT = t.tools.overlayConfig;
    const session = useRequiredSession();
    const [rotation, setRotation] = useState(0);
    const [transition, setTransition] = useState('none');
    const [spinning, setSpinning] = useState(false);
    const [winner, setWinner] = useState<RouletteUser | null>(null);
    const spinMetaRef = useRef<{ target: number; pick: RouletteUser } | null>(null);
    const scaleValue = OVERLAY_SCALE_VALUES[scale];

    const reset = useCallback(() => {
        setSpinning(false);
        setWinner(null);
        setTransition('none');
        spinMetaRef.current = null;
    }, []);

    const runTest = useCallback(() => {
        if (spinning) return;
        const pick =
            SAMPLE_CHATTERS[Math.floor(Math.random() * SAMPLE_CHATTERS.length)] ??
            SAMPLE_CHATTERS[0]!;
        const slice = 360 / SAMPLE_CHATTERS.length;
        const index = SAMPLE_CHATTERS.indexOf(pick);
        const landing = 360 - (index * slice + slice / 2);
        const target = rotation + 360 * 4 + landing;
        const duration = 4200;

        setWinner(null);
        setSpinning(true);
        spinMetaRef.current = { target, pick };
        setTransition('none');

        requestAnimationFrame(() => {
            setTransition(
                `transform ${duration}ms cubic-bezier(0.15, 0.85, 0.25, 1)`
            );
            setRotation(target);
        });
    }, [rotation, spinning]);

    const onTransitionEnd = (e: TransitionEvent<HTMLDivElement>) => {
        if (e.propertyName !== 'transform') return;
        const meta = spinMetaRef.current;
        if (!meta) return;
        spinMetaRef.current = null;
        setSpinning(false);
        setTransition('none');
        setWinner(meta.pick);
    };

    return (
        <div className="flex h-full min-h-0 flex-col gap-2">
            <div className="min-h-0 flex-1 overflow-auto rounded-xl border border-border-subtle bg-[#0a0a0f] [scrollbar-width:thin]">
                <div className="flex min-h-full items-center justify-center px-3 py-4 pb-24">
                    <div
                        className="flex w-full max-w-[240px] origin-center flex-col items-center"
                        style={{ zoom: scaleValue }}
                    >
                        <RouletteWheelDisplay
                            chatters={SAMPLE_CHATTERS}
                            wheelRotation={rotation}
                            wheelTransition={transition}
                            isSpinning={spinning}
                            winner={winner}
                            lastSpinCount={SAMPLE_CHATTERS.length}
                            wheelColor={wheelColor}
                            variant="overlay"
                            announceWinnerInChat
                            centerAvatarUrl={session.profile_image_url}
                            onWheelTransitionEnd={onTransitionEnd}
                            onDismissWinner={winner ? reset : undefined}
                        />
                    </div>
                </div>
            </div>

            <div className="shrink-0 space-y-2 border-t border-border-subtle bg-bg-secondary/80 pt-2">
                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        disabled={spinning}
                        onClick={runTest}
                        className={`${btnSecondary} inline-flex h-8 flex-1 items-center justify-center gap-1.5 !px-3 text-[0.75rem] disabled:opacity-50`}
                    >
                        <Play className="size-3.5 shrink-0" aria-hidden />
                        {spinning ? cT.previewTesting : cT.previewTest}
                    </button>
                    <button
                        type="button"
                        disabled={spinning || (!winner && rotation === 0)}
                        onClick={reset}
                        className={`${btnSecondary} inline-flex h-8 items-center justify-center gap-1.5 !px-3 text-[0.75rem] disabled:opacity-50`}
                        title={cT.previewReset}
                    >
                        <RotateCcw className="size-3.5" aria-hidden />
                    </button>
                </div>
                <p className="text-[0.6875rem] leading-snug text-text-muted">
                    {cT.previewHintRoulette}
                </p>
            </div>
        </div>
    );
}
