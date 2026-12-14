import type { FollowAlertOverlayState } from '@/features/overlay/lib/types';
import {
    followTextDecorStyle,
    normalizeBitsFontFamily,
    normalizeBitsFontSize,
    normalizeFollowOverlayColor,
    parseFollowMessageParts,
    resolveFollowLayerOffsets,
    type FollowAlertUrlConfig
} from '@/features/alerts/lib/followAlertUrl';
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
import { OverlayAppearanceRoot } from '@/features/overlay/components/OverlayAppearanceRoot';
import { OverlayConnectionBanners } from '@/features/overlay/components/OverlayConnectionBanners';
import { isTwitchCdnAvatarUrl } from '@/features/overlay/apps/bitsRoulette/bitsRouletteOverlayHelpers';
import type { BitsLayoutOffset } from '@/features/alerts/lib/bitsRouletteTypes';
import type { CSSProperties, ReactNode } from 'react';

type FollowAlertReactionViewProps = {
    display: FollowAlertOverlayState;
    urlConfig: FollowAlertUrlConfig;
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
                    ['--follow-enter-ms' as string]: `${enterMs}ms`,
                    ['--follow-exit-ms' as string]: `${exitMs}ms`
                }}
            >
                {children}
            </div>
        </div>
    );
}

export function FollowAlertReactionView({
    display,
    urlConfig,
    phase,
    connected,
    stale,
    unauthorized,
    retrying,
    onRetry
}: FollowAlertReactionViewProps) {
    const lastFollow = display.lastFollow!;
    const urlColor = safeOverlayUrlColor();
    const bannerPalette = resolveWheelPalette(urlColor);
    const messageVars = {
        name: lastFollow.userName || lastFollow.userLogin || '',
        user: lastFollow.userLogin || lastFollow.userName || '',
        count: lastFollow.followerCount
    };
    const activeMessage =
        display.reactionMessageTemplate || urlConfig.messageTemplate || '';
    const messageParts =
        urlConfig.reactionMode === 'message'
            ? parseFollowMessageParts(activeMessage, messageVars)
            : [];
    const layers = resolveFollowLayerOffsets(urlConfig);
    const fontSize = normalizeBitsFontSize(urlConfig.fontSize);
    const fontFamily = normalizeBitsFontFamily(urlConfig.fontFamily);
    const textStyle: CSSProperties = {
        ...bitsFontFamilyStyle(fontFamily),
        ...bitsFontSizeStyle(fontSize),
        ...followTextDecorStyle(urlConfig)
    };
    const varWeightClass = urlConfig.textBold !== false ? 'font-extrabold' : 'font-normal';
    const textColor = normalizeFollowOverlayColor(urlConfig.textColor);
    const cardBg = normalizeFollowOverlayColor(urlConfig.cardBg);
    const frameless = urlConfig.frameShape === 'none';
    const enterMs = animDurationMs(urlConfig.animSpeed, 'enter');
    const exitMs = animDurationMs(urlConfig.animSpeed, 'exit');
    const motionClass =
        phase === 'leave'
            ? animClassName(urlConfig.exitAnim, 'exit', 'follow')
            : animClassName(urlConfig.enterAnim, 'enter', 'follow');
    const avatarUrl = lastFollow.avatarUrl;
    const showAvatar = urlConfig.showAvatar && Boolean(avatarUrl && isTwitchCdnAvatarUrl(avatarUrl));
    const spinKey = display.spinSeq || 'follow-react';

    const resolvedTextColor = textColor === 'auto' ? undefined : textColor;
    const resolvedCardBg = frameless
        ? 'transparent'
        : cardBg === 'auto'
          ? urlConfig.cardStyle === 'solid'
              ? `color-mix(in srgb, ${bannerPalette.primaryHex} 38%, #0a0a0f 62%)`
              : `color-mix(in srgb, ${bannerPalette.primaryHex} 14%, rgba(10,10,15,0.72))`
          : cardBg;

    const renderVars = (parts: ReturnType<typeof parseFollowMessageParts>) =>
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
                    @keyframes followEnterFade { from { opacity: 0 } to { opacity: 1 } }
                    @keyframes followExitFade { from { opacity: 1 } to { opacity: 0 } }
                    @keyframes followEnterSlide { from { opacity: 0; transform: translateX(40px) } to { opacity: 1; transform: none } }
                    @keyframes followExitSlide { from { opacity: 1; transform: none } to { opacity: 0; transform: translateX(-40px) } }
                    @keyframes followEnterZoom { from { opacity: 0; transform: scale(0.92) } to { opacity: 1; transform: none } }
                    @keyframes followExitZoom { from { opacity: 1; transform: none } to { opacity: 0; transform: scale(0.94) } }
                    @keyframes followEnterPop { from { opacity: 0; transform: scale(0.84) } to { opacity: 1; transform: none } }
                    @keyframes followExitPop { from { opacity: 1; transform: none } to { opacity: 0; transform: scale(1.06) } }
                    .follow-enter-fade { animation: followEnterFade var(--follow-enter-ms, 420ms) ease-out both }
                    .follow-exit-fade { animation: followExitFade var(--follow-exit-ms, 400ms) ease-in both }
                    .follow-enter-slide { animation: followEnterSlide var(--follow-enter-ms, 420ms) cubic-bezier(0.22,1,0.36,1) both }
                    .follow-exit-slide { animation: followExitSlide var(--follow-exit-ms, 400ms) ease-in both }
                    .follow-enter-zoom { animation: followEnterZoom var(--follow-enter-ms, 420ms) cubic-bezier(0.22,1,0.36,1) both }
                    .follow-exit-zoom { animation: followExitZoom var(--follow-exit-ms, 400ms) ease-in both }
                    .follow-enter-pop { animation: followEnterPop var(--follow-enter-ms, 420ms) cubic-bezier(0.34,1.4,0.64,1) both }
                    .follow-exit-pop { animation: followExitPop var(--follow-exit-ms, 400ms) ease-in both }
                    @media (prefers-reduced-motion: reduce) {
                        .follow-enter-fade, .follow-exit-fade, .follow-enter-slide, .follow-exit-slide,
                        .follow-enter-zoom, .follow-exit-zoom, .follow-enter-pop, .follow-exit-pop { animation: none !important }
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
                                    padding: frameless ? '4px' : '16px 20px',
                                    borderStyle: frameless || urlConfig.borderWidth <= 0 ? 'none' : 'solid',
                                    borderWidth: frameless ? 0 : urlConfig.borderWidth,
                                    borderRadius: frameless
                                        ? 0
                                        : urlConfig.frameShape === 'pill'
                                          ? 999
                                          : urlConfig.radiusPx,
                                    borderColor: frameless ? 'transparent' : bannerPalette.borderRgba,
                                    backgroundColor: resolvedCardBg,
                                    opacity: frameless ? 1 : urlConfig.frameOpacity / 100,
                                    backdropFilter:
                                        !frameless && urlConfig.blurPx > 0
                                            ? `blur(${urlConfig.blurPx}px)`
                                            : undefined,
                                    boxShadow:
                                        !frameless && urlConfig.cardStyle === 'solid'
                                            ? `0 8px 24px color-mix(in srgb, ${bannerPalette.primaryHex} 26%, transparent)`
                                            : undefined,
                                    color: resolvedTextColor || '#fff'
                                }}
                            >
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
                                    parseFollowMessageParts(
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
