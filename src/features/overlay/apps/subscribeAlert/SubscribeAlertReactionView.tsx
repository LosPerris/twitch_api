import type { SubscribeAlertOverlayState } from '@/features/overlay/lib/types';
import {
    buildSubscribeMessageVars,
    subscribeTextDecorStyle,
    normalizeBitsFontFamily,
    normalizeBitsFontSize,
    normalizeSubscribeOverlayColor,
    parseSubscribeMessageParts,
    resolveSubscribeLayerOffsets,
    subscribeTierLabel,
    type SubscribeAlertUrlConfig
} from '@/features/alerts/lib/subscribeAlertUrl';
import {
    bitsFontFamilyStyle,
    bitsFontSizeStyle,
    bitsLayoutOffsetStyle
} from '@/features/alerts/lib/bitsOverlayLayout';
import {
    animClassName,
    animDurationMs,
    avatarShapeClass,
    avatarSizeClass
} from '@/features/commands/lib/shoutoutOverlayStyles';
import { safeOverlayUrlColor } from '@/features/overlay/lib/overlayAppearance';
import { resolveWheelPalette } from '@/features/tools/roulette/lib/wheelUtils';
import { alertFrameBoxStyle, alertTextChromeStyle } from '@/features/alerts/lib/alertChrome';
import { OverlayAppearanceRoot } from '@/features/overlay/components/OverlayAppearanceRoot';
import { OverlayConnectionBanners } from '@/features/overlay/components/OverlayConnectionBanners';
import { isTwitchCdnAvatarUrl } from '@/features/overlay/apps/bitsRoulette/bitsRouletteOverlayHelpers';
import type { BitsLayoutOffset } from '@/features/alerts/lib/bitsRouletteTypes';
import type { CSSProperties, ReactNode } from 'react';

type SubscribeAlertReactionViewProps = {
    display: SubscribeAlertOverlayState;
    urlConfig: SubscribeAlertUrlConfig;
    phase: 'react' | 'leave';
    connected: boolean;
    stale: boolean;
    unauthorized: boolean;
    retrying: boolean;
    onRetry: () => void;
};

function Layer({
    offset,
    motionClass,
    enterMs,
    exitMs,
    spinKey,
    children
}: {
    offset: BitsLayoutOffset;
    motionClass: string;
    enterMs: number;
    exitMs: number;
    spinKey: string | number;
    children: ReactNode;
}) {
    // Outer = posición (%); inner = animación (transform), como la preview.
    return (
        <div
            className="absolute z-10 max-w-[min(100%,42rem)] origin-center"
            style={bitsLayoutOffsetStyle(offset)}
        >
            <div
                key={spinKey}
                className={motionClass}
                style={{
                    ['--subscribe-enter-ms' as string]: `${enterMs}ms`,
                    ['--subscribe-exit-ms' as string]: `${exitMs}ms`
                }}
            >
                {children}
            </div>
        </div>
    );
}

