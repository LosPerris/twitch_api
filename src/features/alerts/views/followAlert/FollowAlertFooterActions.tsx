import { btnSecondary } from '@/core/utils/tw';
import type { useFollowAlertView } from '@/features/alerts/views/followAlert/useFollowAlertView';

type FollowVm = ReturnType<typeof useFollowAlertView>;

type FollowAlertFooterActionsProps = {
    aT: FollowVm['aT'];
    testInObs: FollowVm['testInObs'];
    testing: FollowVm['testing'];
    enabled: FollowVm['enabled'];
};

export function FollowAlertFooterActions({
    aT,
    testInObs,
    testing,
    enabled
}: FollowAlertFooterActionsProps) {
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
