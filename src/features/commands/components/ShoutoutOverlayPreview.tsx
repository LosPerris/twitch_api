import {
    useCallback,
    useEffect,
    useRef,
    useState,
    type CSSProperties,
    type PointerEvent as ReactPointerEvent
} from 'react';
import { RotateCcw } from 'lucide-react';
import type { ShoutoutHudOffset, ShoutoutOverlayState } from '@/features/overlay/lib/types';
import {
    fillShoutoutMessage,
    clampScalePercent,
    twitchGameBoxArtUrl,
    SHOUTOUT_PREVIEW_GAME_ID,
    parseAnim,
    parseAnimSpeed,
    parseAvatarSize,
    parseAvatarShape,
    parseFontSize,
    parseFrameAlign,
    parseFrameStyle,
    parseCornerRadius,
    resolveHudOffset,
    snapHudOffset,
    clampHudAxis,
    DEFAULT_LOGO_OFFSET,
    DEFAULT_NAME_OFFSET,
    DEFAULT_MESSAGE_OFFSET,
    DEFAULT_BOX_ART_OFFSET,
    HUD_SNAP_GUIDES,
    frameAlignClass,
    cornerRadiusClass,
    avatarShapeClass,
    animDurationMs,
    animClassName,
    type ShoutoutAnimMode
} from '@/features/commands/lib/shoutoutOverlayPrefs';
import {
    ShoutoutHudLayers,
    type ShoutoutHudLayerId
} from '@/features/commands/components/ShoutoutHudLayers';
import { btnSecondary } from '@/core/utils/tw';
import { staticPath } from '@/core/config/paths';

/** Clip de ejemplo local (muted loop) para la vista previa del panel. */
const SAMPLE_CLIP_VIDEO = '/overlays/shoutout-preview.mp4';
/** Icono LosPerris — solo preview del panel (OBS usa el avatar real del canal). */
const PREVIEW_BRAND_ICON = staticPath('/img/logo.png');
/** Box art Just Chatting — CDN Twitch directo (sin pasar por nuestro API). */
const PREVIEW_BOX_ART = twitchGameBoxArtUrl(SHOUTOUT_PREVIEW_GAME_ID, 144, 192);

const OFFSET_KEYS: Record<
    ShoutoutHudLayerId,
    'logoOffset' | 'nameOffset' | 'messageOffset' | 'boxArtOffset'
> = {
    logo: 'logoOffset',
    name: 'nameOffset',
    message: 'messageOffset',
    boxart: 'boxArtOffset'
};

const PREVIEW_CSS = `
@keyframes soPrevEnterFade { from { opacity: 0 } to { opacity: 1 } }
@keyframes soPrevExitFade { from { opacity: 1 } to { opacity: 0 } }
@keyframes soPrevEnterSlide { from { opacity: 0; transform: translateX(36px) } to { opacity: 1; transform: none } }
@keyframes soPrevExitSlide { from { opacity: 1; transform: none } to { opacity: 0; transform: translateX(-36px) } }
@keyframes soPrevEnterZoom { from { opacity: 0; transform: scale(0.92) } to { opacity: 1; transform: none } }
@keyframes soPrevExitZoom { from { opacity: 1; transform: none } to { opacity: 0; transform: scale(0.94) } }
@keyframes soPrevEnterPop { from { opacity: 0; transform: scale(0.84) } to { opacity: 1; transform: none } }
@keyframes soPrevExitPop { from { opacity: 1; transform: none } to { opacity: 0; transform: scale(1.06) } }
@keyframes soPrevProgress { from { transform: scaleX(0) } to { transform: scaleX(1) } }
.so-prev-enter-fade { animation: soPrevEnterFade var(--so-prev-enter-ms, 420ms) ease-out both }
.so-prev-exit-fade { animation: soPrevExitFade var(--so-prev-exit-ms, 400ms) ease-in both }
.so-prev-enter-slide { animation: soPrevEnterSlide var(--so-prev-enter-ms, 420ms) cubic-bezier(0.22,1,0.36,1) both }
.so-prev-exit-slide { animation: soPrevExitSlide var(--so-prev-exit-ms, 400ms) ease-in both }
.so-prev-enter-zoom { animation: soPrevEnterZoom var(--so-prev-enter-ms, 420ms) cubic-bezier(0.22,1,0.36,1) both }
.so-prev-exit-zoom { animation: soPrevExitZoom var(--so-prev-exit-ms, 400ms) ease-in both }
.so-prev-enter-pop { animation: soPrevEnterPop var(--so-prev-enter-ms, 420ms) cubic-bezier(0.34,1.4,0.64,1) both }
.so-prev-exit-pop { animation: soPrevExitPop var(--so-prev-exit-ms, 400ms) ease-in both }
`;

