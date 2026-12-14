import type { RaidAlertOverlayState } from '@/features/overlay/lib/types';
import {
    raidTextDecorStyle,
    normalizeBitsFontFamily,
    normalizeBitsFontSize,
    normalizeRaidOverlayColor,
    parseRaidMessageParts,
    resolveRaidLayerOffsets,
    type RaidAlertUrlConfig
} from '@/features/alerts/lib/raidAlertUrl';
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

type RaidAlertReactionViewProps = {
    display: RaidAlertOverlayState;
    urlConfig: RaidAlertUrlConfig;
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
                    ['--raid-enter-ms' as string]: `${enterMs}ms`,
                    ['--raid-exit-ms' as string]: `${exitMs}ms`
                }}
            >
                {children}
            </div>
        </div>
    );
}

export function RaidAlertReactionView({
    display,
    urlConfig,
    phase,
    connected,
    stale,
    unauthorized,
    retrying,
    onRetry
}: RaidAlertReactionViewProps) {
    const lastRaid = display.lastRaid!;
    const urlColor = safeOverlayUrlColor();
    const bannerPalette = resolveWheelPalette(urlColor);
    const messageVars = {
        name: lastRaid.userName || lastRaid.userLogin || '',
        user: lastRaid.userLogin || lastRaid.userName || '',
        viewers: lastRaid.viewers
    };
    const activeMessage =
        display.reactionMessageTemplate || urlConfig.messageTemplate || '';
    const messageParts =
        urlConfig.reactionMode === 'message'
            ? parseRaidMessageParts(activeMessage, messageVars)
            : [];
    const layers = resolveRaidLayerOffsets(urlConfig);
    const fontSize = normalizeBitsFontSize(urlConfig.fontSize);
    const fontFamily = normalizeBitsFontFamily(urlConfig.fontFamily);
    const textStyle: CSSProperties = {
        ...bitsFontFamilyStyle(fontFamily),
        ...bitsFontSizeStyle(fontSize),
        ...raidTextDecorStyle(urlConfig),
        ...alertTextChromeStyle(urlConfig)
    };
    const varWeightClass = urlConfig.textBold !== false ? 'font-extrabold' : 'font-normal';
    const textColor = normalizeRaidOverlayColor(urlConfig.textColor);
    const cardBg = normalizeRaidOverlayColor(urlConfig.cardBg);
    const frameless = urlConfig.frameShape === 'none';
    const enterMs = animDurationMs(urlConfig.animSpeed, 'enter');
    const exitMs = animDurationMs(urlConfig.animSpeed, 'exit');
    const motionClass =
        phase === 'leave'
            ? animClassName(urlConfig.exitAnim, 'exit', 'raid')
            : animClassName(urlConfig.enterAnim, 'enter', 'raid');
    const avatarUrl = lastRaid.avatarUrl;
    const showAvatar = urlConfig.showAvatar && Boolean(avatarUrl && isTwitchCdnAvatarUrl(avatarUrl));
    const spinKey = display.spinSeq || 'raid-react';
    const viewersBadge =
        urlConfig.showViewersBadge !== false &&
        typeof lastRaid.viewers === 'number' &&
        lastRaid.viewers >= 0
            ? `${lastRaid.viewers}`
            : null;

    const resolvedTextColor = textColor === 'auto' ? undefined : textColor;
    const resolvedCardBg = frameless
        ? 'transparent'
        : cardBg === 'auto'
          ? urlConfig.cardStyle === 'solid'
              ? `color-mix(in srgb, ${bannerPalette.primaryHex} 38%, #0a0a0f 62%)`
              : `color-mix(in srgb, ${bannerPalette.primaryHex} 14%, rgba(10,10,15,0.72))`
          : cardBg;

    const renderVars = (parts: ReturnType<typeof parseRaidMessageParts>) =>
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
                    @keyframes raidEnterFade { from { opacity: 0 } to { opacity: 1 } }
                    @keyframes raidExitFade { from { opacity: 1 } to { opacity: 0 } }
                    @keyframes raidEnterSlide { from { opacity: 0; transform: translateX(40px) } to { opacity: 1; transform: none } }
                    @keyframes raidExitSlide { from { opacity: 1; transform: none } to { opacity: 0; transform: translateX(-40px) } }
                    @keyframes raidEnterZoom { from { opacity: 0; transform: scale(0.92) } to { opacity: 1; transform: none } }
                    @keyframes raidExitZoom { from { opacity: 1; transform: none } to { opacity: 0; transform: scale(0.94) } }
                    @keyframes raidEnterPop { from { opacity: 0; transform: scale(0.84) } to { opacity: 1; transform: none } }
                    @keyframes raidExitPop { from { opacity: 1; transform: none } to { opacity: 0; transform: scale(1.06) } }
                    .raid-enter-fade { animation: raidEnterFade var(--raid-enter-ms, 420ms) ease-out both }
                    .raid-exit-fade { animation: raidExitFade var(--raid-exit-ms, 400ms) ease-in both }
                    .raid-enter-slide { animation: raidEnterSlide var(--raid-enter-ms, 420ms) cubic-bezier(0.22,1,0.36,1) both }
                    .raid-exit-slide { animation: raidExitSlide var(--raid-exit-ms, 400ms) ease-in both }
                    .raid-enter-zoom { animation: raidEnterZoom var(--raid-enter-ms, 420ms) cubic-bezier(0.22,1,0.36,1) both }
                    .raid-exit-zoom { animation: raidExitZoom var(--raid-exit-ms, 400ms) ease-in both }
                    .raid-enter-pop { animation: raidEnterPop var(--raid-enter-ms, 420ms) cubic-bezier(0.34,1.4,0.64,1) both }
                    .raid-exit-pop { animation: raidExitPop var(--raid-exit-ms, 400ms) ease-in both }
                    @media (prefers-reduced-motion: reduce) {
                        .raid-enter-fade, .raid-exit-fade, .raid-enter-slide, .raid-exit-slide,
                        .raid-enter-zoom, .raid-exit-zoom, .raid-enter-pop, .raid-exit-pop { animation: none !important }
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
                                {viewersBadge ? (
                                    <div className="mb-2 flex flex-wrap items-center justify-center gap-1.5">
                                        <span
                                            className="rounded-full border px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wide"
                                            style={{
                                                borderColor: bannerPalette.borderRgba,
                                                backgroundColor: `color-mix(in srgb, ${bannerPalette.primaryHex} 28%, transparent)`,
                                                color: '#fff'
                                            }}
                                        >
                                            {viewersBadge} viewers
                                        </span>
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
                                    parseRaidMessageParts(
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
