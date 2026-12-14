import { OverlaySessionGate } from '@/features/overlay/components/OverlaySessionGate';
import { OverlaySessionProvider } from '@/features/overlay/components/OverlaySessionProvider';
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary';
import { I18nProvider, useTranslation } from '@/core/i18n/I18nContext';
import { OverlayAppearanceRoot } from '@/features/overlay/components/OverlayAppearanceRoot';
import type { Session } from '@/core/config/config';
import { RaidAlertReactionView } from '@/features/overlay/apps/raidAlert/RaidAlertReactionView';
import { useRaidAlertOverlayRound } from '@/features/overlay/apps/raidAlert/useRaidAlertOverlayRound';

function OverlayRaidAlertContent({ session }: { session: Session }) {
    const round = useRaidAlertOverlayRound(session);

    if (!round.visible || !round.display.lastRaid || round.phase === 'idle') {
        return (
            <OverlayAppearanceRoot>
                <div className="min-h-screen" aria-hidden />
            </OverlayAppearanceRoot>
        );
    }

    return (
        <RaidAlertReactionView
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

function OverlayRaidAlertApp() {
    return (
        <OverlaySessionGate>
            {(session) => <OverlayRaidAlertContent session={session} />}
        </OverlaySessionGate>
    );
}

function OverlayRaidAlertBoundary() {
    const { t } = useTranslation();
    return (
        <ErrorBoundary
            title={t.overlay.apps.raidAlertErrorTitle}
            retryLabel={t.common.retry}
            hint={t.common.errorBoundary.hint}
            hintDev={t.common.errorBoundary.hintDev}
        >
            <OverlayRaidAlertApp />
        </ErrorBoundary>
    );
}

export function OverlayRaidAlertRoot() {
    return (
        <I18nProvider>
            <OverlaySessionProvider requireAuth>
                <OverlayRaidAlertBoundary />
            </OverlaySessionProvider>
        </I18nProvider>
    );
}
