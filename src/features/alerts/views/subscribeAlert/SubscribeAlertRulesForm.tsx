import { toolConfigInput } from '@/core/utils/tw';
import type { useSubscribeAlertView } from '@/features/alerts/views/subscribeAlert/useSubscribeAlertView';

type SubscribeVm = ReturnType<typeof useSubscribeAlertView>;

type SubscribeAlertRulesFormProps = Pick<SubscribeVm, 'aT' | 'cooldownSec' | 'setCooldownSec'>;

export function SubscribeAlertRulesForm({
    aT,
    cooldownSec,
    setCooldownSec
}: SubscribeAlertRulesFormProps) {
    return (
        <section className="mb-3 shrink-0 text-left">
            <div className="mb-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <h3 className="text-[0.7rem] font-bold uppercase tracking-wide text-text-main">
                    {aT.sectionRules}
                </h3>
                <p className="min-w-0 flex-1 truncate text-[0.65rem] text-text-muted">
                    {aT.sectionRulesHint}
                </p>
            </div>
            <label
                className="flex max-w-[12rem] flex-col gap-1 text-left"
                title={aT.cooldownHint}
            >
                <span className="text-[0.65rem] font-bold uppercase tracking-wide text-text-muted">
                    {aT.cooldown}
                </span>
                <input
                    type="number"
                    min={0}
                    max={3600}
                    value={cooldownSec}
                    onChange={(e) => setCooldownSec(Number(e.target.value) || 0)}
                    className={toolConfigInput}
                    aria-label={aT.cooldown}
                />
            </label>
        </section>
    );
}