function previewAnimClass(mode: ShoutoutAnimMode, phase: 'enter' | 'exit'): string {
    return animClassName(mode, phase, 'so-prev');
}

type PreviewMode = 'clip' | 'fallback';

interface ShoutoutOverlayPreviewProps {
    overlay: ShoutoutOverlayState;
    userLabel: string;
    gameLabel: string;
    replayLabel: string;
    clipSampleLabel: string;
    fallbackModeLabel: string;
    clipModeLabel: string;
    fallbackAvatarLabel: string;
    fallbackNoneLabel: string;
    volumeLabel: string;
    /** Opcional: avatar Twitch del usuario; si no, logo LosPerris. */
    avatarUrl?: string;
    /** Permite arrastrar capas en la vista previa. */
    interactive?: boolean;
    patch?: (partial: Partial<ShoutoutOverlayState>, immediate?: boolean) => void;
}

export function ShoutoutOverlayPreview({
    overlay,
    userLabel,
    gameLabel,
    replayLabel,
    fallbackModeLabel,
    clipModeLabel,
    fallbackNoneLabel,
    avatarUrl,
    interactive = false,
    patch
}: ShoutoutOverlayPreviewProps) {
    const user = userLabel.trim() || 'streamer';
    const accent =
        overlay.accentColor && overlay.accentColor !== 'auto' ? overlay.accentColor : '#a855f7';
    const messageRaw = typeof overlay.message === 'string' ? overlay.message : '';
    const message = messageRaw.trim()
        ? fillShoutoutMessage(messageRaw, { user, game: gameLabel })
        : '';
    const scale = clampScalePercent(overlay.scalePercent);
    const avatarSrc = avatarUrl?.trim() || PREVIEW_BRAND_ICON;
    const avatarIsBrand = !avatarUrl?.trim();
    const avatarSize = parseAvatarSize(overlay.avatarSize);
    const avatarShape = parseAvatarShape(overlay.avatarShape);
    const fontSize = parseFontSize(overlay.fontSize);
    const frameAlign = parseFrameAlign(overlay.frameAlign);
    const frameStyle = parseFrameStyle(overlay.frameStyle);
    const cornerRadius = parseCornerRadius(overlay.cornerRadius);
    const radiusClass = cornerRadiusClass(cornerRadius, frameStyle);
    const isBleed = frameStyle === 'bleed';
    const showShadow = frameStyle === 'card' && overlay.shadow !== false;
    const showBoxArt =
        overlay.showGame !== false && overlay.showBoxArt !== false ? PREVIEW_BOX_ART : null;
    const showProgress = overlay.showProgress !== false;
    const enterAnim = parseAnim(overlay.enterAnim, 'slide');
    const exitAnim = parseAnim(overlay.exitAnim, 'fade');
    const animSpeed = parseAnimSpeed(overlay.animSpeed);
    const enterMs = animDurationMs(animSpeed, 'enter');
    const exitMs = animDurationMs(animSpeed, 'exit');
    const logoOffset = resolveHudOffset(
        overlay.logoOffset,
        overlay.logoPosition ?? overlay.hudPosition,
        'tl',
        DEFAULT_LOGO_OFFSET
    );
    const nameOffset = resolveHudOffset(
        overlay.nameOffset,
        overlay.namePosition ?? overlay.hudPosition,
        'tl',
        DEFAULT_NAME_OFFSET
    );
    const messageOffset = resolveHudOffset(
        overlay.messageOffset,
        overlay.messagePosition ?? overlay.hudPosition,
        'tl',
        DEFAULT_MESSAGE_OFFSET
    );
    const boxArtOffset = resolveHudOffset(
        overlay.boxArtOffset,
        overlay.boxArtPosition ?? 'br',
        'br',
        DEFAULT_BOX_ART_OFFSET
    );
    const boxArtSize = parseAvatarSize(overlay.boxArtSize);

    const [previewMode, setPreviewMode] = useState<PreviewMode>('clip');
    const [phase, setPhase] = useState<'enter' | 'exit'>('enter');
    const [playId, setPlayId] = useState(0);
    const [draggingId, setDraggingId] = useState<ShoutoutHudLayerId | null>(null);
    const [draftOffsets, setDraftOffsets] = useState<Partial<
        Record<ShoutoutHudLayerId, ShoutoutHudOffset>
    >>({});
    const videoRef = useRef<HTMLVideoElement>(null);
    const frameRef = useRef<HTMLDivElement>(null);
    const exitTimer = useRef<number | null>(null);
    const loopTimer = useRef<number | null>(null);
    const dragRef = useRef<{
        id: ShoutoutHudLayerId;
        pointerId: number;
    } | null>(null);

    const clearTimers = () => {
        if (exitTimer.current) window.clearTimeout(exitTimer.current);
        if (loopTimer.current) window.clearTimeout(loopTimer.current);
        exitTimer.current = null;
        loopTimer.current = null;
    };

    const holdWithDelay = 2000 + Math.min(5, Math.max(0, overlay.exitDelaySec || 0)) * 450;

    const runCycle = () => {
        clearTimers();
        setPhase('enter');
        setPlayId((n) => n + 1);
        exitTimer.current = window.setTimeout(() => {
            setPhase('exit');
            loopTimer.current = window.setTimeout(() => {
                setPhase('enter');
                setPlayId((n) => n + 1);
            }, exitMs);
        }, holdWithDelay);
    };

    useEffect(() => {
        if (draggingId) return;
        runCycle();
        return clearTimers;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [
        overlay.enterAnim,
        overlay.exitAnim,
        overlay.animSpeed,
        overlay.showLogo,
        overlay.showGame,
        overlay.showBoxArt,
        overlay.showMessage,
        overlay.showProgress,
        overlay.message,
        overlay.accentColor,
        overlay.logoOffset,
        overlay.nameOffset,
        overlay.messageOffset,
        overlay.boxArtOffset,
        overlay.boxArtSize,
        overlay.scalePercent,
        overlay.exitDelaySec,
        overlay.avatarSize,
        overlay.avatarShape,
        overlay.hudOpacity,
        overlay.fontSize,
        overlay.frameAlign,
        overlay.frameStyle,
        overlay.cornerRadius,
        overlay.shadow,
        previewMode,
        user
    ]);

    useEffect(() => {
        if (overlay.fallback === 'none' && previewMode === 'fallback') {
            setPreviewMode('clip');
        }
    }, [overlay.fallback, previewMode]);

    useEffect(() => {
        const el = videoRef.current;
        if (!el || previewMode !== 'clip') return;
        el.muted = true;
        el.volume = 0;
        const play = () => {
            void el.play().catch(() => {
                /* autoplay bloqueado — muted suele bastar */
            });
        };
        play();
        return () => {
            el.pause();
        };
    }, [playId, previewMode, phase]);

    const pointToOffset = useCallback((clientX: number, clientY: number): ShoutoutHudOffset => {
        const box = frameRef.current?.getBoundingClientRect();
        if (!box || box.width < 1 || box.height < 1) return { x: 50, y: 50 };
        return {
            x: clampHudAxis(((clientX - box.left) / box.width) * 100, 50),
            y: clampHudAxis(((clientY - box.top) / box.height) * 100, 50)
        };
    }, []);

    const onLayerPointerDown = useCallback(
        (id: ShoutoutHudLayerId, event: ReactPointerEvent<HTMLDivElement>) => {
            if (!interactive || !patch || previewMode !== 'clip') return;
            event.preventDefault();
            event.stopPropagation();
            clearTimers();
            setPhase('enter');
            const offset = pointToOffset(event.clientX, event.clientY);
            dragRef.current = { id, pointerId: event.pointerId };
            setDraggingId(id);
            setDraftOffsets({ [id]: offset });
            event.currentTarget.setPointerCapture(event.pointerId);
        },
        [interactive, patch, previewMode, pointToOffset]
    );

    const onFramePointerMove = useCallback(
        (event: ReactPointerEvent<HTMLDivElement>) => {
            const drag = dragRef.current;
            if (!drag || event.pointerId !== drag.pointerId) return;
            setDraftOffsets({ [drag.id]: pointToOffset(event.clientX, event.clientY) });
        },
        [pointToOffset]
    );

    const endDrag = useCallback(
        (event: ReactPointerEvent<HTMLDivElement>) => {
            const drag = dragRef.current;
            if (!drag || event.pointerId !== drag.pointerId) return;
            const raw = pointToOffset(event.clientX, event.clientY);
            const next = snapHudOffset(raw);
            const key = OFFSET_KEYS[drag.id];
            patch?.({ [key]: next }, true);
            dragRef.current = null;
            setDraggingId(null);
            setDraftOffsets({});
            try {
                event.currentTarget.releasePointerCapture(event.pointerId);
            } catch {
                /* already released */
            }
        },
        [patch, pointToOffset]
    );

    const cls = previewAnimClass(phase === 'exit' ? exitAnim : enterAnim, phase);
    const showFallback = previewMode === 'fallback' && overlay.fallback === 'avatar';
    const totalSec = overlay.maxDurationSec + (overlay.exitDelaySec || 0);
    const canDrag = interactive && Boolean(patch) && previewMode === 'clip';

    const frameShell = [
        'relative overflow-hidden bg-black/80',
        radiusClass,
        !isBleed ? 'border' : '',
        showShadow ? 'shadow-[0_16px_48px_rgba(0,0,0,0.55)]' : '',
        draggingId ? '' : cls
    ]
        .filter(Boolean)
        .join(' ');

    const hud = (
        <ShoutoutHudLayers
            compact
            accent={accent}
            displayName={user}
            gameName={gameLabel}
            message={message}
            avatarUrl={avatarSrc}
            boxArtUrl={showBoxArt}
            showLogo={overlay.showLogo !== false}
            showGame={overlay.showGame !== false}
            showBoxArt={overlay.showBoxArt !== false}
            showMessage={overlay.showMessage !== false}
            logoOffset={draftOffsets.logo ?? logoOffset}
            nameOffset={draftOffsets.name ?? nameOffset}
            messageOffset={draftOffsets.message ?? messageOffset}
            boxArtOffset={draftOffsets.boxart ?? boxArtOffset}
            boxArtSize={boxArtSize}
            avatarSize={avatarSize}
            avatarShape={avatarShape}
            fontSize={fontSize}
            hudOpacity={overlay.hudOpacity}
            avatarIsBrand={avatarIsBrand}
            interactive={canDrag}
            draggingId={draggingId}
            onLayerPointerDown={onLayerPointerDown}
        />
    );

    return (
        <div className="flex flex-col gap-3">
            <style>{PREVIEW_CSS}</style>

            <div className="inline-flex h-8 w-full rounded-lg border border-border-subtle bg-bg-secondary p-0.5 text-[0.7rem]">
                <button
                    type="button"
                    onClick={() => setPreviewMode('clip')}
                    className={`flex-1 rounded-md font-medium transition ${
                        previewMode === 'clip'
                            ? 'bg-primary/15 text-primary'
                            : 'text-text-muted hover:text-text-main'
                    }`}
                >
                    {clipModeLabel}
                </button>
                <button
                    type="button"
                    disabled={overlay.fallback === 'none'}
                    onClick={() => setPreviewMode('fallback')}
                    className={`flex-1 rounded-md font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${
                        previewMode === 'fallback'
                            ? 'bg-primary/15 text-primary'
                            : 'text-text-muted hover:text-text-main'
                    }`}
                >
                    {fallbackModeLabel}
                </button>
            </div>

            <div
                className="relative aspect-video w-full overflow-hidden rounded-xl border border-border-subtle bg-[#121216]"
                style={
                    {
                        '--so-prev-enter-ms': `${enterMs}ms`,
                        '--so-prev-exit-ms': `${exitMs}ms`
                    } as CSSProperties
                }
            >
                <div
                    className="absolute inset-0 opacity-[0.35]"
                    style={{
                        backgroundImage:
                            'linear-gradient(45deg, #1a1a20 25%, transparent 25%), linear-gradient(-45deg, #1a1a20 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #1a1a20 75%), linear-gradient(-45deg, transparent 75%, #1a1a20 75%)',
                        backgroundSize: '16px 16px',
                        backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0'
                    }}
                />

                <div className={`absolute inset-0 flex p-3 sm:p-4 ${frameAlignClass(frameAlign)}`}>
                    <div
                        ref={frameRef}
                        key={draggingId ? 'drag' : playId}
                        className={frameShell}
                        style={{
                            borderColor: isBleed ? 'transparent' : `${accent}55`,
                            width: isBleed ? '100%' : `${scale}%`,
                            aspectRatio: '16 / 9'
                        }}
                        onPointerMove={canDrag ? onFramePointerMove : undefined}
                        onPointerUp={canDrag ? endDrag : undefined}
                        onPointerCancel={canDrag ? endDrag : undefined}
                    >
                        {showFallback ? (
                            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gradient-to-b from-[#16161f] to-[#050508]">
                                {overlay.showLogo !== false ? (
                                    <img
                                        src={avatarSrc}
                                        alt=""
                                        className={`h-28 w-28 border-4 ${avatarShapeClass(avatarShape)} ${
                                            avatarIsBrand
                                                ? 'bg-[#1a1a22] object-contain p-1 shadow-lg'
                                                : 'object-cover shadow-lg'
                                        }`}
                                        style={{ borderColor: accent }}
                                        referrerPolicy="no-referrer"
                                    />
                                ) : null}
                                <p className="text-base font-bold text-white">{user}</p>
                                {overlay.showGame !== false ? (
                                    <p className="text-[0.75rem] text-white/70">{gameLabel}</p>
                                ) : null}
                                {showBoxArt ? (
                                    <img
                                        src={showBoxArt}
                                        alt=""
                                        width={144}
                                        height={192}
                                        className="h-[4.5rem] w-[3.25rem] rounded-md object-cover shadow-lg ring-1 ring-white/20"
                                        referrerPolicy="no-referrer"
                                    />
                                ) : null}
                                {overlay.showMessage !== false && message ? (
                                    <p
                                        className="mt-1 max-w-[80%] rounded-lg px-3 py-1.5 text-center text-[0.75rem] font-semibold text-white shadow"
                                        style={{ backgroundColor: `${accent}cc` }}
                                    >
                                        {message}
                                    </p>
                                ) : null}
                            </div>
                        ) : (
                            <>
                                <div className="absolute inset-0 bg-black">
                                    <video
                                        ref={videoRef}
                                        src={SAMPLE_CLIP_VIDEO}
                                        className="h-full w-full object-cover"
                                        muted
                                        loop
                                        playsInline
                                        autoPlay
                                        preload="metadata"
                                    />
                                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/20" />
                                </div>
                                {draggingId ? (
                                    <div className="pointer-events-none absolute inset-0 z-[5]">
                                        {HUD_SNAP_GUIDES.map((g) => (
                                            <span
                                                key={`v-${g}`}
                                                className="absolute top-0 bottom-0 w-px bg-white/25"
                                                style={{ left: `${g}%` }}
                                            />
                                        ))}
                                        {HUD_SNAP_GUIDES.map((g) => (
                                            <span
                                                key={`h-${g}`}
                                                className="absolute left-0 right-0 h-px bg-white/25"
                                                style={{ top: `${g}%` }}
                                            />
                                        ))}
                                    </div>
                                ) : null}
                                {hud}
                                {showProgress && !draggingId ? (
                                    <div className="absolute inset-x-0 bottom-0 h-0.5 bg-white/10">
                                        <div
                                            className="h-full origin-left"
                                            style={{
                                                width: '100%',
                                                backgroundColor: accent,
                                                animation: `soPrevProgress ${holdWithDelay}ms linear both`
                                            }}
                                        />
                                    </div>
                                ) : null}
                            </>
                        )}
                    </div>
                </div>

                {overlay.fallback === 'none' && previewMode === 'clip' ? (
                    <p className="pointer-events-none absolute bottom-2 left-1/2 z-20 -translate-x-1/2 rounded-md bg-black/55 px-2 py-0.5 text-[0.625rem] text-white/55">
                        {fallbackNoneLabel}
                    </p>
                ) : null}
            </div>

            <div className="flex items-center justify-between gap-2">
                <p className="text-[0.6875rem] tabular-nums text-text-muted">
                    {overlay.volume}% · {totalSec}s
                </p>
                <button
                    type="button"
                    onClick={runCycle}
                    className={`${btnSecondary} inline-flex h-8 items-center justify-center gap-1.5 !px-3 text-[0.75rem]`}
                >
                    <RotateCcw className="size-3.5 shrink-0" aria-hidden />
                    {replayLabel}
                </button>
            </div>
        </div>
    );
}
