import { BarChart3, FileBarChart, HelpCircle, Terminal } from 'lucide-react';
import {
    btnSecondary,
    fadeIn,
    hoverSubtleChip,
    panelCard,
    themeActiveChip,
    themeIdleChip
} from '@/core/utils/tw';
import { PanelLoadError } from '@/shared/ui/PanelLoadError';
import { ReportsSkeleton, ReportsArticleSkeleton } from '@/shared/ui/skeletons/ReportsSkeleton';
import { SplitFormatDownload } from '@/shared/ui/SplitFormatDownload';
import { navigateDashboard } from '@/features/dashboard/lib/tabs/dashboardPanelEvents';
import { ReportsHowItWorksSheet } from './ReportsHowItWorksSheet';
import {
    buildMonthlyReportCsv,
    buildMonthlyReportHtml,
    downloadTextFile
} from './reportDownload';
import { formatMonthLabel, formatMonthShort } from './reportMonthFormat';
import { ReportDetailList } from './ReportDetailList';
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
        isLatest,
        monthLabel,
        downloadFormat,
        setDownloadFormat,
        howItWorksOpen,
        setHowItWorksOpen
    } = useReportsView(active);

    const onDownload = () => {
        if (!detail) return;
        const login = session.login ?? 'user';
        if (downloadFormat === 'csv') {
            downloadTextFile(
                buildMonthlyReportCsv(detail.summary, {
                    login,
                    exportedAt: new Date().toISOString()
                }),
                `Reporte_${detail.yearMonth}_${login}.csv`,
                'text/csv;charset=utf-8'
            );
            return;
        }
        downloadTextFile(
            buildMonthlyReportHtml(detail.summary, {
                login,
                title: monthLabel,
                note: `${rT.intro} ${rT.note}`,
                exportedAt: new Date().toISOString()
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
    const topCommand = summary?.commands[0];
    const topViewer = summary?.topViewers[0];

    const storyText = summary
        ? summary.totalRequests <= 5
            ? summary.totalRequests === 1
                ? rT.lowActivityOne
                : rT.lowActivity.replace('{count}', String(summary.totalRequests))
            : rT.story
                  .replace('{uses}', String(summary.totalRequests))
                  .replace('{rate}', String(summary.successRate))
                  .replace('{command}', topCommand?.name ?? rT.storyNoCommand)
                  .replace('{viewer}', topViewer?.user_name ?? rT.storyNoViewer)
        : '';

    const vsPreviousText = (() => {
        if (!summary?.previous) return null;
        const prevLabel = formatMonthLabel(summary.previous.yearMonth, bcp47);
        const delta = summary.previous.requestsDelta;
        if (delta > 0) {
            return rT.vsPreviousUp
                .replace('{month}', prevLabel)
                .replace('{delta}', String(delta));
        }
        if (delta < 0) {
            return rT.vsPreviousDown
                .replace('{month}', prevLabel)
                .replace('{delta}', String(Math.abs(delta)));
        }
        return rT.vsPrevious.replace('{month}', prevLabel).replace('{delta}', '0');
    })();

    return (
        <>
        <div className={`${fadeIn} grid gap-4 lg:grid-cols-[12rem_minmax(0,1fr)]`}>
            <aside className={`${panelCard} lg:sticky lg:top-4 lg:self-start`}>
                <p className="border-b border-border-subtle px-3.5 py-2.5 text-[0.7rem] font-semibold uppercase tracking-wide text-text-muted">
                    {rT.browseByMonth}
                </p>
                <nav className="flex flex-col gap-0.5 p-1.5" aria-label={rT.months}>
                    {list.map((item) => {
                        const pressed = item.yearMonth === selected;
                        return (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => selectMonth(item.yearMonth)}
                                aria-pressed={pressed}
                                className={`w-full rounded-lg px-2.5 py-2 text-left text-[0.8125rem] transition-colors ${
                                    pressed
                                        ? `${themeActiveChip} font-semibold text-brand-text`
                                        : `${themeIdleChip} font-medium ${hoverSubtleChip}`
                                }`}
                            >
                                <span className="block truncate">
                                    {formatMonthShort(item.yearMonth, bcp47)}
                                </span>
                            </button>
                        );
                    })}
                </nav>
            </aside>

            <article className={`${panelCard} min-w-0 overflow-hidden`}>
                {busy ? (
                    <div aria-busy="true">
                        <ReportsArticleSkeleton />
                    </div>
                ) : (
                    <>
                        <div className="border-b border-border-subtle px-5 py-5 sm:px-7">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <p className="text-[0.7rem] font-medium uppercase tracking-wide text-text-muted">
                                            {rT.eyebrow}
                                        </p>
                                        {isLatest ? (
                                            <span className="rounded-lg border border-primary/30 bg-primary/[0.08] px-2 py-0.5 text-[0.65rem] font-semibold tracking-wide text-brand-text">
                                                {rT.latestBadge}
                                            </span>
                                        ) : null}
                                    </div>
                                    <h3 className="mt-2 text-[1.35rem] font-semibold tracking-tight text-text-main sm:text-[1.5rem]">
                                        {rT.entryTitle.replace('{month}', monthLabel)}
                                    </h3>
                                    <p className="mt-1 text-[0.78rem] text-text-muted">
                                        {monthLabel}
                                        <span className="mx-1.5 text-text-muted/50">·</span>
                                        {rT.metaCategory}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setHowItWorksOpen(true)}
                                    className={`${btnSecondary} shrink-0 !px-3 !py-1.5 text-[0.78rem]`}
                                >
                                    <HelpCircle className="size-3.5 shrink-0" aria-hidden />
                                    {rT.howItWorks}
                                </button>
                            </div>
                        </div>

                        <div className="px-5 py-6 sm:px-7">
                            <p className="text-[0.7rem] font-semibold uppercase tracking-wide text-text-muted">
                                {rT.storyTitle}
                            </p>
                            <p className="mt-2 max-w-2xl text-[0.95rem] leading-relaxed text-text-main">
                                {storyText}
                            </p>
                            {vsPreviousText ? (
                                <p className="mt-3 text-[0.8125rem] text-text-muted">{vsPreviousText}</p>
                            ) : null}

                            {(summary.commands.length > 0 || summary.topViewers.length > 0) && (
                                <div className="mt-8 space-y-6 border-t border-border-subtle pt-6">
                                    <ReportDetailList
                                        title={rT.commands}
                                        hint={rT.commandsHint}
                                        empty={rT.noCommands}
                                        items={summary.commands.slice(0, 5).map((c) => ({
                                            name: c.name,
                                            meta: (c.requests === 1
                                                ? rT.commandUsesOne
                                                : rT.commandUses
                                            ).replace('{count}', String(c.requests))
                                        }))}
                                    />
                                    <ReportDetailList
                                        title={rT.topViewers}
                                        hint={rT.topViewersHint}
                                        empty={rT.noViewers}
                                        items={summary.topViewers.slice(0, 5).map((v) => ({
                                            name: v.user_name,
                                            meta: (v.total === 1
                                                ? rT.viewerUsesOne
                                                : rT.viewerUses
                                            ).replace('{count}', String(v.total))
                                        }))}
                                    />
                                </div>
                            )}

                            <div className="mt-8 border-t border-border-subtle pt-5">
                                <p className="text-[0.7rem] font-semibold uppercase tracking-wide text-text-muted">
                                    {rT.downloadTitle}
                                </p>
                                <p className="mt-1 max-w-xl text-[0.78rem] text-text-muted">
                                    {rT.downloadHtmlDesc} {rT.downloadCsvDesc}
                                </p>
                                <div className="mt-3">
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
                                <p className="mt-4 text-[0.7rem] leading-relaxed text-text-muted">
                                    {rT.note}
                                </p>
                            </div>
                        </div>
                    </>
                )}
            </article>
        </div>
        <ReportsHowItWorksSheet open={howItWorksOpen} onClose={() => setHowItWorksOpen(false)} />
        </>
    );
}