import React, { useLayoutEffect, useRef, useState } from 'react';
import { Zap, CheckCircle2, Gauge, Command } from 'lucide-react';
import { AnimatedNumber } from '@/shared/ui/AnimatedNumber';
import { hoverSubtleChip } from '@/core/utils/tw';
import { AnalyticsSection } from './AnalyticsShared';
import { useTranslation } from '@/core/i18n/I18nContext';
import type { Translations } from '@/core/i18n/locales/es';

export type AnalyticsTimeRange = 'today' | '7d' | '30d';

interface AnalyticsKPIsProps {
    timeRange: AnalyticsTimeRange;
    setTimeRange: (val: AnalyticsTimeRange) => void;
    isLoading: boolean;
    displayRequests: number;
    displaySuccessRate: number;
    displayLatency: number;
    displayCommands: number;
    requestsDuration: number;
    successDuration: number;
    latencyDuration: number;
}

function RangeToggle({
    timeRange,
    setTimeRange,
    t
}: {
    timeRange: AnalyticsTimeRange;
    setTimeRange: (val: AnalyticsTimeRange) => void;
    t: Translations;
}) {
    const options: { id: AnalyticsTimeRange; label: string }[] = [
        { id: 'today', label: t.analytics.kpis.today },
        { id: '7d', label: t.analytics.kpis.sevenDays },
        { id: '30d', label: t.analytics.kpis.thirtyDays }
    ];
    const groupRef = useRef<HTMLDivElement>(null);
    const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);
    const [pill, setPill] = useState<{ top: number; left: number; width: number; height: number } | null>(
        null
    );
    const [smoothPill, setSmoothPill] = useState(false);

    useLayoutEffect(() => {
        const group = groupRef.current;
        if (!group) return;

        const measure = () => {
            const idx = options.findIndex((opt) => opt.id === timeRange);
            const btn = btnRefs.current[idx];
            if (!btn) return;
            setPill({
                top: btn.offsetTop,
                left: btn.offsetLeft,
                width: btn.offsetWidth,
                height: btn.offsetHeight
            });
        };

        measure();
        const raf = window.requestAnimationFrame(() => setSmoothPill(true));
        const ro = new ResizeObserver(measure);
        ro.observe(group);
        return () => {
            window.cancelAnimationFrame(raf);
            ro.disconnect();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps -- labels estables; pill sigue timeRange
    }, [timeRange, t.analytics.kpis.today, t.analytics.kpis.sevenDays, t.analytics.kpis.thirtyDays]);

    return (
        <div
            ref={groupRef}
            className="relative grid grid-cols-3 rounded-lg border border-border-subtle bg-bg-main p-0.5"
            role="group"
            aria-label={t.analytics.rangeGroup}
        >
            {pill ? (
                <span
                    aria-hidden
                    className={`pointer-events-none absolute z-0 rounded-md bg-bg-secondary motion-reduce:transition-none ${
                        smoothPill
                            ? 'transition-[top,left,width,height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]'
                            : ''
                    }`}
                    style={{
                        top: pill.top,
                        left: pill.left,
                        width: pill.width,
                        height: pill.height
                    }}
                />
            ) : null}
            {options.map((opt, i) => {
                const pressed = timeRange === opt.id;
                return (
                    <button
                        key={opt.id}
                        type="button"
                        ref={(el) => {
                            btnRefs.current[i] = el;
                        }}
                        onClick={() => setTimeRange(opt.id)}
                        aria-pressed={pressed}
                        className={`relative z-10 rounded-md px-2.5 py-1 text-xs transition-colors duration-200 ${
                            pressed
                                ? 'font-semibold text-text-main'
                                : `font-medium text-text-muted ${hoverSubtleChip}`
                        }`}
                    >
                        {opt.label}
                    </button>
                );
            })}
        </div>
    );
}

function KpiTile({
    label,
    icon: Icon,
    iconClass,
    subtext,
    children
}: {
    label: string;
    icon: typeof Zap;
    iconClass: string;
    subtext: string;
    children: React.ReactNode;
}) {
    return (
        <div className="flex flex-col gap-1 px-1 py-0.5">
            <div className="flex items-center justify-between gap-2">
                <span className="text-[0.7rem] font-medium text-text-muted">{label}</span>
                <div
                    className={`flex size-6 items-center justify-center rounded-md border ${iconClass}`}
                >
                    <Icon className="size-3" aria-hidden="true" />
                </div>
            </div>
            <div className="flex flex-col">
                {children}
                <span className="mt-0.5 text-[0.65rem] font-medium text-text-muted">{subtext}</span>
            </div>
        </div>
    );
}

