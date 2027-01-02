import { CalendarDays, Clock, RotateCcw } from 'lucide-react';
import type { DashboardProfile } from '@/features/dashboard/lib/data/dashboardSummary';
import { SettingsGroup, SettingsRow, settingsActionClass } from '@/features/settings/components/SettingsGroup';
import {
    SettingsExportSection,
    type SettingsExportOptions
} from '@/features/settings/sections/SettingsExportSection';
import { useTranslation, getBcp47 } from '@/core/i18n/I18nContext';

interface SettingsDataPanelProps {
    profile: DashboardProfile | null;
    exportLoading: 'html' | 'csv' | null;
    onExport: (format: 'html' | 'csv', options?: SettingsExportOptions) => void | Promise<void>;
    onClearData: () => void;
}

function formatDateTimeSplit(isoDate?: string, timezone?: string, locale = 'es-ES') {
    if (!isoDate) return null;
    try {
        const dateObj = new Date(isoDate);
        const date = new Intl.DateTimeFormat(locale, {
            timeZone: timezone || 'UTC',
            dateStyle: 'medium'
        }).format(dateObj);

        const time = new Intl.DateTimeFormat(locale, {
            timeZone: timezone || 'UTC',
            timeStyle: 'short'
        }).format(dateObj);

        return { date, time };
    } catch {
        return null;
    }
}

const dataSlot = 'flex h-10 w-full items-center justify-between text-sm sm:w-[260px]';

function DateTimeBadge({
    isoDate,
    timezone,
    locale,
    fallback
}: {
    isoDate?: string;
    timezone?: string;
    locale: string;
    fallback: string;
}) {
    const split = formatDateTimeSplit(isoDate, timezone, locale);

    if (!split) {
        return (
            <div className={dataSlot}>
                <span className="text-text-muted">{fallback}</span>
            </div>
        );
    }

    return (
        <div className={dataSlot}>
            <span className="truncate text-text-main">{split.date}</span>
            <span className="shrink-0 tabular-nums text-text-muted">{split.time}</span>
        </div>
    );
}

export function SettingsDataPanel({
    profile,
    exportLoading,
    onExport,
    onClearData
}: SettingsDataPanelProps) {
    const { t, locale } = useTranslation();
    const gT = t.settings.groups;
    const pT = t.settings.panels;
    const bcp47 = getBcp47(locale);
    const unknown = t.home.activityInspector.unknownDate;

    return (
        <>
            <SettingsGroup title={gT.data.title} description={gT.data.desc} delay={40}>
                <SettingsRow
                    title={gT.data.firstLogin}
                    icon={CalendarDays}
                    description={gT.data.firstLoginDesc}
                    control={
                        <DateTimeBadge
                            isoDate={profile?.dbCreatedAt}
                            timezone={profile?.timezone}
                            locale={bcp47}
                            fallback={unknown}
                        />
                    }
                />

                <SettingsRow
                    title={gT.data.lastLogin}
                    icon={Clock}
                    description={gT.data.lastLoginDesc}
                    control={
                        <DateTimeBadge
                            isoDate={profile?.dbLastActive}
                            timezone={profile?.timezone}
                            locale={bcp47}
                            fallback={unknown}
                        />
                    }
                />
            </SettingsGroup>

            <SettingsGroup title={gT.manageData.title} description={gT.manageData.desc} delay={50}>
                <SettingsRow
                    icon={RotateCcw}
                    title={pT.resetStats}
                    description={pT.resetStatsDesc}
                    control={
                        <button
                            type="button"
                            onClick={onClearData}
                            className={settingsActionClass}
                        >
                            {pT.resetStatsAction}
                        </button>
                    }
                />
            </SettingsGroup>

            <SettingsGroup title={gT.export.title} description={gT.export.desc} delay={60}>
                <SettingsExportSection loading={exportLoading} onExport={onExport} />
            </SettingsGroup>
        </>
    );
}
