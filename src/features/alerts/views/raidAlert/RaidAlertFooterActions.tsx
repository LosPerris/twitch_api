import { btnSecondary } from '@/core/utils/tw';
import type { useRaidAlertView } from '@/features/alerts/views/raidAlert/useRaidAlertView';

type RaidVm = ReturnType<typeof useRaidAlertView>;

type RaidAlertFooterActionsProps = {
    aT: RaidVm['aT'];
    testInObs: RaidVm['testInObs'];
    testing: RaidVm['testing'];
    enabled: RaidVm['enabled'];
};

export function RaidAlertFooterActions({
    aT,
    testInObs,
    testing,
    enabled
}: RaidAlertFooterActionsProps) {
    return (
        <div className="mt-2 flex shrink-0 flex-wrap items-center gap-2 border-t border-border-subtle pt-2">
            <button
                type="button"
                onClick={() => void testInObs()}
                disabled={testing || !enabled}
                title={!enabled ? aT.testDisabled : undefined}
                className={btnSecondary}
            >
                {testing ? aT.testing : aT.testObs}
            </button>
        </div>
    );
}
