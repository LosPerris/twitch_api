import { btnSecondary } from '@/core/utils/tw';
import { SegmentToggle } from '@/shared/ui/SegmentToggle';
import { SUBSCRIBE_SUB_KINDS, type SubscribeSubKind } from '@/features/alerts/lib/subscribeAlertUrl';
import type { useSubscribeAlertView } from '@/features/alerts/views/subscribeAlert/useSubscribeAlertView';

type SubscribeVm = ReturnType<typeof useSubscribeAlertView>;

type SubscribeAlertFooterActionsProps = {
    aT: SubscribeVm['aT'];
    testInObs: SubscribeVm['testInObs'];
    testing: SubscribeVm['testing'];
    enabled: SubscribeVm['enabled'];
    testSubKind: SubscribeVm['testSubKind'];
    setTestSubKind: SubscribeVm['setTestSubKind'];
};

export function SubscribeAlertFooterActions({
    aT,
    testInObs,
    testing,
    enabled,
    testSubKind,
    setTestSubKind
}: SubscribeAlertFooterActionsProps) {
    return (
        <div className="mt-2 flex shrink-0 flex-wrap items-center gap-2 border-t border-border-subtle pt-2">
            <SegmentToggle
                value={testSubKind}
                aria-label={aT.testSubKind}
                onChange={(id) => setTestSubKind(id as SubscribeSubKind)}
                options={SUBSCRIBE_SUB_KINDS.map((id) => ({
                    id,
                    label: aT.subKinds[id]
                }))}
            />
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
