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
        <div className="mb-5 grid gap-3 sm:grid-cols-3">
            <label className="flex flex-col gap-1.5 text-left">
                <span className="text-[0.7rem] font-bold uppercase tracking-wide text-text-muted">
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
            <label className="flex flex-col gap-1.5 text-left">
                <span className="text-[0.7rem] font-bold uppercase tracking-wide text-text-muted">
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
            <label className="flex flex-col gap-1.5 text-left">
                <span className="text-[0.7rem] font-bold uppercase tracking-wide text-text-muted">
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
    );
}