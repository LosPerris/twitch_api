import { useState } from 'react';
import { useRequiredSession } from '@/core/session/useSession';
import { useToast } from '@/shared/ui/toast/ToastProvider';
import { toolConfigInput } from '@/core/utils/tw';
import {
    applyRaidAlertPreset,
    deleteRaidAlertPreset,
    readRaidAlertPresets,
    saveRaidAlertPreset,
    type RaidAlertPreset
} from '@/features/alerts/lib/raidAlertPresets';
import { RAID_PRESETS_MAX, type RaidAlertUrlConfig } from '@/features/alerts/lib/raidAlertTypes';
import { readRaidAlertPrefs } from '@/features/alerts/lib/raidAlertPrefs';
import type { useRaidAlertView } from '@/features/alerts/views/raidAlert/useRaidAlertView';

type RaidVm = ReturnType<typeof useRaidAlertView>;

type RaidAlertPresetsProps = {
    aT: RaidVm['aT'];
    onApplied: (cfg: RaidAlertUrlConfig) => void;
};

export function RaidAlertPresets({ aT, onApplied }: RaidAlertPresetsProps) {
    const session = useRequiredSession();
    const { showToast } = useToast();
    const [presets, setPresets] = useState<RaidAlertPreset[]>(() =>
        readRaidAlertPresets(session.userId)
    );
    const [name, setName] = useState('');

    const save = () => {
        if (presets.length >= RAID_PRESETS_MAX) {
            showToast(aT.presetFull, 'warning');
            return;
        }
        const next = saveRaidAlertPreset(
            session.userId,
            name || `Preset ${presets.length + 1}`,
            readRaidAlertPrefs(session.userId)
        );
        setPresets(next);
        setName('');
        showToast(aT.presetSaved, 'success');
    };

    const apply = (id: string) => {
        const cfg = applyRaidAlertPreset(session.userId, id);
        if (!cfg) return;
        setPresets(readRaidAlertPresets(session.userId));
        onApplied(cfg);
        showToast(aT.presetApplied, 'success');
    };

    const remove = (id: string) => {
        setPresets(deleteRaidAlertPreset(session.userId, id));
    };

    return (
        <section className="mb-3 shrink-0 text-left">
            <div className="mb-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <h3 className="text-[0.7rem] font-bold uppercase tracking-wide text-text-main">
                    {aT.presetsTitle}
                </h3>
                <p className="min-w-0 flex-1 truncate text-[0.65rem] text-text-muted">
                    {aT.presetsHint}
                </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
                <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={aT.presetNamePlaceholder}
                    maxLength={32}
                    className={`${toolConfigInput} min-w-[8rem] flex-1`}
                    aria-label={aT.presetNamePlaceholder}
                />
                <button
                    type="button"
                    onClick={save}
                    className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-brand-text hover:bg-primary/10"
                >
                    {aT.presetSave}
                </button>
            </div>
            {presets.length > 0 ? (
                <ul className="mt-2 space-y-1">
                    {presets.map((p) => (
                        <li
                            key={p.id}
                            className="flex items-center gap-2 rounded-lg border border-border-subtle bg-bg-secondary px-2 py-1.5"
                        >
                            <span className="min-w-0 flex-1 truncate text-[0.75rem] text-text-main">
                                {p.name}
                            </span>
                            <button
                                type="button"
                                onClick={() => apply(p.id)}
                                className="text-[0.7rem] font-semibold text-brand-text hover:underline"
                            >
                                {aT.presetApply}
                            </button>
                            <button
                                type="button"
                                onClick={() => remove(p.id)}
                                className="text-[0.7rem] text-text-muted hover:text-text-main"
                            >
                                {aT.presetDelete}
                            </button>
                        </li>
                    ))}
                </ul>
            ) : null}
        </section>
    );
}
