import {
    useCallback,
    useEffect,
    useRef,
    useState,
    type CSSProperties,
    type PointerEvent as ReactPointerEvent
} from 'react';
import {
    BITS_ALIGN_TO_OFFSET,
    clampBitsLayoutAxis,
    normalizeLayoutOffset,
    parseSpinBannerParts,
    resolveBitsImageUrls,
    type BitsLayoutOffset,
    type BitsRouletteUrlConfig
} from '@/features/alerts/lib/bitsRouletteUrl';
import {
    bitsFontFamilyStyle,
    bitsFontSizeStyle,
    bitsLayoutOffsetStyle
} from '@/features/alerts/lib/bitsOverlayLayout';
import {
    OVERLAY_SCALE_VALUES,
    type OverlayScaleId
} from '@/features/overlay/lib/overlayAppearance';
import { resolveWheelPalette } from '@/features/tools/roulette/lib/wheelUtils';
import { Play, Shuffle, ListOrdered } from 'lucide-react';
import { btnSecondary } from '@/core/utils/tw';
import { useTranslation } from '@/core/i18n/I18nContext';

type BitsOverlayLayoutPreviewProps = {
    config: BitsRouletteUrlConfig;
    donorLabel: string;
    mode: 'message' | 'image';
    scale?: OverlayScaleId;
    color?: string;
    onOffsetChange: (offset: BitsLayoutOffset) => void;
};

