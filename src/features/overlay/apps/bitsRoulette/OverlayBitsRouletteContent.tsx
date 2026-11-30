import { OverlayAppearanceRoot } from '@/features/overlay/components/OverlayAppearanceRoot';
import type { Session } from '@/core/config/config';
import { useTranslation } from '@/core/i18n/I18nContext';
import { useBitsRouletteOverlayRound } from '@/features/overlay/apps/bitsRoulette/useBitsRouletteOverlayRound';
import { BitsRouletteReactionView } from '@/features/overlay/apps/bitsRoulette/BitsRouletteReactionView';
import { BitsRouletteWheelView } from '@/features/overlay/apps/bitsRoulette/BitsRouletteWheelView';

export function OverlayBitsRouletteContent({ session }: { session: Session }) {
    const { t, locale } = useTranslation();
    const aT = t.alerts.bitsRoulette;
    const round = useBitsRouletteOverlayRound(session, locale);

    if (!round.visible) {
        return (
            <OverlayAppearanceRoot>
                <div className="min-h-screen" aria-hidden />
            </OverlayAppearanceRoot>
        );
    }

    if (!round.isRouletteMode && round.display.lastCheer) {
        return (
            <BitsRouletteReactionView
                display={round.display}
                urlConfig={round.urlConfig}
                phase={round.phase}
                donorLabel={aT.donorLabel}
                connected={round.connected}
                stale={round.stale}
                unauthorized={round.unauthorized}
                retrying={round.retrying}
                onRetry={round.retry}
            />
        );
    }

    return (
        <BitsRouletteWheelView
            display={round.display}
            urlConfig={round.urlConfig}
            phase={round.phase}
            channelAvatar={round.channelAvatar}
            donorLabel={aT.donorLabel}
            connected={round.connected}
            stale={round.stale}
            unauthorized={round.unauthorized}
            retrying={round.retrying}
            onRetry={round.retry}
        />
    );
}