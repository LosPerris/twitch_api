import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useOverlayMirror } from '@/features/overlay/hooks/useOverlayMirror';
import { useShoutoutOverlayVisible } from '@/features/overlay/hooks/useOverlayVisibilityClock';
import { OverlayConnectionBanners } from '@/features/overlay/components/OverlayConnectionBanners';
import { OverlaySessionGate } from '@/features/overlay/components/OverlaySessionGate';
import { OverlaySessionProvider } from '@/features/overlay/components/OverlaySessionProvider';
import { OverlayAppearanceRoot } from '@/features/overlay/components/OverlayAppearanceRoot';
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary';
import type { ShoutoutOverlayState } from '@/features/overlay/lib/types';
import type { Session } from '@/core/config/config';
import { I18nProvider, useTranslation } from '@/core/i18n/I18nContext';
import {
    fillShoutoutMessage,
    resolveHudOffset,
    DEFAULT_LOGO_OFFSET,
    DEFAULT_NAME_OFFSET,
    DEFAULT_MESSAGE_OFFSET,
    DEFAULT_BOX_ART_OFFSET,
    clampScalePercent,
    clampExitDelaySec,
    parseAnim,
    parseAnimSpeed,
    parseAvatarSize,
    parseAvatarShape,
    parseFontSize,
    parseFrameAlign,
    parseFrameStyle,
    parseCornerRadius,
    twitchGameBoxArtUrl,
    frameAlignClass,
    cornerRadiusClass,
    animDurationMs,
    animClassName
} from '@/features/commands/lib/shoutoutOverlayPrefs';
import { ShoutoutHudLayers } from '@/features/commands/components/ShoutoutHudLayers';
import { ShoutoutFallbackStage } from '@/features/commands/components/ShoutoutFallbackStage';

function isTwitchCdnAvatarUrl(url: string): boolean {
    try {
        const parsed = new URL(url);
        return (
            parsed.protocol === 'https:' &&
            (parsed.hostname === 'static-cdn.jtvnw.net' || parsed.hostname.endsWith('.jtvnw.net'))
        );
    } catch {
        return false;
    }
}

function isTrustedClipVideoUrl(url: string): boolean {
    try {
        const parsed = new URL(url);
        if (parsed.protocol !== 'https:') return false;
        const host = parsed.hostname.toLowerCase();
        if (
            !host.endsWith('.twitch.tv') &&
            !host.endsWith('.jtvnw.net') &&
            !host.endsWith('.twitchcdn.net') &&
            !host.endsWith('.cloudfront.net')
        ) {
            return false;
        }
        const path = parsed.pathname.toLowerCase();
        return path.endsWith('.mp4') || path.includes('.mp4');
    } catch {
        return false;
    }
}