function periodSubtext(
    timeRange: AnalyticsTimeRange,
    today: string,
    seven: string,
    thirty: string
): string {
    if (timeRange === 'today') return today;
    if (timeRange === '30d') return thirty;
    return seven;
}

export function AnalyticsKPIs({
    timeRange,
    setTimeRange,
    isLoading,
    displayRequests,
    displaySuccessRate,
    displayLatency,
    displayCommands,
    requestsDuration,
    successDuration,
    latencyDuration
}: AnalyticsKPIsProps) {
    const { t } = useTranslation();
    const kpis = t.analytics.kpis;
    const valueClass =
        'text-[1.5rem] font-bold leading-none tracking-tight text-text-main';

    return (
        <AnalyticsSection
            title={kpis.title}
            info={kpis.info}
            action={<RangeToggle timeRange={timeRange} setTimeRange={setTimeRange} t={t} />}
            panelClassName="shrink-0"
        >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4" aria-busy={isLoading}>
                <div className="pb-3 md:pr-5 lg:pb-0">
                    <KpiTile
                        label={kpis.requests}
                        icon={Zap}
                        iconClass="border-primary/25 bg-transparent text-primary"
                        subtext={periodSubtext(
                            timeRange,
                            kpis.requestsToday,
                            kpis.requests7d,
                            kpis.requests30d
                        )}
                    >
                        <AnimatedNumber
                            value={displayRequests}
                            duration={requestsDuration}
                            isLoading={isLoading}
                            className={valueClass}
                        />
                    </KpiTile>
                </div>

                <div className="border-t border-border-strong py-3 md:border-l md:border-t-0 md:px-5 lg:py-0">
                    <KpiTile
                        label={kpis.successRate}
                        icon={CheckCircle2}
                        iconClass="border-primary/25 bg-transparent text-primary"
                        subtext={periodSubtext(
                            timeRange,
                            kpis.successToday,
                            kpis.success7d,
                            kpis.success30d
                        )}
                    >
                        <AnimatedNumber
                            value={displaySuccessRate}
                            duration={successDuration}
                            suffix="%"
                            isLoading={isLoading}
                            className={valueClass}
                        />
                    </KpiTile>
                </div>

                <div className="border-t border-border-strong py-3 md:pr-5 lg:border-l lg:border-t-0 lg:px-5 lg:py-0">
                    <KpiTile
                        label={kpis.latency}
                        icon={Gauge}
                        iconClass="border-primary/25 bg-transparent text-primary"
                        subtext={periodSubtext(
                            timeRange,
                            kpis.latencyToday,
                            kpis.latency7d,
                            kpis.latency30d
                        )}
                    >
                        <div className="flex items-end gap-1.5">
                            <AnimatedNumber
                                value={displayLatency}
                                duration={latencyDuration}
                                isLoading={isLoading}
                                className={valueClass}
                            />
                            <span className="mb-0.5 text-xs font-bold text-text-main">ms</span>
                            {!isLoading && displayLatency > 0 ? (
                                <span className="mb-0.5 text-[0.65rem] font-medium text-text-muted">
                                    ({(displayLatency / 1000).toFixed(2)}s)
                                </span>
                            ) : null}
                        </div>
                    </KpiTile>
                </div>

                <div className="border-t border-border-strong pt-3 md:border-l md:border-t-0 md:px-5 md:pt-0 lg:py-0 lg:pl-5 lg:pr-0">
                    <KpiTile
                        label={kpis.commands}
                        icon={Command}
                        iconClass="border-primary/25 bg-transparent text-primary"
                        subtext={periodSubtext(
                            timeRange,
                            kpis.commandsToday,
                            kpis.commands7d,
                            kpis.commands30d
                        )}
                    >
                        <AnimatedNumber
                            value={displayCommands}
                            duration={1500}
                            isLoading={isLoading}
                            className={valueClass}
                        />
                    </KpiTile>
                </div>
            </div>
        </AnalyticsSection>
    );
}
