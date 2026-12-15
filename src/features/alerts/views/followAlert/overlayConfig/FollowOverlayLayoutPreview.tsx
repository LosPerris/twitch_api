import {
    useCallback,
    useEffect,
    useRef,
    useState,
    type CSSProperties,
    type PointerEvent as ReactPointerEvent,
    type ReactNode
} from 'react';
import {
    clampBitsLayoutAxis,
    normalizeImageUrls,
    type BitsLayoutOffset
} from '@/features/alerts/lib/bitsRouletteUrl';
import {
    bitsFontFamilyStyle,
    bitsFontSizeStyle,
    bitsLayoutOffsetStyle
} from '@/features/alerts/lib/bitsOverlayLayout';
import {
    followTextDecorStyle,
    normalizeFollowOverlayColor,
    parseFollowMessageParts,
    resolveFollowLayerOffsets,
    type FollowAlertUrlConfig,
    type FollowLayerId
} from '@/features/alerts/lib/followAlertUrl';
import {
    animClassName,
    animDurationMs,
    avatarShapeClass,
    avatarSizeClass
} from '@/features/commands/lib/shoutoutOverlayStyles';
import {
    OVERLAY_SCALE_VALUES,
    type OverlayScaleId
} from '@/features/overlay/lib/overlayAppearance';
import {
    OVERLAY_PREVIEW_MOTION_CSS,
    previewHoldMs
} from '@/features/overlay/lib/overlayPreviewMotion';
import { useOverlayPreviewPalette } from '@/features/overlay/lib/useOverlayPreviewPalette';
import { RotateCcw, Play, Shuffle, ListOrdered } from 'lucide-react';
import { btnSecondary } from '@/core/utils/tw';
import { useTranslation } from '@/core/i18n/I18nContext';

type FollowOverlayLayoutPreviewProps = {
    config: FollowAlertUrlConfig;
    mode: 'message' | 'image';
    scale?: OverlayScaleId;
    color?: string;
    avatarUrl: string;
    sampleName: string;
    sampleUser: string;
    sampleCount: number;
    motionPlayToken?: number;
    onLayerOffsetChange: (layer: FollowLayerId, offset: BitsLayoutOffset) => void;
};