export function SubscribeAlertReactionView({
    display,
    urlConfig,
    phase,
    connected,
    stale,
    unauthorized,
    retrying,
    onRetry
}: SubscribeAlertReactionViewProps) {
    const lastSubscribe = display.lastSubscribe!;
    const urlColor = safeOverlayUrlColor();
    const bannerPalette = resolveWheelPalette(urlColor);
    const messageVars = buildSubscribeMessageVars(lastSubscribe, urlConfig.tierDisplay);
    const activeMessage =
        display.reactionMessageTemplate || urlConfig.messageTemplate || '';
    const messageParts =
        urlConfig.reactionMode === 'message'
            ? parseSubscribeMessageParts(activeMessage, messageVars)
            : [];
    const badges: string[] = [];
    if (urlConfig.showTierBadge && lastSubscribe.tier) {
        badges.push(
            urlConfig.tierDisplay === 'raw'
                ? String(lastSubscribe.tier)
                : subscribeTierLabel(lastSubscribe.tier)
        );
    }
    if (
        urlConfig.showMonthsBadge &&
        typeof lastSubscribe.months === 'number' &&
        lastSubscribe.months > 0 &&
        lastSubscribe.subKind !== 'gift'
    ) {
        badges.push(`${lastSubscribe.months}m`);
    }
    if (urlConfig.showGiftBadge && (lastSubscribe.subKind === 'gift' || lastSubscribe.isGift)) {
        const n =
            typeof lastSubscribe.gifts === 'number' && lastSubscribe.gifts > 0
                ? lastSubscribe.gifts
                : null;
        badges.push(n ? `Gift ×${n}` : 'Gift');
    }
    const layers = resolveSubscribeLayerOffsets(urlConfig);
    const fontSize = normalizeBitsFontSize(urlConfig.fontSize);
    const fontFamily = normalizeBitsFontFamily(urlConfig.fontFamily);
    const textStyle: CSSProperties = {
        ...bitsFontFamilyStyle(fontFamily),
        ...bitsFontSizeStyle(fontSize),
        ...subscribeTextDecorStyle(urlConfig),
        ...alertTextChromeStyle(urlConfig)
    };
    const varWeightClass = urlConfig.textBold !== false ? 'font-extrabold' : 'font-normal';
    const textColor = normalizeSubscribeOverlayColor(urlConfig.textColor);
    const cardBg = normalizeSubscribeOverlayColor(urlConfig.cardBg);
    const frameless = urlConfig.frameShape === 'none';
    const enterMs = animDurationMs(urlConfig.animSpeed, 'enter');
    const exitMs = animDurationMs(urlConfig.animSpeed, 'exit');
    const motionClass =
        phase === 'leave'
            ? animClassName(urlConfig.exitAnim, 'exit', 'subscribe')
            : animClassName(urlConfig.enterAnim, 'enter', 'subscribe');
    const avatarUrl = lastSubscribe.avatarUrl;
    const showAvatar = urlConfig.showAvatar && Boolean(avatarUrl && isTwitchCdnAvatarUrl(avatarUrl));
    const spinKey = display.spinSeq || 'subscribe-react';

    const resolvedTextColor = textColor === 'auto' ? undefined : textColor;
    const resolvedCardBg = frameless
        ? 'transparent'
        : cardBg === 'auto'
          ? urlConfig.cardStyle === 'solid'
              ? `color-mix(in srgb, ${bannerPalette.primaryHex} 38%, #0a0a0f 62%)`
              : `color-mix(in srgb, ${bannerPalette.primaryHex} 14%, rgba(10,10,15,0.72))`
          : cardBg;

    const renderVars = (parts: ReturnType<typeof parseSubscribeMessageParts>) =>
        parts.map((part, i) =>
            part.type === 'var' ? (
                <span
                    key={`${part.key}-${i}`}
                    className={varWeightClass}
                    style={{ color: bannerPalette.primaryHex }}
                >
                    {part.value}
                </span>
            ) : (
                <span key={`t-${i}`}>{part.value}</span>
            )
        );

    return (
        <OverlayAppearanceRoot>
            <div className="relative min-h-screen overflow-hidden">
                <style>{`
                    @keyframes subscribeEnterFade { from { opacity: 0 } to { opacity: 1 } }
                    @keyframes subscribeExitFade { from { opacity: 1 } to { opacity: 0 } }
                    @keyframes subscribeEnterSlide { from { opacity: 0; transform: translateX(40px) } to { opacity: 1; transform: none } }
                    @keyframes subscribeExitSlide { from { opacity: 1; transform: none } to { opacity: 0; transform: translateX(-40px) } }
                    @keyframes subscribeEnterZoom { from { opacity: 0; transform: scale(0.92) } to { opacity: 1; transform: none } }
                    @keyframes subscribeExitZoom { from { opacity: 1; transform: none } to { opacity: 0; transform: scale(0.94) } }
                    @keyframes subscribeEnterPop { from { opacity: 0; transform: scale(0.84) } to { opacity: 1; transform: none } }
                    @keyframes subscribeExitPop { from { opacity: 1; transform: none } to { opacity: 0; transform: scale(1.06) } }
                    .subscribe-enter-fade { animation: subscribeEnterFade var(--subscribe-enter-ms, 420ms) ease-out both }
                    .subscribe-exit-fade { animation: subscribeExitFade var(--subscribe-exit-ms, 400ms) ease-in both }
                    .subscribe-enter-slide { animation: subscribeEnterSlide var(--subscribe-enter-ms, 420ms) cubic-bezier(0.22,1,0.36,1) both }
                    .subscribe-exit-slide { animation: subscribeExitSlide var(--subscribe-exit-ms, 400ms) ease-in both }
                    .subscribe-enter-zoom { animation: subscribeEnterZoom var(--subscribe-enter-ms, 420ms) cubic-bezier(0.22,1,0.36,1) both }
                    .subscribe-exit-zoom { animation: subscribeExitZoom var(--subscribe-exit-ms, 400ms) ease-in both }
                    .subscribe-enter-pop { animation: subscribeEnterPop var(--subscribe-enter-ms, 420ms) cubic-bezier(0.34,1.4,0.64,1) both }
                    .subscribe-exit-pop { animation: subscribeExitPop var(--subscribe-exit-ms, 400ms) ease-in both }
                    @media (prefers-reduced-motion: reduce) {
                        .subscribe-enter-fade, .subscribe-exit-fade, .subscribe-enter-slide, .subscribe-exit-slide,
                        .subscribe-enter-zoom, .subscribe-exit-zoom, .subscribe-enter-pop, .subscribe-exit-pop { animation: none !important }
                    }
                `}</style>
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

                {showAvatar ? (
                    <Layer
                        offset={layers.avatar}
                        motionClass={motionClass}
                        enterMs={enterMs}
                        exitMs={exitMs}
                        spinKey={`${spinKey}-avatar`}
                    >
                        <img
                            src={avatarUrl}
                            alt=""
                            className={`${avatarSizeClass(
                                urlConfig.avatarSize,
                                urlConfig.reactionMode === 'image' ? 'hud' : 'fallback'
                            )} ${avatarShapeClass(urlConfig.avatarShape)} object-cover ring-2 ring-white/20`}
                            referrerPolicy="no-referrer"
                        />
                    </Layer>
                ) : null}

                {urlConfig.reactionMode === 'image' &&
                (display.reactionImageUrl || urlConfig.imageUrl)?.trim() ? (
                    <Layer
                        offset={layers.image}
                        motionClass={motionClass}
                        enterMs={enterMs}
                        exitMs={exitMs}
                        spinKey={`${spinKey}-image`}
                    >
                        <img
                            src={(display.reactionImageUrl || urlConfig.imageUrl).trim()}
                            alt=""
                            className="max-h-[min(70vh,28rem)] max-w-full object-contain"
                        />
                    </Layer>
                ) : null}

                {urlConfig.reactionMode === 'message' || urlConfig.messageTemplate.trim() ? (
                    <Layer
                        offset={layers.text}
                        motionClass={motionClass}
                        enterMs={enterMs}
                        exitMs={exitMs}
                        spinKey={`${spinKey}-text`}
                    >
                        {urlConfig.reactionMode === 'message' ? (
                            <div
                                className="flex w-[min(100vw-2rem,32rem)] flex-col items-center text-center"
                                role="status"
                                style={{
                                    ...alertFrameBoxStyle(
                                        urlConfig,
                                        bannerPalette.borderRgba,
                                        resolvedCardBg
                                    ),
                                    color: resolvedTextColor || '#fff'
                                }}
                            >
                                {badges.length > 0 ? (
                                    <div className="mb-2 flex flex-wrap items-center justify-center gap-1.5">
                                        {badges.map((label) => (
                                            <span
                                                key={label}
                                                className="rounded-full border px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wide"
                                                style={{
                                                    borderColor: bannerPalette.borderRgba,
                                                    backgroundColor: `color-mix(in srgb, ${bannerPalette.primaryHex} 28%, transparent)`,
                                                    color: '#fff'
                                                }}
                                            >
                                                {label}
                                            </span>
                                        ))}
                                    </div>
                                ) : null}
                                <p className="leading-snug" style={textStyle}>
                                    {renderVars(messageParts)}
                                </p>
                            </div>
                        ) : (
                            <p
                                className="max-w-[min(100vw-2rem,32rem)] px-2 text-center leading-snug"
                                style={{
                                    ...textStyle,
                                    color: resolvedTextColor || '#fff'
                                }}
                            >
                                {renderVars(
                                    parseSubscribeMessageParts(
                                        urlConfig.messageTemplate,
                                        messageVars
                                    )
                                )}
                            </p>
                        )}
                    </Layer>
                ) : null}
            </div>
        </OverlayAppearanceRoot>
    );
}
