import type { BitsRouletteOverlayState } from '@/features/overlay/lib/types';
import type { BitsRouletteUrlConfig } from '@/features/alerts/lib/bitsRouletteUrl';
import {
    normalizeBitsFontFamily,
    normalizeBitsFontSize,
    parseSpinBannerParts,
    resolveBitsLayoutOffset
} from '@/features/alerts/lib/bitsRouletteUrl';
import {
    bitsFontFamilyStyle,
    bitsFontSizeStyle,
    bitsLayoutOffsetStyle
} from '@/features/alerts/lib/bitsOverlayLayout';
import { safeOverlayUrlColor } from '@/features/overlay/lib/overlayAppearance';
import { resolveWheelPalette } from '@/features/tools/roulette/lib/wheelUtils';
import type { BitsRoundPhase } from '@/features/overlay/apps/bitsRoulette/bitsRouletteOverlayHelpers';
import { OverlayAppearanceRoot } from '@/features/overlay/components/OverlayAppearanceRoot';
import { OverlayConnectionBanners } from '@/features/overlay/components/OverlayConnectionBanners';

type BitsRouletteReactionViewProps = {
    display: BitsRouletteOverlayState;
    urlConfig: BitsRouletteUrlConfig;
    phase: BitsRoundPhase;
    donorLabel: string;
    connected: boolean;
    stale: boolean;
    unauthorized: boolean;
    retrying: boolean;
    onRetry: () => void;
};

export function BitsRouletteReactionView({
    display,
    urlConfig,
    phase,
    donorLabel,
    connected,
    stale,
    unauthorized,
    retrying,
    onRetry
}: BitsRouletteReactionViewProps) {
    const lastCheer = display.lastCheer!;
    const urlColor = safeOverlayUrlColor();
    const bannerPalette = resolveWheelPalette(urlColor);
    const activeMessage =
        display.reactionMessageTemplate ||
        urlConfig.messageTemplate ||
        '';
    const messageParts =
        urlConfig.reactionMode === 'message'
            ? parseSpinBannerParts(activeMessage, lastCheer.userName || '', lastCheer.bits)
            : [];
    const offset = resolveBitsLayoutOffset(urlConfig.layoutOffset, urlConfig.layoutAlign);
    const fontSize = normalizeBitsFontSize(urlConfig.fontSize);
    const fontFamily = normalizeBitsFontFamily(urlConfig.fontFamily);
    const textStyle = {
        ...bitsFontFamilyStyle(fontFamily),
        ...bitsFontSizeStyle(fontSize)
    };

    return (
        <OverlayAppearanceRoot>
            <div className="relative min-h-screen overflow-hidden">
                <div className="pointer-events-none absolute inset-x-0 top-3 z-20 flex justify-center px-4">
                    <div className="pointer-events-auto">
                        <OverlayConnectionBanners
                            connected={connected}
                            stale={stale}
                            unauthorized={unauthorized}
                            retrying={retrying}
                            onRetry={onRetry}
                        />
                    </div>
                </div>
                <div
                    key={display.spinSeq || 'bits-react'}
                    className={`absolute z-10 max-w-[min(100%,42rem)] origin-center motion-reduce:animate-none ${
                        phase === 'leave'
                            ? 'motion-safe:animate-overlay-pop-out'
                            : 'motion-safe:animate-overlay-pop-in'
                    }`}
                    style={bitsLayoutOffsetStyle(offset)}
                >
                    {urlConfig.reactionMode === 'message' ? (
                        <div
                            className="w-[min(100vw-2rem,32rem)] rounded-xl border px-5 py-4 text-center"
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
                            <p className="leading-snug text-white" style={textStyle}>
                                {messageParts.map((part, i) =>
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
                            {urlConfig.showDonor && lastCheer.userName ? (
                                <p className="mt-2 text-[0.8rem] text-white/75">
                                    {donorLabel.replace('{name}', lastCheer.userName)}
                                </p>
                            ) : null}
                        </div>
                    ) : (
                        <div className="flex max-w-[min(100vw-2rem,42rem)] flex-col items-center gap-3">
                            <img
                                src={display.reactionImageUrl || urlConfig.imageUrl}
                                alt=""
                                className="max-h-[min(70vh,28rem)] max-w-full object-contain"
                            />
                            {urlConfig.messageTemplate.trim() ? (
                                <p
                                    className="px-2 text-center leading-snug text-white"
                                    style={textStyle}
                                >
                                    {parseSpinBannerParts(
                                        urlConfig.messageTemplate,
                                        lastCheer.userName || '',
                                        lastCheer.bits
                                    ).map((part, i) =>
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
                            ) : null}
                            {urlConfig.showDonor && lastCheer.userName ? (
                                <p className="text-[0.8rem] text-white/75">
                                    {donorLabel.replace('{name}', lastCheer.userName)}
                                </p>
                            ) : null}
                        </div>
                    )}
                </div>
            </div>
        </OverlayAppearanceRoot>
    );
}
