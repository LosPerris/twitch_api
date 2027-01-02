import { Copy, Crown, Hash, Check, ExternalLink } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { PlanQuotaModal } from '@/features/settings/components/PlanQuotaModal';
import { SettingsRow, settingsControlClass } from '@/features/settings/components/SettingsGroup';
import { useTranslation } from '@/core/i18n/I18nContext';
import { useRequiredSession } from '@/core/session/useSession';
import { TwitchIcon } from '@/shared/ui/icons/BrandIcons';

const accountIconButton =
    '-mr-1 inline-flex size-7 shrink-0 items-center justify-center rounded-md text-text-muted transition hover:bg-white/[0.04] hover:text-text-main';

interface SettingsAccountSectionProps {
    accountId?: string;
    role?: string;
    rateLimit: number;
    heavyLimit?: number;
    cacheTtl: number;
    rouletteMax?: number;
    roleLabel: string;
    hasCustomRateLimit?: boolean;
    hasCustomCacheTtl?: boolean;
    onCopyId: () => void;
}

export function SettingsAccountSection({
    accountId,
    role,
    rateLimit,
    heavyLimit,
    cacheTtl,
    rouletteMax,
    roleLabel,
    hasCustomRateLimit,
    hasCustomCacheTtl,
    onCopyId
}: SettingsAccountSectionProps) {
    const { t } = useTranslation();
    const pT = t.settings.panels;
    const session = useRequiredSession();
    const twitchLogin = session.login?.trim();
    const [isIdCopied, setIsIdCopied] = useState(false);
    const [quotaOpen, setQuotaOpen] = useState(false);
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        return () => {
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
        };
    }, []);

    const handleCopyId = () => {
        onCopyId();
        setIsIdCopied(true);
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => setIsIdCopied(false), 2000);
    };

    return (
        <>
            {twitchLogin ? (
                <SettingsRow
                    title={t.header.twitchProfile}
                    iconNode={<TwitchIcon className="h-[1.05rem] w-[1.05rem]" aria-hidden />}
                    description={pT.twitchProfileDesc}
                    control={
                        <a
                            href={`https://www.twitch.tv/${twitchLogin}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={settingsControlClass}
                        >
                            <span className="truncate">{pT.openTwitch}</span>
                            <ExternalLink className="h-3.5 w-3.5 shrink-0 text-text-muted" aria-hidden="true" />
                        </a>
                    }
                />
            ) : null}
            <SettingsRow
                title={pT.userId}
                icon={Hash}
                description={pT.userIdDesc}
                control={
                    <div className={settingsControlClass}>
                        <code className="min-w-0 truncate font-[Consolas,monospace] text-[0.8rem] font-normal">
                            {accountId ?? '---'}
                        </code>
                        <button
                            type="button"
                            onClick={handleCopyId}
                            disabled={!accountId}
                            title={pT.copyUserId}
                            aria-label={pT.copyUserId}
                            className={`${accountIconButton} disabled:pointer-events-none disabled:opacity-40`}
                        >
                            {isIdCopied ? (
                                <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" />
                            ) : (
                                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                        </button>
                    </div>
                }
            />

            <SettingsRow
                title={pT.planAndQuota}
                icon={Crown}
                description={pT.planAndQuotaDesc}
                control={
                    <button
                        type="button"
                        onClick={() => setQuotaOpen(true)}
                        title={pT.planTooltip}
                        aria-label={pT.quotaOpen}
                        className={settingsControlClass}
                    >
                        <span className="flex min-w-0 items-center gap-2">
                            <Crown className="h-3.5 w-3.5 shrink-0 text-brand-text" aria-hidden="true" />
                            <span className="truncate text-brand-text">{roleLabel}</span>
                        </span>
                        <span className="shrink-0 tabular-nums text-[0.75rem] font-normal text-text-muted">
                            {rateLimit}
                            {pT.quotaPerMin}
                            {hasCustomRateLimit ? ' *' : ''}
                            {typeof heavyLimit === 'number'
                                ? ` · ${heavyLimit} ${pT.quotaHeavy.toLocaleLowerCase()}`
                                : ''}
                        </span>
                    </button>
                }
            />
            <PlanQuotaModal
                open={quotaOpen}
                onClose={() => setQuotaOpen(false)}
                role={role}
                roleLabel={roleLabel}
                rateLimit={rateLimit}
                heavyLimit={heavyLimit}
                cacheTtl={cacheTtl}
                rouletteMax={rouletteMax}
                hasCustomRateLimit={hasCustomRateLimit}
                hasCustomCacheTtl={hasCustomCacheTtl}
            />
        </>
    );
}
