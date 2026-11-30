import { btnSecondary } from '@/core/utils/tw';
import type { useBitsRouletteView } from '@/features/alerts/views/bitsRoulette/useBitsRouletteView';

type BitsRouletteViewState = ReturnType<typeof useBitsRouletteView>;

type BitsRouletteFooterActionsProps = Pick<
    BitsRouletteViewState,
    'aT' | 'saveLocalConfig' | 'testSpin' | 'testing'
>;

export function BitsRouletteFooterActions({
    aT,
    saveLocalConfig,
    testSpin,
    testing
}: BitsRouletteFooterActionsProps) {
    return (
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border-subtle pt-4">
            <button
                type="button"
                onClick={saveLocalConfig}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover"
            >
                {aT.save}
            </button>
            <button
                type="button"
                onClick={() => void testSpin()}
                disabled={testing}
                className={btnSecondary}
            >
                {testing ? aT.testing : aT.testSpin}
            </button>
        </div>
    );
}