export function FollowOverlayLayoutPreview({
    config,
    mode,
    scale = 'md',
    color = 'auto',
    avatarUrl,
    sampleName,
    sampleUser,
    sampleCount,
    motionPlayToken = 0,
    onLayerOffsetChange
}: FollowOverlayLayoutPreviewProps) {
    const { t } = useTranslation();
    const aT = t.alerts.followAlert;
    const cT = t.tools.overlayConfig;
    const frameRef = useRef<HTMLDivElement>(null);
    const layers = resolveFollowLayerOffsets(config);
    const [draft, setDraft] = useState<Partial<Record<FollowLayerId, BitsLayoutOffset>>>({});
    const draftRef = useRef(draft);
    draftRef.current = draft;
    const layersRef = useRef(layers);
    layersRef.current = layers;
    const dragRef = useRef<{
        id: FollowLayerId;
        pointerId: number;
        grabX: number;
        grabY: number;
    } | null>(null);
    const [draggingId, setDraggingId] = useState<FollowLayerId | null>(null);
    const [motionPhase, setMotionPhase] = useState<'enter' | 'exit'>('enter');
    const [motionPlayId, setMotionPlayId] = useState(0);
    const exitTimer = useRef<number | null>(null);
    const loopTimer = useRef<number | null>(null);

    const urls = normalizeImageUrls(config.imageUrls, config.imageUrl);
    const [activeUrl, setActiveUrl] = useState<string | null>(urls[0] ?? null);

    useEffect(() => {
        if (!urls.includes(activeUrl || '')) setActiveUrl(urls[0] ?? null);
    }, [urls, activeUrl]);

    useEffect(() => {
        if (draggingId) return;
        const d = draftRef.current;
        if (!d.text && !d.avatar && !d.image) return;
        const matches =
            (!d.text || (d.text.x === layers.text.x && d.text.y === layers.text.y)) &&
            (!d.avatar || (d.avatar.x === layers.avatar.x && d.avatar.y === layers.avatar.y)) &&
            (!d.image || (d.image.x === layers.image.x && d.image.y === layers.image.y));
        if (matches) setDraft({});
    }, [draggingId, layers.text.x, layers.text.y, layers.avatar.x, layers.avatar.y, layers.image.x, layers.image.y]);

    const clearMotionTimers = useCallback(() => {
        if (exitTimer.current) window.clearTimeout(exitTimer.current);
        if (loopTimer.current) window.clearTimeout(loopTimer.current);
        exitTimer.current = null;
        loopTimer.current = null;
    }, []);

    const runMotionCycle = useCallback(() => {
        clearMotionTimers();
        setMotionPhase('enter');
        setMotionPlayId((n) => n + 1);
        const holdMs = previewHoldMs(config.holdSec);
        const exitMs = animDurationMs(config.animSpeed, 'exit');
        exitTimer.current = window.setTimeout(() => {
            setMotionPhase('exit');
            loopTimer.current = window.setTimeout(() => {
                runMotionCycle();
            }, exitMs);
        }, holdMs);
    }, [clearMotionTimers, config.animSpeed, config.holdSec]);

    useEffect(() => {
        if (draggingId) {
            clearMotionTimers();
            setMotionPhase('enter');
            return clearMotionTimers;
        }
        runMotionCycle();
        return clearMotionTimers;
    }, [
        config.enterAnim,
        config.exitAnim,
        config.animSpeed,
        config.holdSec,
        motionPlayToken,
        draggingId,
        clearMotionTimers,
        runMotionCycle
    ]);

    const pointToOffset = useCallback((clientX: number, clientY: number): BitsLayoutOffset => {
        const box = frameRef.current?.getBoundingClientRect();
        if (!box || box.width < 1 || box.height < 1) return { x: 50, y: 50 };
        return {
            x: clampBitsLayoutAxis(((clientX - box.left) / box.width) * 100, 50),
            y: clampBitsLayoutAxis(((clientY - box.top) / box.height) * 100, 50)
        };
    }, []);

    const onLayerPointerDown = useCallback(
        (id: FollowLayerId, event: ReactPointerEvent<HTMLDivElement>) => {
            event.preventDefault();
            event.stopPropagation();
            const box = frameRef.current?.getBoundingClientRect();
            if (!box || box.width < 1 || box.height < 1) return;
            const current = draftRef.current[id] ?? layersRef.current[id];
            const pointer = pointToOffset(event.clientX, event.clientY);
            dragRef.current = {
                id,
                pointerId: event.pointerId,
                grabX: pointer.x - current.x,
                grabY: pointer.y - current.y
            };
            setDraggingId(id);
            setDraft({ [id]: current });

            const onMove = (moveEvent: PointerEvent) => {
                const drag = dragRef.current;
                if (!drag || moveEvent.pointerId !== drag.pointerId) return;
                const raw = pointToOffset(moveEvent.clientX, moveEvent.clientY);
                setDraft({
                    [drag.id]: {
                        x: clampBitsLayoutAxis(raw.x - drag.grabX, raw.x),
                        y: clampBitsLayoutAxis(raw.y - drag.grabY, raw.y)
                    }
                });
            };

            const onUp = (upEvent: PointerEvent) => {
                const drag = dragRef.current;
                if (!drag || upEvent.pointerId !== drag.pointerId) return;
                window.removeEventListener('pointermove', onMove);
                window.removeEventListener('pointerup', onUp);
                window.removeEventListener('pointercancel', onUp);
                const raw = pointToOffset(upEvent.clientX, upEvent.clientY);
                const next = {
                    x: clampBitsLayoutAxis(raw.x - drag.grabX, raw.x),
                    y: clampBitsLayoutAxis(raw.y - drag.grabY, raw.y)
                };
                dragRef.current = null;
                setDraggingId(null);
                setDraft({ [drag.id]: next });
                onLayerOffsetChange(drag.id, next);
            };

            window.addEventListener('pointermove', onMove);
            window.addEventListener('pointerup', onUp);
            window.addEventListener('pointercancel', onUp);
        },
        [onLayerOffsetChange, pointToOffset]
    );

    const live = {
        text: draft.text ?? layers.text,
        avatar: draft.avatar ?? layers.avatar,
        image: draft.image ?? layers.image
    };
    const scaleValue = OVERLAY_SCALE_VALUES[scale];
    const palette = useOverlayPreviewPalette(color);
    const frameless = mode === 'message' && config.frameShape === 'none';
    const textColor = normalizeFollowOverlayColor(config.textColor);
    const cardBg = normalizeFollowOverlayColor(config.cardBg);
    const resolvedTextColor = textColor === 'auto' ? '#fff' : textColor;
    const resolvedCardBg = frameless
        ? 'transparent'
        : cardBg !== 'auto'
          ? cardBg
          : config.cardStyle === 'solid'
            ? `color-mix(in srgb, ${palette.primaryHex} 38%, #0a0a0f 62%)`
            : `color-mix(in srgb, ${palette.primaryHex} 14%, rgba(10,10,15,0.72))`;

    const textStyle: CSSProperties = {
        ...bitsFontFamilyStyle(config.fontFamily),
        ...bitsFontSizeStyle(config.fontSize, true),
        ...followTextDecorStyle(config),
        color: resolvedTextColor
    };
    const varWeightClass = config.textBold !== false ? 'font-extrabold' : 'font-normal';

    const message =
        mode === 'message'
            ? config.messageTemplates?.[0] ||
              config.messageTemplate ||
              aT.messageTemplatePlaceholder
            : config.messageTemplate;

    const renderText = (template: string) =>
        parseFollowMessageParts(template, {
            name: sampleName,
            user: sampleUser,
            count: sampleCount
        }).map((part, i) =>
            part.type === 'var' ? (
                <span
                    key={`${part.key}-${i}`}
                    className={varWeightClass}
                    style={{ color: palette.primaryHex }}
                >
                    {part.value}
                </span>
            ) : (
                <span key={`t-${i}`}>{part.value}</span>
            )
        );

    const enterMs = animDurationMs(config.animSpeed, 'enter');
    const exitMs = animDurationMs(config.animSpeed, 'exit');
    const motionClass =
        !draggingId
            ? animClassName(
                  motionPhase === 'exit' ? config.exitAnim : config.enterAnim,
                  motionPhase,
                  'ov-prev'
              )
            : '';

    const layerShell = (id: FollowLayerId, offset: BitsLayoutOffset, body: ReactNode) => (
        <div
            role="button"
            tabIndex={0}
            onPointerDown={(e) => onLayerPointerDown(id, e)}
            className={`absolute z-10 max-w-[85%] cursor-grab touch-none select-none ${
                draggingId === id ? 'cursor-grabbing z-20' : ''
            }`}
            style={{
                ...bitsLayoutOffsetStyle(offset),
                transform: `translate3d(-50%, -50%, 0) scale(${scaleValue})`
            }}
            aria-label={aT.layerDragHints[id]}
        >
            <div
                key={`${id}-${motionPlayId}`}
                className={motionClass}
                style={{
                    ['--ov-prev-enter-ms' as string]: `${enterMs}ms`,
                    ['--ov-prev-exit-ms' as string]: `${exitMs}ms`
                }}
            >
                {body}
            </div>
        </div>
    );

    const textBody =
        mode === 'message' || message.trim() ? (
            <div
                className="flex flex-col items-center text-center"
                style={{
                    padding: frameless || mode === 'image' ? '4px' : '12px 16px',
                    borderStyle: frameless || mode === 'image' || config.borderWidth <= 0 ? 'none' : 'solid',
                    borderWidth: frameless || mode === 'image' ? 0 : config.borderWidth,
                    borderRadius:
                        frameless || mode === 'image'
                            ? 0
                            : config.frameShape === 'pill'
                              ? 999
                              : config.radiusPx,
                    borderColor: frameless || mode === 'image' ? 'transparent' : palette.borderRgba,
                    backgroundColor: mode === 'image' ? 'transparent' : resolvedCardBg,
                    opacity: frameless || mode === 'image' ? 1 : config.frameOpacity / 100,
                    backdropFilter:
                        !frameless && mode !== 'image' && config.blurPx > 0
                            ? `blur(${config.blurPx}px)`
                            : undefined
                }}
            >
                <p className="leading-snug" style={textStyle}>
                    {renderText(message)}
                </p>
            </div>
        ) : null;

    return (
        <div className="flex h-full min-h-0 flex-col gap-2">
            <style>{OVERLAY_PREVIEW_MOTION_CSS}</style>
            <div
                ref={frameRef}
                className="relative min-h-0 flex-1 overflow-hidden rounded-xl border border-border-subtle bg-[#0a0a0f]"
            >
                {config.showAvatar
                    ? layerShell(
                          'avatar',
                          live.avatar,
                          <img
                              src={avatarUrl}
                              alt=""
                              className={`${avatarSizeClass(
                                  config.avatarSize,
                                  mode === 'image' ? 'hud' : 'fallback'
                              )} ${avatarShapeClass(config.avatarShape)} object-cover ring-2 ring-white/20`}
                              referrerPolicy="no-referrer"
                              draggable={false}
                          />
                      )
                    : null}
                {mode === 'image'
                    ? layerShell(
                          'image',
                          live.image,
                          activeUrl ? (
                              <img
                                  src={activeUrl}
                                  alt=""
                                  className="max-h-[160px] w-auto max-w-full rounded-lg object-contain"
                                  draggable={false}
                              />
                          ) : (
                              <p className="rounded-md bg-black/40 px-3 py-2 text-[0.75rem] text-text-muted">
                                  {aT.imageUrlsEmpty}
                              </p>
                          )
                      )
                    : null}
                {textBody ? layerShell('text', live.text, textBody) : null}
                <p className="pointer-events-none absolute bottom-2 left-2 right-2 text-center text-[0.65rem] text-text-muted">
                    {aT.layoutDragHint}
                </p>
            </div>

            {mode === 'image' && urls.length > 1 ? (
                <div className="flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:thin]">
                    {urls.map((url) => (
                        <button
                            key={url}
                            type="button"
                            onClick={() => setActiveUrl(url)}
                            className={`shrink-0 overflow-hidden rounded-md border ${
                                activeUrl === url
                                    ? 'border-primary'
                                    : 'border-border-subtle opacity-70 hover:opacity-100'
                            }`}
                        >
                            <img src={url} alt="" className="size-11 object-cover" draggable={false} />
                        </button>
                    ))}
                </div>
            ) : null}

            <div className="shrink-0 space-y-2 border-t border-border-subtle bg-bg-secondary/80 pt-2">
                {mode === 'image' ? (
                    <button
                        type="button"
                        disabled={urls.length === 0}
                        onClick={() => {
                            if (urls.length === 0) return;
                            const idx = urls.findIndex((u) => u === activeUrl);
                            const next =
                                config.imagePickMode === 'sequential'
                                    ? urls[(idx + 1 + urls.length) % urls.length]!
                                    : urls[Math.floor(Math.random() * urls.length)]!;
                            setActiveUrl(next);
                        }}
                        className={`${btnSecondary} inline-flex h-8 w-full items-center justify-center gap-1.5 !px-3 text-[0.75rem] disabled:opacity-50`}
                    >
                        {config.imagePickMode === 'sequential' ? (
                            <ListOrdered className="size-3.5 shrink-0" aria-hidden />
                        ) : (
                            <Shuffle className="size-3.5 shrink-0" aria-hidden />
                        )}
                        <Play className="size-3.5 shrink-0" aria-hidden />
                        {cT.previewTest}
                    </button>
                ) : null}
                <button
                    type="button"
                    onClick={runMotionCycle}
                    className={`${btnSecondary} inline-flex h-8 w-full items-center justify-center gap-1.5 !px-3 text-[0.75rem]`}
                >
                    <RotateCcw className="size-3.5 shrink-0" aria-hidden />
                    {aT.previewReplay}
                </button>
            </div>
        </div>
    );
}