export function BitsOverlayLayoutPreview({
    config,
    donorLabel,
    mode,
    scale = 'md',
    color = 'auto',
    onOffsetChange
}: BitsOverlayLayoutPreviewProps) {
    const { t } = useTranslation();
    const aT = t.alerts.bitsRoulette;
    const cT = t.tools.overlayConfig;
    const frameRef = useRef<HTMLDivElement>(null);
    const offset = normalizeLayoutOffset(config.layoutOffset, BITS_ALIGN_TO_OFFSET[config.layoutAlign]);
    const [draft, setDraft] = useState<BitsLayoutOffset | null>(null);
    const draftRef = useRef(draft);
    draftRef.current = draft;
    const offsetRef = useRef(offset);
    offsetRef.current = offset;
    const dragRef = useRef<{ pointerId: number; grabX: number; grabY: number } | null>(null);
    const [dragging, setDragging] = useState(false);

    const urls = resolveBitsImageUrls(config);
    const [activeUrl, setActiveUrl] = useState<string | null>(urls[0] ?? null);

    useEffect(() => {
        if (!urls.includes(activeUrl || '')) {
            setActiveUrl(urls[0] ?? null);
        }
    }, [urls, activeUrl]);

    useEffect(() => {
        if (dragging) return;
        if (!draft) return;
        if (Math.abs(draft.x - offset.x) < 0.05 && Math.abs(draft.y - offset.y) < 0.05) {
            setDraft(null);
        }
    }, [dragging, draft, offset.x, offset.y]);

    const pointToOffset = useCallback((clientX: number, clientY: number): BitsLayoutOffset => {
        const box = frameRef.current?.getBoundingClientRect();
        if (!box || box.width < 1 || box.height < 1) return { x: 50, y: 50 };
        return {
            x: clampBitsLayoutAxis(((clientX - box.left) / box.width) * 100, 50),
            y: clampBitsLayoutAxis(((clientY - box.top) / box.height) * 100, 50)
        };
    }, []);

    const onPointerDown = useCallback(
        (event: ReactPointerEvent<HTMLDivElement>) => {
            event.preventDefault();
            event.stopPropagation();
            const box = frameRef.current?.getBoundingClientRect();
            if (!box || box.width < 1 || box.height < 1) return;

            const current = draftRef.current ?? offsetRef.current;
            const pointer = pointToOffset(event.clientX, event.clientY);
            dragRef.current = {
                pointerId: event.pointerId,
                grabX: pointer.x - current.x,
                grabY: pointer.y - current.y
            };
            setDragging(true);
            setDraft(current);

            const onMove = (moveEvent: PointerEvent) => {
                const drag = dragRef.current;
                if (!drag || moveEvent.pointerId !== drag.pointerId) return;
                const raw = pointToOffset(moveEvent.clientX, moveEvent.clientY);
                setDraft({
                    x: clampBitsLayoutAxis(raw.x - drag.grabX, raw.x),
                    y: clampBitsLayoutAxis(raw.y - drag.grabY, raw.y)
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
                setDragging(false);
                setDraft(next);
                onOffsetChange(next);
            };

            window.addEventListener('pointermove', onMove);
            window.addEventListener('pointerup', onUp);
            window.addEventListener('pointercancel', onUp);
        },
        [onOffsetChange, pointToOffset]
    );

    const live = draft ?? offset;
    const scaleValue = OVERLAY_SCALE_VALUES[scale];
    const palette = resolveWheelPalette(color);
    const textStyle = {
        ...bitsFontFamilyStyle(config.fontFamily),
        ...bitsFontSizeStyle(config.fontSize, true)
    };
    const blockStyle: CSSProperties = {
        ...bitsLayoutOffsetStyle(live),
        transform: `translate3d(-50%, -50%, 0) scale(${scaleValue})`
    };
    const sampleName = 'Viewer';
    const sampleBits = 100;

    const renderText = (template: string) =>
        parseSpinBannerParts(template, sampleName, sampleBits).map((part, i) =>
            part.type === 'var' ? (
                <span
                    key={`${part.key}-${i}`}
                    className="font-extrabold"
                    style={{ color: palette.primaryHex }}
                >
                    {part.value}
                </span>
            ) : (
                <span key={`t-${i}`}>{part.value}</span>
            )
        );

    const message =
        mode === 'message'
            ? config.messageTemplates?.[0] || config.messageTemplate || aT.messageTemplate
            : config.messageTemplate;

    return (
        <div className="flex h-full min-h-0 flex-col gap-2">
            <div
                ref={frameRef}
                className="relative min-h-0 flex-1 overflow-hidden rounded-xl border border-border-subtle bg-[#0a0a0f]"
            >
                <div
                    role="button"
                    tabIndex={0}
                    onPointerDown={onPointerDown}
                    className={`absolute z-10 max-w-[85%] cursor-grab touch-none select-none ${
                        dragging ? 'cursor-grabbing' : ''
                    }`}
                    style={blockStyle}
                    aria-label={aT.layoutDragHint}
                >
                    {mode === 'message' ? (
                        <div
                            className="rounded-xl border px-4 py-3 text-center shadow-lg"
                            style={{
                                borderColor: palette.borderRgba,
                                backgroundColor:
                                    config.cardStyle === 'solid'
                                        ? `color-mix(in srgb, ${palette.primaryHex} 38%, #0a0a0f 62%)`
                                        : 'rgba(10,10,15,0.72)'
                            }}
                        >
                            <p className="leading-snug text-white" style={textStyle}>
                                {renderText(message)}
                            </p>
                            {config.showDonor ? (
                                <p className="mt-1.5 text-[0.7rem] text-white/75">
                                    {donorLabel.replace('{name}', sampleName)}
                                </p>
                            ) : null}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center gap-2">
                            {activeUrl ? (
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
                            )}
                            {message.trim() ? (
                                <p
                                    className="max-w-xs text-center leading-snug text-white"
                                    style={textStyle}
                                >
                                    {renderText(message)}
                                </p>
                            ) : null}
                            {config.showDonor ? (
                                <p className="text-[0.7rem] text-white/75">
                                    {donorLabel.replace('{name}', sampleName)}
                                </p>
                            ) : null}
                        </div>
                    )}
                </div>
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

            {mode === 'image' ? (
                <div className="shrink-0 space-y-2 border-t border-border-subtle bg-bg-secondary/80 pt-2">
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
                </div>
            ) : null}
        </div>
    );
}
