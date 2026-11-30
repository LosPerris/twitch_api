import { SelectField } from '@/shared/ui/SelectField';
import { toolConfigInput } from '@/core/utils/tw';
import type { BitsMatchMode } from '@/features/alerts/lib/bitsRouletteUrl';
import type { useBitsRouletteView } from '@/features/alerts/views/bitsRoulette/useBitsRouletteView';

type BitsRouletteViewState = ReturnType<typeof useBitsRouletteView>;

type BitsRouletteConfigFormProps = Pick<
    BitsRouletteViewState,
    | 'aT'
    | 'threshold'
    | 'setThreshold'
    | 'matchMode'
    | 'setMatchMode'
    | 'cooldownSec'
    | 'setCooldownSec'
>;

export function BitsRouletteConfigForm({
    aT,
    threshold,
    setThreshold,
    matchMode,
    setMatchMode,
    cooldownSec,
    setCooldownSec
}: BitsRouletteConfigFormProps) {
    return (
        <section className="shrink-0 text-left">
            <div className="mb-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <h3 className="text-[0.7rem] font-bold uppercase tracking-wide text-text-main">
                    {aT.sectionRules}
                </h3>
                <p className="min-w-0 flex-1 truncate text-[0.65rem] text-text-muted">
                    {aT.sectionRulesHint}
                </p>
            </div>
            <div className="grid gap-2 sm:grid-cols-3 sm:gap-3">
                <label className="flex flex-col gap-1 text-left">
                    <span className="text-[0.65rem] font-bold uppercase tracking-wide text-text-muted">
                        {aT.threshold}
                    </span>
                    <input
                        type="number"
                        min={1}
                        max={100000}
                        value={threshold}
                        onChange={(e) => setThreshold(Number(e.target.value) || 1)}
                        className={toolConfigInput}
                        aria-label={aT.threshold}
                    />
                </label>
                <label
                    className="flex flex-col gap-1 text-left"
                    title={matchMode === 'exact' ? aT.matchExactHint : aT.matchMinHint}
                >
                    <span className="text-[0.65rem] font-bold uppercase tracking-wide text-text-muted">
                        {aT.matchMode}
                    </span>
                    <SelectField
                        value={matchMode}
                        onChange={(e) => setMatchMode(e.target.value as BitsMatchMode)}
                        aria-label={aT.matchMode}
                        className="!w-full !max-w-none min-w-0"
                        options={[
                            { value: 'exact', label: aT.matchExact },
                            { value: 'min', label: aT.matchMin }
                        ]}
                    />
                </label>
                <label className="flex flex-col gap-1 text-left" title={aT.cooldownHint}>
                    <span className="text-[0.65rem] font-bold uppercase tracking-wide text-text-muted">
                        {aT.cooldown}
                    </span>
                    <input
                        type="number"
                        min={5}
                        max={3600}
                        value={cooldownSec}
                        onChange={(e) => setCooldownSec(Number(e.target.value) || 45)}
                        className={toolConfigInput}
                        aria-label={aT.cooldown}
                    />
                </label>
            </div>
        </section>
    );
}