function OverlayShoutoutContent({ session }: { session: Session }) {
    const { state, connected, stale, unauthorized, retrying, retry } = useOverlayMirror(
        'shoutout',
        session
    );
    const shoutoutState = state as ShoutoutOverlayState;
    const visible = useShoutoutOverlayVisible(shoutoutState);
    const last = shoutoutState.lastShoutout;
    const videoRef = useRef<HTMLVideoElement>(null);
    const [leaving, setLeaving] = useState(false);

    const videoUrl =
        last?.videoUrl && isTrustedClipVideoUrl(last.videoUrl) ? last.videoUrl : null;
    const avatarUrl =
        last?.avatarUrl && isTwitchCdnAvatarUrl(last.avatarUrl) ? last.avatarUrl : null;
    const boxArtUrl = useMemo(() => {
        if (shoutoutState.showBoxArt === false) return null;
        const url = twitchGameBoxArtUrl(last?.gameId, 144, 192);
        return url && isTwitchCdnAvatarUrl(url) ? url : null;
    }, [last?.gameId, shoutoutState.showBoxArt]);

    const accent =
        shoutoutState.accentColor && shoutoutState.accentColor !== 'auto'
            ? shoutoutState.accentColor
            : '#a855f7';

    const volumePct = shoutoutState.volume ?? 80;
    const videoMuted = volumePct <= 0;

    const messageText = useMemo(() => {
        if (!last || shoutoutState.showMessage === false) return '';
        const raw = typeof shoutoutState.message === 'string' ? shoutoutState.message : '';
        if (!raw.trim()) return '';
        return fillShoutoutMessage(raw, {
            user: last.displayName || last.login,
            game: last.gameName || ''
        });
    }, [last, shoutoutState.message, shoutoutState.showMessage]);

    const enterAnim = parseAnim(shoutoutState.enterAnim, 'slide');
    const exitAnim = parseAnim(shoutoutState.exitAnim, 'fade');
    const animSpeed = parseAnimSpeed(shoutoutState.animSpeed);
    const enterMs = animDurationMs(animSpeed, 'enter');
    const exitMs = animDurationMs(animSpeed, 'exit');

    useEffect(() => {
        setLeaving(false);
    }, [last?.id]);

    useEffect(() => {
        if (!visible || !last) return;
        const base =
            typeof last.durationMs === 'number' && last.durationMs > 0 ? last.durationMs : 30_000;
        const exitDelayMs = clampExitDelaySec(shoutoutState.exitDelaySec) * 1000;
        const leaveAt = Math.max(0, base + exitDelayMs - exitMs);
        const t = window.setTimeout(() => setLeaving(true), leaveAt);
        return () => window.clearTimeout(t);
    }, [visible, last?.id, last?.durationMs, shoutoutState.exitDelaySec, exitMs]);

    useEffect(() => {
        const el = videoRef.current;
        if (!visible || !videoUrl || !el) return;

        let cancelled = false;
        const vol = Math.min(1, Math.max(0, volumePct / 100));
        el.muted = true;
        el.volume = vol;
        const tryPlay = async () => {
            try {
                await el.play();
                if (cancelled) return;
                if (vol > 0) {
                    el.muted = false;
                    el.volume = vol;
                } else {
                    el.muted = true;
                }
            } catch {
                try {
                    el.muted = true;
                    await el.play();
                } catch {
                    /* sin autoplay */
                }
            }
        };
        void tryPlay();
        return () => {
            cancelled = true;
            el.pause();
        };
    }, [visible, videoUrl, last?.id, volumePct]);

    if (!visible || !last) {
        return <div className="min-h-screen" aria-hidden />;
    }

    const animClass = leaving
        ? animClassName(exitAnim, 'exit')
        : animClassName(enterAnim, 'enter');
    const scale = clampScalePercent(shoutoutState.scalePercent);
    const avatarSize = parseAvatarSize(shoutoutState.avatarSize);
    const avatarShape = parseAvatarShape(shoutoutState.avatarShape);
    const fontSize = parseFontSize(shoutoutState.fontSize);
    const frameAlign = parseFrameAlign(shoutoutState.frameAlign);
    const frameStyle = parseFrameStyle(shoutoutState.frameStyle);
    const cornerRadius = parseCornerRadius(shoutoutState.cornerRadius);
    const radiusClass = cornerRadiusClass(cornerRadius, frameStyle);
    const showShadow = frameStyle === 'card' && shoutoutState.shadow !== false;
    const showProgress = shoutoutState.showProgress !== false;
    const isBleed = frameStyle === 'bleed';
    const logoOffset = resolveHudOffset(
        shoutoutState.logoOffset,
        shoutoutState.logoPosition ?? shoutoutState.hudPosition,
        'tl',
        DEFAULT_LOGO_OFFSET
    );
    const nameOffset = resolveHudOffset(
        shoutoutState.nameOffset,
        shoutoutState.namePosition ?? shoutoutState.hudPosition,
        'tl',
        DEFAULT_NAME_OFFSET
    );
    const messageOffset = resolveHudOffset(
        shoutoutState.messageOffset,
        shoutoutState.messagePosition ?? shoutoutState.hudPosition,
        'tl',
        DEFAULT_MESSAGE_OFFSET
    );
    const boxArtOffset = resolveHudOffset(
        shoutoutState.boxArtOffset,
        shoutoutState.boxArtPosition ?? 'br',
        'br',
        DEFAULT_BOX_ART_OFFSET
    );
    const boxArtSize = parseAvatarSize(shoutoutState.boxArtSize);
    const progressMs =
        (typeof last.durationMs === 'number' && last.durationMs > 0 ? last.durationMs : 30_000) +
        clampExitDelaySec(shoutoutState.exitDelaySec) * 1000;

    const frameShell = [
        'relative overflow-hidden bg-black/80',
        radiusClass,
        !isBleed ? 'border' : '',
        showShadow ? 'shadow-[0_20px_60px_rgba(0,0,0,0.55)]' : '',
        animClass
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <OverlayAppearanceRoot>
            <OverlayConnectionBanners
                connected={connected}
                stale={stale}
                unauthorized={unauthorized}
                retrying={retrying}
                onRetry={retry}
            />
            <style>{`
                @keyframes soEnterFade { from { opacity: 0 } to { opacity: 1 } }
                @keyframes soExitFade { from { opacity: 1 } to { opacity: 0 } }
                @keyframes soEnterSlide { from { opacity: 0; transform: translateX(40px) } to { opacity: 1; transform: none } }
                @keyframes soExitSlide { from { opacity: 1; transform: none } to { opacity: 0; transform: translateX(-40px) } }
                @keyframes soEnterZoom { from { opacity: 0; transform: scale(0.92) } to { opacity: 1; transform: none } }
                @keyframes soExitZoom { from { opacity: 1; transform: none } to { opacity: 0; transform: scale(0.94) } }
                @keyframes soEnterPop { from { opacity: 0; transform: scale(0.84) } to { opacity: 1; transform: none } }
                @keyframes soExitPop { from { opacity: 1; transform: none } to { opacity: 0; transform: scale(1.06) } }
                @keyframes soProgress { from { transform: scaleX(0) } to { transform: scaleX(1) } }
                .so-enter-fade { animation: soEnterFade var(--so-enter-ms, 420ms) ease-out both }
                .so-exit-fade { animation: soExitFade var(--so-exit-ms, 400ms) ease-in both }
                .so-enter-slide { animation: soEnterSlide var(--so-enter-ms, 420ms) cubic-bezier(0.22,1,0.36,1) both }
                .so-exit-slide { animation: soExitSlide var(--so-exit-ms, 400ms) ease-in both }
                .so-enter-zoom { animation: soEnterZoom var(--so-enter-ms, 420ms) cubic-bezier(0.22,1,0.36,1) both }
                .so-exit-zoom { animation: soExitZoom var(--so-exit-ms, 400ms) ease-in both }
                .so-enter-pop { animation: soEnterPop var(--so-enter-ms, 420ms) cubic-bezier(0.34,1.4,0.64,1) both }
                .so-exit-pop { animation: soExitPop var(--so-exit-ms, 400ms) ease-in both }
            `}</style>
            <div
                className={`flex min-h-screen p-4 ${frameAlignClass(frameAlign)}`}
                style={
                    {
                        '--so-enter-ms': `${enterMs}ms`,
                        '--so-exit-ms': `${exitMs}ms`
                    } as CSSProperties
                }
            >
                <div
                    className={frameShell}
                    style={{
                        borderColor: isBleed ? 'transparent' : `${accent}55`,
                        width: isBleed ? '100%' : `${scale}%`,
                        maxWidth: isBleed ? '100%' : scale >= 100 ? 920 : `${Math.round(9.2 * scale)}px`
                    }}
                >
                    {videoUrl ? (
                        <>
                            <ShoutoutHudLayers
                                accent={accent}
                                nameColor={shoutoutState.nameColor}
                                gameColor={shoutoutState.gameColor}
                                messageTextColor={shoutoutState.messageTextColor}
                                chipColor={shoutoutState.chipColor}
                                messageBgColor={shoutoutState.messageBgColor}
                                displayName={last.displayName || last.login}
                                gameName={last.gameName}
                                message={messageText}
                                avatarUrl={avatarUrl}
                                boxArtUrl={boxArtUrl}
                                showLogo={shoutoutState.showLogo !== false}
                                showGame={shoutoutState.showGame !== false}
                                showBoxArt={shoutoutState.showBoxArt !== false}
                                showMessage={shoutoutState.showMessage !== false}
                                logoOffset={logoOffset}
                                nameOffset={nameOffset}
                                messageOffset={messageOffset}
                                boxArtOffset={boxArtOffset}
                                boxArtSize={boxArtSize}
                                avatarSize={avatarSize}
                                avatarShape={avatarShape}
                                fontSize={fontSize}
                                hudOpacity={shoutoutState.hudOpacity}
                            />
                            <div className="aspect-video w-full bg-black">
                                <video
                                    key={last.id}
                                    ref={videoRef}
                                    src={videoUrl}
                                    className="h-full w-full object-contain"
                                    autoPlay
                                    playsInline
                                    muted={videoMuted}
                                    preload="auto"
                                    controls={false}
                                    disablePictureInPicture
                                />
                            </div>
                        </>
                    ) : (
                        <div className="relative aspect-video w-full">
                            <ShoutoutFallbackStage
                                accent={accent}
                                nameColor={shoutoutState.nameColor}
                                gameColor={shoutoutState.gameColor}
                                messageTextColor={shoutoutState.messageTextColor}
                                chipColor={shoutoutState.chipColor}
                                messageBgColor={shoutoutState.messageBgColor}
                                displayName={last.displayName || last.login}
                                gameName={last.gameName}
                                message={messageText}
                                avatarUrl={avatarUrl}
                                boxArtUrl={boxArtUrl}
                                showLogo={shoutoutState.showLogo !== false}
                                showGame={shoutoutState.showGame !== false}
                                showBoxArt={shoutoutState.showBoxArt !== false}
                                showMessage={shoutoutState.showMessage !== false}
                                boxArtSize={boxArtSize}
                                avatarSize={avatarSize}
                                avatarShape={avatarShape}
                                fontSize={fontSize}
                                hudOpacity={shoutoutState.hudOpacity}
                            />
                        </div>
                    )}
                    {showProgress ? (
                        <div className="absolute inset-x-0 bottom-0 z-10 h-0.5 bg-white/10">
                            <div
                                key={`prog-${last.id}-${videoUrl ? 'clip' : 'fallback'}`}
                                className="h-full origin-left"
                                style={{
                                    width: '100%',
                                    backgroundColor: accent,
                                    animation: `soProgress ${progressMs}ms linear both`
                                }}
                            />
                        </div>
                    ) : null}
                </div>
            </div>
        </OverlayAppearanceRoot>
    );
}

function OverlayShoutoutApp() {
    return (
        <OverlaySessionGate>
            {(session) => <OverlayShoutoutContent session={session} />}
        </OverlaySessionGate>
    );
}

function OverlayShoutoutBoundary() {
    const { t } = useTranslation();
    return (
        <ErrorBoundary
            title={t.overlay.apps.shoutoutErrorTitle}
            retryLabel={t.common.retry}
            hint={t.common.errorBoundary.hint}
            hintDev={t.common.errorBoundary.hintDev}
        >
            <OverlayShoutoutApp />
        </ErrorBoundary>
    );
}

export function OverlayShoutoutRoot() {
    return (
        <I18nProvider>
            <OverlaySessionProvider requireAuth>
                <OverlayShoutoutBoundary />
            </OverlaySessionProvider>
        </I18nProvider>
    );
}
