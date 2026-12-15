import { useEffect, useMemo, useRef, useState } from 'react';
import { useOverlayMirror } from '@/features/overlay/hooks/useOverlayMirror';
import { OverlayConnectionBanners } from '@/features/overlay/components/OverlayConnectionBanners';
import { OverlaySessionGate } from '@/features/overlay/components/OverlaySessionGate';
import { OverlaySessionProvider } from '@/features/overlay/components/OverlaySessionProvider';
import { OverlayAppearanceRoot } from '@/features/overlay/components/OverlayAppearanceRoot';
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary';
import type { TimersOverlayState } from '@/features/overlay/lib/types';
import type { Session } from '@/core/config/config';
import { I18nProvider, useTranslation } from '@/core/i18n/I18nContext';
import { formatTimerClock } from '@/features/tools/timers/timersTypes';
import { parseTimersOverlayUrlConfig } from '@/features/tools/timers/lib/timersOverlayUrl';
import {
    TIMERS_LOOK_EXTRA_CSS,
    timersAccentBarStyle,
    timersCardClassName,
    timersBadgeStyle,
    timersCardStyle,
    timersStackStyle,
    timersClockStyle,
    timersLabelStyle,
    timersPositionStyle
} from '@/features/tools/timers/lib/timersOverlayStyles';
import { resolveTimersAccent } from '@/features/tools/timers/lib/timersOverlayUrl';

function remainingMsFromState(state: TimersOverlayState, now: number): number {
    if (state.running && state.endsAt != null) {
        return Math.max(0, state.endsAt - now);
    }
    return Math.max(0, state.remainingMs || 0);
}

function OverlayTimersContent({ session }: { session: Session }) {
    const { t } = useTranslation();
    const { state, connected, stale, unauthorized, retrying, retry } = useOverlayMirror(
        'timers',
        session
    );
    const timers = state as TimersOverlayState;
    const [now, setNow] = useState(() => Date.now());
    const config = useMemo(
        () =>
            parseTimersOverlayUrlConfig(
                typeof window !== 'undefined' ? window.location.search : ''
            ),
        []
    );
    const [extensionFlash, setExtensionFlash] = useState<{
        id: string;
        text: string;
    } | null>(null);
    const [pulse, setPulse] = useState(false);
    const lastExtIdRef = useRef<string | null>(null);

    useEffect(() => {
        if (!timers?.running) return;
        const id = window.setInterval(() => setNow(Date.now()), 200);
        return () => window.clearInterval(id);
    }, [timers?.running, timers?.endsAt]);

    useEffect(() => {
        const ext = timers?.lastExtension;
        if (!ext?.id) return;
        if (lastExtIdRef.current === null) {
            lastExtIdRef.current = ext.id;
            return;
        }
        if (lastExtIdRef.current === ext.id) return;
        lastExtIdRef.current = ext.id;

        const mins = Math.round(ext.secondsAdded / 60);
        const sign = mins >= 0 ? '+' : '';
        const who = ext.userName || ext.source;
        const text = `${sign}${mins}m${who ? ` ${who}` : ''}`;

        const timersClear: number[] = [];
        if (config.showLastExtension) {
            setExtensionFlash({ id: ext.id, text });
            timersClear.push(window.setTimeout(() => setExtensionFlash(null), 3200));
        }
        if (config.pulseOnExtend) {
            setPulse(true);
            timersClear.push(window.setTimeout(() => setPulse(false), 700));
        }
        return () => {
            for (const id of timersClear) window.clearTimeout(id);
        };
    }, [timers?.lastExtension, config.showLastExtension, config.pulseOnExtend]);

    const remaining = timers ? remainingMsFromState(timers, now) : 0;
    const visible = Boolean(timers?.sessionActive && remaining > 0);
    const label = config.labelText.trim() || t.tools.timers.remaining;

    if (!visible) {
        return <div className="min-h-screen" aria-hidden />;
    }

    const cardCls = timersCardClassName(config);

    return (
        <OverlayAppearanceRoot>
            <OverlayConnectionBanners
                connected={connected}
                stale={stale}
                unauthorized={unauthorized}
                retrying={retrying}
                onRetry={retry}
            />
            <div className="relative min-h-screen overflow-hidden">
                <div
                    className={`absolute z-10 ${pulse ? 'animate-[timersPulse_0.7s_ease-out]' : ''}`}
                    style={timersPositionStyle(config)}
                >
                    <div
                        className={`gap-1.5 ${cardCls}`}
                        style={{
                            ...timersStackStyle(config),
                            ...timersCardStyle(config, 'var(--primary, #ffffff)'),
                            color: resolveTimersAccent(config, 'var(--primary, #ffffff)')
                        }}
                    >
                        {config.showLabel && config.labelPosition === 'above' ? (
                            <span
                                style={timersLabelStyle(config, {
                                    primaryFallback: 'var(--primary, #ffffff)'
                                })}
                            >
                                {label}
                            </span>
                        ) : null}
                        <p
                            className="tabular-nums"
                            style={timersClockStyle(config, {
                                primaryFallback: 'var(--primary, #ffffff)'
                            })}
                        >
                            {formatTimerClock(remaining)}
                        </p>
                        {config.showLabel && config.labelPosition === 'below' ? (
                            <span
                                style={timersLabelStyle(config, {
                                    primaryFallback: 'var(--primary, #ffffff)'
                                })}
                            >
                                {label}
                            </span>
                        ) : null}
                        {config.showAccentBar ? (
                            <span
                                style={timersAccentBarStyle(config, 'var(--primary, #ffffff)')}
                            />
                        ) : null}
                        {extensionFlash ? (
                            <span style={timersBadgeStyle(config, 'var(--primary, #ffffff)')}>
                                {extensionFlash.text}
                            </span>
                        ) : null}
                    </div>
                </div>
            </div>
            <style>{`
                @keyframes timersPulse {
                    0% { transform: translate3d(-50%, -50%, 0) scale(1); }
                    40% { transform: translate3d(-50%, -50%, 0) scale(${config.pulseScale / 100}); }
                    100% { transform: translate3d(-50%, -50%, 0) scale(1); }
                }
                ${TIMERS_LOOK_EXTRA_CSS}
            `}</style>
        </OverlayAppearanceRoot>
    );
}

function OverlayTimersApp() {
    return (
        <OverlaySessionGate>
            {(session) => <OverlayTimersContent session={session} />}
        </OverlaySessionGate>
    );
}

function OverlayTimersBoundary() {
    const { t } = useTranslation();
    return (
        <ErrorBoundary
            title={t.overlay.apps.timersErrorTitle}
            retryLabel={t.common.retry}
            hint={t.common.errorBoundary.hint}
            hintDev={t.common.errorBoundary.hintDev}
        >
            <OverlayTimersApp />
        </ErrorBoundary>
    );
}

export function OverlayTimersRoot() {
    return (
        <I18nProvider>
            <OverlaySessionProvider requireAuth>
                <OverlayTimersBoundary />
            </OverlaySessionProvider>
        </I18nProvider>
    );
}
