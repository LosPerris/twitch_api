import { BarChart3, FileBarChart, HelpCircle, Terminal } from 'lucide-react';
import { btnSecondary, fadeIn, panelCard, sidebarNavItem } from '@/core/utils/tw';
import { PanelLoadError } from '@/shared/ui/PanelLoadError';
import { ReportsSkeleton, ReportsArticleSkeleton } from '@/shared/ui/skeletons/ReportsSkeleton';
import { SplitFormatDownload } from '@/shared/ui/SplitFormatDownload';
import { navigateDashboard } from '@/features/dashboard/lib/tabs/dashboardPanelEvents';
import { useDashboardPanel } from '@/features/dashboard/providers/DashboardPanelProvider';
import { ReportsHowItWorksSheet } from './ReportsHowItWorksSheet';
import {
    buildMonthlyReportCsv,
    buildMonthlyReportHtml,
    downloadTextFile
} from './reportDownload';
import { formatMonthAbbrev, formatMonthName } from './reportMonthFormat';
import { useReportsView } from './useReportsView';

/**
 * Archivo de meses cerrados (carta/informe), no panel de métricas en vivo.
 */
export function ReportsView({ active }: { active: boolean }) {
    const {
        session,
        t,
        bcp47,
        rT,
        list,
        selected,
        detail,
        loading,
        detailLoading,
        error,
        loadList,
        selectMonth,
        downloadFormat,
        setDownloadFormat,
        howItWorksOpen,
        setHowItWorksOpen
    } = useReportsView(active);
    const { profile } = useDashboardPanel();

    const onDownload = () => {
        if (!detail) return;
        const login = session.login ?? 'user';
        if (downloadFormat === 'csv') {
            downloadTextFile(
                buildMonthlyReportCsv(
                    {
                        ...detail.summary,
                        rateLimit: detail.summary.rateLimit ?? profile?.rateLimit,
                        heavyLimit: detail.summary.heavyLimit ?? profile?.heavyLimit
                    },
                    {
                        login,
                        exportedAt: new Date().toISOString()
                    }
                ),
                `Reporte_${detail.yearMonth}_${login}.csv`,
                'text/csv;charset=utf-8'
            );
            return;
        }
        downloadTextFile(
            buildMonthlyReportHtml(detail.summary, {
                login,
                locale: bcp47,
                exportedAt: new Date().toISOString(),
                heavyLimit: detail.summary.heavyLimit ?? profile?.heavyLimit
            }),
            `Reporte_${detail.yearMonth}_${login}.html`,
            'text/html;charset=utf-8'
        );
    };

    if (!active) return null;

    if (error && list.length === 0 && !loading) {
        return (
            <>
                <PanelLoadError message={error} onRetry={() => void loadList()} />
                <ReportsHowItWorksSheet open={howItWorksOpen} onClose={() => setHowItWorksOpen(false)} />
            </>
        );
    }

    if (loading) return <ReportsSkeleton />;

    if (list.length === 0) {
        return (
            <>
                <div className={`${fadeIn} ${panelCard} px-6 py-12 text-center`}>
                    <FileBarChart className="mx-auto mb-3 size-8 text-brand-text" aria-hidden />
                    <p className="text-[1rem] font-semibold text-text-main">{rT.emptyTitle}</p>
                    <p className="mx-auto mt-2 max-w-md text-[0.8125rem] leading-relaxed text-text-muted">
                        {rT.emptyBody}
                    </p>
                    <div className="mt-5 flex flex-wrap justify-center gap-2">
                        <button
                            type="button"
                            onClick={() => setHowItWorksOpen(true)}
                            className={`${btnSecondary} inline-flex items-center gap-1.5`}
                        >
                            <HelpCircle className="size-3.5" aria-hidden />
                            {rT.howItWorks}
                        </button>
                        <button
                            type="button"
                            onClick={() => navigateDashboard('analytics')}
                            className={`${btnSecondary} inline-flex items-center gap-1.5`}
                        >
                            <BarChart3 className="size-3.5" aria-hidden />
                            {rT.emptyCtaAnalytics}
                        </button>
                        <button
                            type="button"
                            onClick={() => navigateDashboard('followage')}
                            className={`${btnSecondary} inline-flex items-center gap-1.5`}
                        >
                            <Terminal className="size-3.5" aria-hidden />
                            {rT.emptyCtaCommands}
                        </button>
                    </div>
                </div>
                <ReportsHowItWorksSheet open={howItWorksOpen} onClose={() => setHowItWorksOpen(false)} />
            </>
        );
    }

    const summary = detail?.summary;
    const busy = detailLoading || !summary;
    const monthName = summary ? formatMonthName(summary.yearMonth, bcp47) : '';
    const topCommand = summary?.commands?.[0];
    const topViewer = summary?.topViewers?.[0];
    const days = summary?.daily ?? [];
    const bestDay = days.reduce<(typeof days)[number] | null>(
        (best, day) => (day.requests > (best?.requests ?? 0) ? day : best),
        null
    );
    const abbrevCount = new Map<string, number>();
    for (const item of list) {
        const label = formatMonthAbbrev(item.yearMonth, bcp47);
        abbrevCount.set(label, (abbrevCount.get(label) ?? 0) + 1);
    }

    return (
        <>
        <div className={`${fadeIn} ${panelCard} overflow-hidden`}>
            <div className="grid lg:grid-cols-[14.5rem_minmax(0,1fr)]">
            <nav
                className="border-b border-border-subtle px-2 py-2 lg:border-r lg:border-b-0"
                aria-label={rT.months}
            >
                <p className="px-2.5 pt-2 pb-1.5 text-[0.875rem] font-semibold tracking-tight text-text-main">
                    {rT.browseByMonth}
                </p>
                <div className="flex flex-col">
                    {list.map((item) => {
                        const pressed = item.yearMonth === selected;
                        const abbrev = formatMonthAbbrev(item.yearMonth, bcp47);
                        const label =
                            (abbrevCount.get(abbrev) ?? 0) > 1
                                ? `${abbrev} ${item.yearMonth.slice(0, 4)}`
                                : abbrev;
                        return (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => selectMonth(item.yearMonth)}
                                aria-current={pressed ? 'page' : undefined}
                                className={`${sidebarNavItem(pressed)} !mx-0 !w-full !justify-between gap-2 !px-2.5 !py-2 !text-[0.875rem]`}
                            >
                                <span className="min-w-0 truncate">{label}</span>
                                <span className="shrink-0 tabular-nums text-text-muted">
                                    {item.totalRequests > 0 ? item.totalRequests.toLocaleString() : '–'}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </nav>

            <article className="min-w-0">
                {busy ? (
                    <div aria-busy="true">
                        <ReportsArticleSkeleton />
                    </div>
                ) : (
                    <>
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle px-6 py-4">
                            <h3 className="text-[1.0625rem] font-semibold tracking-tight text-text-main">
                                {rT.chatTitle.replace('{month}', monthName)}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setHowItWorksOpen(true)}
                                className={`${btnSecondary} shrink-0 !px-3 !py-1.5 text-[0.8125rem]`}
                            >
                                <HelpCircle className="size-3.5 shrink-0" aria-hidden />
                                {rT.howItWorks}
                            </button>
                        </div>
                        <div className="px-6 py-5">
                            <p className="text-[0.9375rem] leading-relaxed text-text-main">
                                <span className="font-semibold text-brand-text">
                                    {summary.totalRequests === 1
                                        ? rT.leadCommandsOne
                                        : rT.leadCommands.replace('{count}', String(summary.totalRequests))}
                                </span>
                                {summary.previous ? (
                                    <>
                                        {', '}
                                        <span className="font-semibold text-brand-text">
                                            {summary.previous.requestsDelta > 0
                                                ? rT.leadMore.replace(
                                                      '{delta}',
                                                      String(summary.previous.requestsDelta)
                                                  )
                                                : summary.previous.requestsDelta < 0
                                                  ? rT.leadLess.replace(
                                                        '{delta}',
                                                        String(Math.abs(summary.previous.requestsDelta))
                                                    )
                                                  : rT.leadSame}
                                        </span>{' '}
                                        {rT.leadThan.replace(
                                            '{month}',
                                            formatMonthName(summary.previous.yearMonth, bcp47)
                                        )}
                                        .
                                    </>
                                ) : (
                                    '.'
                                )}
                            </p>
                            <ol className="mt-5">
                                {topCommand ? (
                                    <FactRow
                                        label={rT.rowFavorite}
                                        value={`${topCommand.name}, ${
                                            topCommand.requests === 1
                                                ? rT.timesOne
                                                : rT.times.replace('{count}', String(topCommand.requests))
                                        }${favoriteShare(topCommand.requests, summary.totalRequests, rT.ofTen)}`}
                                    />
                                ) : null}
                                {topViewer ? (
                                    <FactRow
                                        label={rT.rowWho}
                                        value={`${topViewer.user_name}, ${
                                            topViewer.total === 1
                                                ? rT.timesOne
                                                : rT.times.replace('{count}', String(topViewer.total))
                                        }`}
                                    />
                                ) : null}
                                {bestDay && bestDay.requests > 0 ? (
                                    <FactRow
                                        label={rT.rowBestDay}
                                        value={(bestDay.requests === 1 ? rT.bestDayLineOne : rT.bestDayLine)
                                            .replace('{date}', formatDayLabel(bestDay.date, bcp47))
                                            .replace('{count}', String(bestDay.requests))}
                                    />
                                ) : null}
                            </ol>
                            <div className="mt-6 border-t border-border-subtle pt-5">
                                <SplitFormatDownload
                                    format={downloadFormat}
                                    onFormatChange={setDownloadFormat}
                                    onDownload={onDownload}
                                    downloadLabel={rT.downloadAction}
                                    formatMenuLabel={t.settings.panels.exportFormatLabel}
                                    htmlLabel={t.settings.panels.exportFormatHtml}
                                    csvLabel={t.settings.panels.exportFormatCsv}
                                />
                            </div>
                        </div>
                    </>
                )}
            </article>
            </div>
        </div>
        <ReportsHowItWorksSheet open={howItWorksOpen} onClose={() => setHowItWorksOpen(false)} />
        </>
    );
}

function favoriteShare(requests: number, total: number, template: string): string {
    if (total <= 0) return '';
    const n = Math.round((requests / total) * 10);
    if (n <= 0) return '';
    return ` (${template.replace('{n}', String(n))})`;
}

function formatDayLabel(isoDate: string, locale: string): string {
    const [y, m, d] = isoDate.split('-').map(Number);
    if (!y || !m || !d) return isoDate;
    return new Intl.DateTimeFormat(locale, {
        day: 'numeric',
        month: 'long',
        timeZone: 'UTC'
    }).format(new Date(Date.UTC(y, m - 1, d)));
}

function FactRow({ label, value }: { label: string; value: string }) {
    return (
        <li className="flex items-baseline justify-between gap-4 border-b border-border-subtle py-3 text-[0.9375rem] last:border-0">
            <span className="text-text-muted">{label}</span>
            <span className="min-w-0 truncate text-right text-text-main">{value}</span>
        </li>
    );
}