import { btnSecondary } from '@/core/utils/tw';
import type { useBitsRouletteView } from '@/features/alerts/views/bitsRoulette/useBitsRouletteView';

type BitsVm = ReturnType<typeof useBitsRouletteView>;

type BitsRouletteFooterActionsProps = {
    aT: BitsVm['aT'];
    testSpin: BitsVm['testSpin'];
    testing: BitsVm['testing'];
};

export function BitsRouletteFooterActions({
    aT,
    testSpin,
    testing
}: BitsRouletteFooterActionsProps) {
    return (
        <div className="mt-2 flex shrink-0 flex-wrap items-center gap-2 border-t border-border-subtle pt-2">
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
