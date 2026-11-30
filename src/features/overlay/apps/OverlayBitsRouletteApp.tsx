import { OverlaySessionGate } from '@/features/overlay/components/OverlaySessionGate';
import { OverlaySessionProvider } from '@/features/overlay/components/OverlaySessionProvider';
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary';
import { I18nProvider, useTranslation } from '@/core/i18n/I18nContext';
import { OverlayBitsRouletteContent } from '@/features/overlay/apps/bitsRoulette/OverlayBitsRouletteContent';

function OverlayBitsRouletteApp() {
    return (
        <OverlaySessionGate>
            {(session) => <OverlayBitsRouletteContent session={session} />}
        </OverlaySessionGate>
    );
}

function OverlayBitsRouletteBoundary() {
    const { t } = useTranslation();
    return (
        <ErrorBoundary
            title={t.overlay.apps.bitsRouletteErrorTitle}
            retryLabel={t.common.retry}
            hint={t.common.errorBoundary.hint}
            hintDev={t.common.errorBoundary.hintDev}
        >
            <OverlayBitsRouletteApp />
        </ErrorBoundary>
    );
}

export function OverlayBitsRouletteRoot() {
    return (
        <I18nProvider>
            <OverlaySessionProvider requireAuth>
                <OverlayBitsRouletteBoundary />
            </OverlaySessionProvider>
        </I18nProvider>
    );
}