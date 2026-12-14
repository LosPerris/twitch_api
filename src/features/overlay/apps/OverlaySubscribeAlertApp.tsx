import { OverlaySessionGate } from '@/features/overlay/components/OverlaySessionGate';
import { OverlaySessionProvider } from '@/features/overlay/components/OverlaySessionProvider';
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary';
import { I18nProvider, useTranslation } from '@/core/i18n/I18nContext';
import { OverlayAppearanceRoot } from '@/features/overlay/components/OverlayAppearanceRoot';
import type { Session } from '@/core/config/config';
import { SubscribeAlertReactionView } from '@/features/overlay/apps/subscribeAlert/SubscribeAlertReactionView';
import { useSubscribeAlertOverlayRound } from '@/features/overlay/apps/subscribeAlert/useSubscribeAlertOverlayRound';

function OverlaySubscribeAlertContent({ session }: { session: Session }) {
    const round = useSubscribeAlertOverlayRound(session);

    if (!round.visible || !round.display.lastSubscribe || round.phase === 'idle') {
        return (
            <OverlayAppearanceRoot>
                <div className="min-h-screen" aria-hidden />
            </OverlayAppearanceRoot>
        );
    }

    return (
        <SubscribeAlertReactionView
            display={round.display}
            urlConfig={round.urlConfig}
            phase={round.phase}
            connected={round.connected}
            stale={round.stale}
            unauthorized={round.unauthorized}
            retrying={round.retrying}
            onRetry={round.retry}
        />
    );
}

function OverlaySubscribeAlertApp() {
    return (
        <OverlaySessionGate>
            {(session) => <OverlaySubscribeAlertContent session={session} />}
        </OverlaySessionGate>
    );
}

function OverlaySubscribeAlertBoundary() {
    const { t } = useTranslation();
    return (
        <ErrorBoundary
            title={t.overlay.apps.subscribeAlertErrorTitle}
            retryLabel={t.common.retry}
            hint={t.common.errorBoundary.hint}
            hintDev={t.common.errorBoundary.hintDev}
        >
            <OverlaySubscribeAlertApp />
        </ErrorBoundary>
    );
}

export function OverlaySubscribeAlertRoot() {
    return (
        <I18nProvider>
            <OverlaySessionProvider requireAuth>
                <OverlaySubscribeAlertBoundary />
            </OverlaySessionProvider>
        </I18nProvider>
    );
}
