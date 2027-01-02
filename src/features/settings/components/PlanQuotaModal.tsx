import { appPath, saveDocsReturnPath } from '@/core/config/paths';
import { useTranslation } from '@/core/i18n/I18nContext';
import { PLAN_QUOTAS, planQuotaByRole } from '@/features/settings/lib/planQuotas';
import { Modal } from '@/shared/ui/modals/ModalShell';

interface PlanQuotaModalProps {
    open: boolean;
    onClose: () => void;
    role?: string;
    roleLabel: string;
    rateLimit: number;
    heavyLimit?: number;
    cacheTtl: number;
    rouletteMax?: number;
    hasCustomRateLimit?: boolean;
    hasCustomCacheTtl?: boolean;
}

const cellBase =
    'px-3 py-2 whitespace-nowrap transition-colors first:rounded-l-md last:rounded-r-md';
const cellIdle = 'group-hover:bg-primary/15 dark:group-hover:bg-primary/20';
const cellActive = 'bg-primary/15 dark:bg-primary/20';

export function PlanQuotaModal({
    open,
    onClose,
    role,
    roleLabel,
    rateLimit,
    heavyLimit,
    cacheTtl,
    rouletteMax,
    hasCustomRateLimit,
    hasCustomCacheTtl
}: PlanQuotaModalProps) {
    const { t } = useTranslation();
    const pT = t.settings.panels;
    const catalog =
        planQuotaByRole(role) ??
        PLAN_QUOTAS.find((plan) => plan.label.toLowerCase() === roleLabel.trim().toLowerCase()) ??
        null;
    const heavy = typeof heavyLimit === 'number' ? heavyLimit : (catalog?.heavy ?? 5);
    const roulette = typeof rouletteMax === 'number' ? rouletteMax : (catalog?.roulette ?? 4);

    const rows = PLAN_QUOTAS.map((plan) => {
        const active = plan.id === catalog?.id;
        return {
            id: plan.id,
            label: active ? roleLabel : plan.label,
            commands: active ? rateLimit : plan.commands,
            heavy: active ? heavy : plan.heavy,
            cacheSec: active ? cacheTtl : plan.cacheSec,
            roulette: active ? roulette : plan.roulette,
            active,
            customCommands: active && Boolean(hasCustomRateLimit),
            customCache: active && Boolean(hasCustomCacheTtl)
        };
    });

    const perMin = (n: number) => `${n}${pT.quotaPerMin}`;
    const headers = [
        pT.quotaPlan,
        pT.quotaCommands,
        pT.quotaHeavy,
        pT.quotaDownloads,
        pT.quotaCache,
        pT.quotaRoulette
    ];

    return (
        <Modal
            open={open}
            onClose={onClose}
            title={pT.quotaTitle}
            subtitle={
                <>
                    {pT.quotaSubtitle}{' '}
                    <a
                        href={appPath('/docs/limits/')}
                        onClick={saveDocsReturnPath}
                        className="font-medium text-brand-text hover:underline"
                    >
                        {pT.quotaDocs}
                    </a>
                </>
            }
        >
            <div className="overflow-x-auto">
                <table className="w-full border-separate border-spacing-y-1 text-left text-[0.75rem]">
                    <thead>
                        <tr className="text-text-muted">
                            {headers.map((label) => (
                                <th key={label} className="px-3 py-1 font-medium whitespace-nowrap">
                                    {label}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((row) => {
                            const tone = `${cellBase} ${row.active ? cellActive : cellIdle}`;
                            return (
                                <tr key={row.id} className="group text-text-main">
                                    <td className={`${tone} font-semibold`}>{row.label}</td>
                                    <td className={`${tone} tabular-nums`}>
                                        {perMin(row.commands)}
                                        {row.customCommands ? ' *' : ''}
                                    </td>
                                    <td className={`${tone} tabular-nums`}>{perMin(row.heavy)}</td>
                                    <td className={`${tone} tabular-nums`}>{perMin(row.heavy)}</td>
                                    <td className={`${tone} tabular-nums`}>
                                        {row.cacheSec}
                                        {pT.quotaSeconds}
                                        {row.customCache ? ' *' : ''}
                                    </td>
                                    <td className={`${tone} tabular-nums`}>{row.roulette}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
            {hasCustomRateLimit || hasCustomCacheTtl ? (
                <p className="text-[0.75rem]">{pT.quotaCustom}</p>
            ) : null}
        </Modal>
    );
}
