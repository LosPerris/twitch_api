import { RouletteWheelDisplay } from '@/features/tools/roulette/RouletteWheelDisplay';
import type { BitsRouletteOverlayState } from '@/features/overlay/lib/types';
import type { BitsRouletteUrlConfig } from '@/features/alerts/lib/bitsRouletteUrl';
import { parseSpinBannerParts } from '@/features/alerts/lib/bitsRouletteUrl';
import { safeOverlayUrlColor } from '@/features/overlay/lib/overlayAppearance';
import { resolveWheelPalette } from '@/features/tools/roulette/lib/wheelUtils';
import type { BitsRoundPhase } from '@/features/overlay/apps/bitsRoulette/bitsRouletteOverlayHelpers';
import { BitsRouletteOverlayFrame } from '@/features/overlay/apps/bitsRoulette/BitsRouletteOverlayFrame';

type BitsRouletteWheelViewProps = {
    display: BitsRouletteOverlayState;
    urlConfig: BitsRouletteUrlConfig;
    phase: BitsRoundPhase;
    channelAvatar: string | null;
    donorLabel: string;
    connected: boolean;
    stale: boolean;
    unauthorized: boolean;
    retrying: boolean;
    onRetry: () => void;
};

export function BitsRouletteWheelView({
    display,
    urlConfig,
    phase,
    channelAvatar,
    donorLabel,
    connected,
    stale,
    unauthorized,
    retrying,
    onRetry
}: BitsRouletteWheelViewProps) {
    const urlColor = safeOverlayUrlColor();
    const bannerPalette = resolveWheelPalette(urlColor);
    const spinBannerParts =
        urlConfig.spinBanner && display.lastCheer
            ? parseSpinBannerParts(
                  urlConfig.spinBanner,
                  display.lastCheer.userName || '',
                  display.lastCheer.bits
              )
            : [];

    return (
        <BitsRouletteOverlayFrame
            spinSeq={display.spinSeq}
            phase={phase}
            popKey="bits-wheel"
            connected={connected}
            stale={stale}
            unauthorized={unauthorized}
            retrying={retrying}
            onRetry={onRetry}
        >
            {spinBannerParts.length > 0 &&
            (phase === 'enter' || phase === 'spin') &&
            display.lastCheer ? (
                <div
                    className="mb-3 w-[min(100%,28rem)] rounded-xl border px-4 py-2.5 text-center"
                    role="status"
                    style={{
                        borderColor: bannerPalette.borderRgba,
                        backgroundColor:
                            urlConfig.cardStyle === 'solid'
                                ? `color-mix(in srgb, ${bannerPalette.primaryHex} 38%, #0a0a0f 62%)`
                                : bannerPalette.glowRgba
                                      .replace('0.45', '0.14')
                                      .replace('0.4', '0.14'),
                        boxShadow:
                            urlConfig.cardStyle === 'solid'
                                ? `0 8px 24px color-mix(in srgb, ${bannerPalette.primaryHex} 26%, transparent)`
                                : undefined
                    }}
                >
                    <p className="text-[1.05rem] font-semibold leading-snug text-white">
                        {spinBannerParts.map((part, i) =>
                            part.type === 'var' ? (
                                <span
                                    key={`${part.key}-${i}`}
                                    className="font-extrabold"
                                    style={{ color: bannerPalette.primaryHex }}
                                >
                                    {part.value}
                                </span>
                            ) : (
                                <span key={`t-${i}`}>{part.value}</span>
                            )
                        )}
                    </p>
                </div>
            ) : null}
            <RouletteWheelDisplay
                chatters={display.chatters}
                wheelRotation={display.wheelRotation}
                wheelTransition={display.wheelTransition}
                isSpinning={display.isSpinning}
                winner={display.winner}
                lastSpinCount={display.lastSpinCount}
                wheelColor={urlColor || undefined}
                variant="overlay"
                pointerSide="top"
                showResultMeta={false}
                hideLabelsWhileSpinning={false}
                announceWinnerInChat={false}
                centerAvatarUrl={channelAvatar}
                winnerCardStyle={urlConfig.cardStyle}
                winnerSubtitle={
                    urlConfig.showDonor && display.lastCheer?.userName
                        ? donorLabel.replace('{name}', display.lastCheer.userName)
                        : null
                }
            />
        </BitsRouletteOverlayFrame>
    );
}