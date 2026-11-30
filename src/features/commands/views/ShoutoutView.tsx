import { useEffect, useRef, useState } from 'react';
import { Clapperboard, Settings2 } from 'lucide-react';
import { API_ENDPOINTS } from '@/core/config/config';
import { COMMAND_CONFIG } from '@/features/commands/lib/config';
import { useCommandTestField, useCommandTestResult } from '@/features/commands/hooks/useCommandStore';
import { buildCommandTestUrl, useCommandApiTest } from '@/features/commands/hooks/useCommandApiTest';
import { useRequiredSession } from '@/core/session/useSession';
import { ApiTestCard, CommandGeneratorCard, FormField } from '../components/CommandGeneratorCard';
import { ShoutoutOverlayConfigPanel } from '../components/ShoutoutOverlayConfigPanel';
import { btnSecondary, fadeIn, panelCard } from '@/core/utils/tw';
import { useTranslation } from '@/core/i18n/I18nContext';
import { toApiTestResult } from '../lib/viewUtils';
import { OverlayConnectionBadge } from '@/features/overlay/components/OverlayConnectionBadge';
import { OverlayUrlButton } from '@/features/overlay/components/OverlayUrlButton';
import { subtleIcon } from '@/shared/ui/subtleAccents';

function scrollDashboardTop() {
    const el = document.querySelector<HTMLElement>('[data-dashboard-scroll]');
    if (el) el.scrollTop = 0;
}

export function ShoutoutView() {
    const session = useRequiredSession();
    const { t } = useTranslation();
    const viewT = t.commands.views;
    const overlayT = viewT.shoutout.overlay;
    const [channel, setChannel] = useCommandTestField('shoutout', 'channel', session.login ?? '');
    const [touser, setTouser] = useCommandTestField('shoutout', 'touser', '');
    const [storedResult, setStoredResult] = useCommandTestResult('shoutout-test');
    const { loading, runTest } = useCommandApiTest(setStoredResult);
    const [configOpen, setConfigOpen] = useState(false);
    const configOpenRef = useRef(false);
    configOpenRef.current = configOpen;
    const openTimerRef = useRef<number | null>(null);

    useEffect(() => {
        scrollDashboardTop();
    }, [configOpen]);

    useEffect(() => {
        return () => {
            if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
        };
    }, []);

    const openConfig = () => {
        // Diferir al siguiente tick: evita que el mismo click “caiga” en Probar
        // al desmontar/remontar el árbol (ghost click).
        if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
        openTimerRef.current = window.setTimeout(() => {
            openTimerRef.current = null;
            setConfigOpen(true);
        }, 0);
    };

    const handleTest = async (): Promise<void> => {
        if (configOpenRef.current || openTimerRef.current != null) return;

        const channelVal = channel.trim() || session.login || '';
        const target = touser.trim();

        if (!target) {
            setStoredResult({ status: 'error', message: viewT.errors.missingFields });
            return;
        }

        await runTest({
            buildUrl: (apiKey) =>
                buildCommandTestUrl(
                    `${API_ENDPOINTS.SHOUTOUT}`,
                    { channel: channelVal, touser: target },
                    apiKey
                )
        });
    };

    return (
        <div className={`${fadeIn} [overflow-anchor:none]`}>
            <div
                className={configOpen ? 'hidden' : undefined}
                aria-hidden={configOpen || undefined}
                inert={configOpen ? true : undefined}
            >
                <div className={`${panelCard} mb-2 overflow-hidden`}>
                    <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5">
                        <div className="flex min-w-0 items-center gap-2.5">
                            <div
                                className={`flex size-7 shrink-0 items-center justify-center rounded-md border ${subtleIcon('primary')}`}
                            >
                                <Clapperboard className="size-3.5" aria-hidden />
                            </div>
                            <div className="min-w-0">
                                <h2 className="text-[0.8125rem] font-semibold tracking-tight text-text-main">
                                    {overlayT.title}
                                </h2>
                                <p className="truncate text-[0.6875rem] leading-snug text-text-muted">
                                    {overlayT.homeDesc}
                                </p>
                            </div>
                        </div>
                        <div className="flex h-8 shrink-0 flex-wrap items-center gap-1.5">
                            <OverlayConnectionBadge tool="shoutout" active={!configOpen} compact />
                            <OverlayUrlButton tool="shoutout" compact />
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    openConfig();
                                }}
                                className={`${btnSecondary} inline-flex h-8 items-center gap-1.5 !px-3 text-[0.75rem]`}
                            >
                                <Settings2 className="size-3.5 shrink-0" aria-hidden />
                                {overlayT.openConfig}
                            </button>
                        </div>
                    </div>
                </div>

                <CommandGeneratorCard config={COMMAND_CONFIG.shoutout} />
                <ApiTestCard
                    title={viewT.shoutout.testTitle}
                    description={viewT.shoutout.testDesc}
                    infoTooltip={viewT.shoutout.testTooltip}
                    onTest={handleTest}
                    result={toApiTestResult(loading, storedResult)}
                >
                    <FormField
                        label={viewT.shoutout.channelLabel}
                        value={channel}
                        onChange={setChannel}
                        placeholder={viewT.shoutout.channelPlaceholder}
                    />
                    <FormField
                        label={viewT.shoutout.userLabel}
                        value={touser}
                        onChange={setTouser}
                        placeholder={viewT.shoutout.userPlaceholder}
                    />
                </ApiTestCard>
            </div>

            {configOpen ? (
                <div
                    className="animate-fade-soft min-h-0"
                    style={{ animationDuration: '0.28s' }}
                >
                    <ShoutoutOverlayConfigPanel onBack={() => setConfigOpen(false)} />
                </div>
            ) : null}
        </div>
    );
}
