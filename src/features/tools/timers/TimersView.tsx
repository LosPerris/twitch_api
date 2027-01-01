import { useEffect } from 'react';
import { useDashboardScreen } from '@/features/dashboard/lib/tabs/useDashboardScreen';
import { Hourglass, Timer } from 'lucide-react';
import { useTranslation } from '@/core/i18n/I18nContext';
import { BitsRouletteSkeleton } from '@/shared/ui/skeletons/BitsRouletteSkeleton';
import { SimpleEmptyState } from '@/shared/ui/SimpleEmptyState';
import { fadeIn, toolConfigInput, toolPanelShell } from '@/core/utils/tw';
import { ToolPanelHeader } from '@/features/tools/components/ToolPanelHeader';
import { TimersOverlayConfigPanel } from '@/features/tools/timers/overlayConfig/TimersOverlayConfigPanel';
import { OverlayConnectionBadge } from '@/features/overlay/components/OverlayConnectionBadge';
import { OverlayHeaderActions } from '@/features/overlay/components/OverlayHeaderActions';
import { InfoTooltip } from '@/shared/ui/InfoTooltip';
import { useTimersView } from '@/features/tools/timers/useTimersView';
import { formatTimerClock } from '@/features/tools/timers/timersTypes';

function scrollDashboardTop() {
    const el = document.querySelector<HTMLElement>('[data-dashboard-scroll]');
    if (el) el.scrollTop = 0;
}

