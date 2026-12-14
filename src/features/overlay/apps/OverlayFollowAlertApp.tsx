import { OverlaySessionGate } from '@/features/overlay/components/OverlaySessionGate';
import { OverlaySessionProvider } from '@/features/overlay/components/OverlaySessionProvider';
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary';
import { I18nProvider, useTranslation } from '@/core/i18n/I18nContext';
import { OverlayAppearanceRoot } from '@/features/overlay/components/OverlayAppearanceRoot';
import type { Session } from '@/core/config/config';
import { FollowAlertReactionView } from '@/features/overlay/apps/followAlert/FollowAlertReactionView';
import { useFollowAlertOverlayRound } from '@/features/overlay/apps/followAlert/useFollowAlertOverlayRound';

function OverlayFollowAlertContent({ session }: { session: Session }) {
    const round = useFollowAlertOverlayRound(session);

    if (!round.visible || !round.display.lastFollow || round.phase === 'idle') {
        return (
            <OverlayAppearanceRoot>
                <div className="min-h-screen" aria-hidden />
            </OverlayAppearanceRoot>
        );
    }

    return (
        <FollowAlertReactionView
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

function OverlayFollowAlertApp() {
    return (
        <OverlaySessionGate>
            {(session) => <OverlayFollowAlertContent session={session} />}
        </OverlaySessionGate>
    );
}

function OverlayFollowAlertBoundary() {
    const { t } = useTranslation();
    return (
        <ErrorBoundary
            title={t.overlay.apps.followAlertErrorTitle}
            retryLabel={t.common.retry}
            hint={t.common.errorBoundary.hint}
            hintDev={t.common.errorBoundary.hintDev}
        >
            <OverlayFollowAlertApp />
        </ErrorBoundary>
    );
}

export function OverlayFollowAlertRoot() {
    return (
        <I18nProvider>
            <OverlaySessionProvider requireAuth>
                <OverlayFollowAlertBoundary />
            </OverlaySessionProvider>
        </I18nProvider>
    );
}