export function TimersView({ active = true }: { active?: boolean }) {
    const { t } = useTranslation();
    const cT = t.tools.overlayConfig;
    const vm = useTimersView(active);
    const screen = useDashboardScreen('appearance');
    const configOpen = screen.open;

    useEffect(() => {
        if (active) scrollDashboardTop();
    }, [active, configOpen]);

    if (vm.loading) return <BitsRouletteSkeleton />;

    if (configOpen) {
        return (
            <div className="animate-fade-soft min-h-0" style={{ animationDuration: '0.28s' }}>
                <TimersOverlayConfigPanel onBack={screen.hide} />
            </div>
        );
    }

    if (vm.loadFailed || !vm.state || !vm.draftRates) {
        return (
            <div
                className={`${toolPanelShell(vm.focusMode)} min-h-0 overflow-hidden ${
                    vm.focusMode ? 'h-full' : `${fadeIn} max-h-[calc(100dvh-10.5rem)]`
                } flex flex-col items-start gap-3 p-4`}
            >
                <ToolPanelHeader icon={Timer} title={vm.aT.title} description={vm.aT.desc} />
                <p className="text-[0.85rem] text-text-muted">{vm.aT.loadError}</p>
                <button
                    type="button"
                    onClick={vm.retryLoad}
                    className="rounded-lg bg-primary/20 px-3 py-1.5 text-[0.75rem] font-semibold text-primary hover:bg-primary/30"
                >
                    {t.common.retry}
                </button>
            </div>
        );
    }

    const rates = vm.draftRates;
    const running = vm.state.running;

    return (
        <div
            className={`${toolPanelShell(vm.focusMode)} min-h-0 overflow-hidden ${
                vm.focusMode ? 'h-full' : `${fadeIn} max-h-[calc(100dvh-10.5rem)]`
            }`}
        >
            <ToolPanelHeader
                icon={Timer}
                title={vm.aT.title}
                description={vm.aT.desc}
                status={
                    <>
                        <OverlayConnectionBadge tool="timers" active={active} compact />
                        <OverlayHeaderActions
                            tool="timers"
                            configLabel={cT.openConfig}
                            onOpenConfig={screen.show}
                            trailing={<InfoTooltip text={vm.aT.triggerHint} />}
                        />
                    </>
                }
                config={
                    <label
                        className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-1.5 text-[0.75rem] font-medium transition ${
                            vm.state.enabled
                                ? 'border-success/30 bg-success/10 text-success'
                                : 'border-border-subtle text-text-muted hover:bg-white/[0.02] hover:text-text-main'
                        } ${vm.saving ? 'cursor-not-allowed opacity-50' : ''}`}
                    >
                        <input
                            type="checkbox"
                            checked={vm.state.enabled}
                            disabled={vm.saving}
                            onChange={(e) => void vm.toggleEnabled(e.target.checked)}
                            className="size-3.5 shrink-0 accent-primary"
                        />
                        {vm.aT.enabled}
                    </label>
                }
            />

            <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-hidden p-3 lg:flex-row sm:p-4">
                <div className="flex min-h-0 w-full shrink-0 flex-col gap-2.5 overflow-hidden lg:w-1/2 lg:shrink">
                    <section className="shrink-0 rounded-xl border border-border-subtle bg-bg-secondary px-3 py-2.5">
                        <div className="flex flex-wrap items-end justify-between gap-2">
                            <div>
                                <p className="text-[0.65rem] font-bold uppercase tracking-wide text-text-muted">
                                    {vm.aT.remaining}
                                </p>
                                <p className="mt-0.5 font-mono text-[1.75rem] font-bold tabular-nums leading-none text-text-main">
                                    {formatTimerClock(vm.remainingMs)}
                                </p>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                                <button
                                    type="button"
                                    disabled={!vm.state.enabled || vm.saving}
                                    onClick={running ? vm.pause : vm.start}
                                    className="rounded-lg bg-primary-btn px-2.5 py-1 text-[0.7rem] font-semibold text-white hover:bg-primary-hover disabled:opacity-40"
                                >
                                    {running ? vm.aT.pause : vm.aT.start}
                                </button>
                                <button
                                    type="button"
                                    disabled={vm.saving}
                                    onClick={vm.reset}
                                    className="rounded-lg border border-border-subtle px-2.5 py-1 text-[0.7rem] font-semibold text-text-muted hover:text-text-main disabled:opacity-40"
                                >
                                    {vm.aT.reset}
                                </button>
                                <button
                                    type="button"
                                    disabled={!vm.state.enabled || vm.saving}
                                    onClick={() => void vm.addMinutes(1)}
                                    className="rounded-lg border border-border-subtle px-2.5 py-1 text-[0.7rem] font-semibold text-text-muted hover:text-text-main disabled:opacity-40"
                                >
                                    {vm.aT.addMin}
                                </button>
                                <button
                                    type="button"
                                    disabled={!vm.state.enabled || vm.saving}
                                    onClick={() => void vm.addMinutes(-1)}
                                    className="rounded-lg border border-border-subtle px-2.5 py-1 text-[0.7rem] font-semibold text-text-muted hover:text-text-main disabled:opacity-40"
                                >
                                    {vm.aT.removeMin}
                                </button>
                            </div>
                        </div>
                    </section>

                    <div className="grid shrink-0 grid-cols-2 gap-2">
                        <label className="flex flex-col gap-1 text-left">
                            <span className="text-[0.65rem] font-bold uppercase tracking-wide text-text-muted">
                                {vm.aT.initialMinutes}
                            </span>
                            <input
                                type="number"
                                min={1}
                                max={10080}
                                value={vm.initialMinutes}
                                onChange={(e) => vm.setInitialMinutes(Number(e.target.value) || 1)}
                                className={toolConfigInput}
                            />
                        </label>
                        <label className="flex flex-col gap-1 text-left">
                            <span className="text-[0.65rem] font-bold uppercase tracking-wide text-text-muted">
                                {vm.aT.maxMinutes}
                            </span>
                            <input
                                type="number"
                                min={1}
                                max={10080}
                                value={vm.maxMinutes}
                                onChange={(e) => vm.setMaxMinutes(Number(e.target.value) || 1)}
                                className={toolConfigInput}
                            />
                        </label>
                    </div>

                    <section className="min-h-0 shrink overflow-hidden text-left">
                        <div className="mb-1 flex flex-wrap items-baseline gap-x-2">
                            <h3 className="text-[0.7rem] font-bold uppercase tracking-wide text-text-main">
                                {vm.aT.sectionRates}
                            </h3>
                            <p className="min-w-0 flex-1 truncate text-[0.65rem] text-text-muted">
                                {vm.aT.sectionRatesHint}
                            </p>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                            {(
                                [
                                    ['bitsPerReward', vm.aT.bitsPerReward],
                                    ['minutesPerBitsReward', vm.aT.minutesPerBits],
                                    ['minutesPerSubTier1', vm.aT.minutesSubT1],
                                    ['minutesPerSubTier2', vm.aT.minutesSubT2],
                                    ['minutesPerSubTier3', vm.aT.minutesSubT3],
                                    ['minutesPerGift', vm.aT.minutesGift]
                                ] as const
                            ).map(([key, label]) => (
                                <label key={key} className="flex flex-col gap-0.5">
                                    <span className="truncate text-[0.6rem] font-bold uppercase tracking-wide text-text-muted">
                                        {label}
                                    </span>
                                    <input
                                        type="number"
                                        min={1}
                                        value={rates[key]}
                                        onChange={(e) =>
                                            vm.setDraftRates({
                                                ...rates,
                                                [key]: Number(e.target.value) || 1
                                            })
                                        }
                                        className={toolConfigInput}
                                    />
                                </label>
                            ))}
                        </div>
                    </section>

                    <section className="shrink-0 text-left">
                        <div className="mb-1 flex flex-wrap items-baseline gap-x-2">
                            <h3 className="text-[0.7rem] font-bold uppercase tracking-wide text-text-main">
                                {vm.aT.sectionChat}
                            </h3>
                            <p className="min-w-0 flex-1 truncate text-[0.65rem] text-text-muted">
                                {vm.aT.sectionChatHint}
                            </p>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                            <label className="flex flex-col gap-0.5">
                                <span className="text-[0.6rem] font-bold uppercase tracking-wide text-text-muted">
                                    {vm.aT.addKeyword}
                                </span>
                                <input
                                    type="text"
                                    value={vm.addKeyword}
                                    onChange={(e) => vm.setAddKeyword(e.target.value)}
                                    className={toolConfigInput}
                                />
                            </label>
                            <label className="flex flex-col gap-0.5">
                                <span className="text-[0.6rem] font-bold uppercase tracking-wide text-text-muted">
                                    {vm.aT.removeKeyword}
                                </span>
                                <input
                                    type="text"
                                    value={vm.removeKeyword}
                                    onChange={(e) => vm.setRemoveKeyword(e.target.value)}
                                    className={toolConfigInput}
                                />
                            </label>
                        </div>
                        <button
                            type="button"
                            disabled={vm.saving}
                            onClick={() => void vm.saveConfig()}
                            className="mt-2 rounded-lg bg-primary/20 px-3 py-1.5 text-[0.75rem] font-semibold text-primary hover:bg-primary/30 disabled:opacity-40"
                        >
                            {vm.aT.save}
                        </button>
                    </section>
                </div>

                <section className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden text-left lg:w-1/2">
                    <h3 className="mb-1.5 shrink-0 text-[0.7rem] font-bold uppercase tracking-wide text-text-main">
                        {vm.aT.sectionLog}
                    </h3>
                    {vm.state.recent.length === 0 ? (
                        <div className="flex min-h-0 flex-1 items-center justify-center rounded-lg border border-border-subtle bg-bg-secondary px-3">
                            <SimpleEmptyState
                                icon={Hourglass}
                                label={vm.aT.emptyLog}
                                description={vm.aT.emptyLogHint}
                                className="py-6"
                            />
                        </div>
                    ) : (
                        <ul className="min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-lg border border-border-subtle bg-bg-secondary p-1 [scrollbar-width:thin]">
                            {vm.state.recent.map((row) => (
                                <li
                                    key={row.id}
                                    className="flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-[0.75rem]"
                                >
                                    <span className="min-w-0 truncate text-text-main">
                                        {row.userName || row.source}
                                        {row.meta ? (
                                            <span className="text-text-muted"> · {row.meta}</span>
                                        ) : null}
                                    </span>
                                    <span
                                        className={`shrink-0 font-mono tabular-nums ${
                                            row.secondsAdded >= 0 ? 'text-success' : 'text-error'
                                        }`}
                                    >
                                        {row.secondsAdded >= 0 ? '+' : ''}
                                        {Math.round(row.secondsAdded / 60)}m
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>
        </div>
    );
}
