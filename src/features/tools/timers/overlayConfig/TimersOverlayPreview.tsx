import {
    useEffect,
    useRef,
    useState,
    type PointerEvent as ReactPointerEvent
} from 'react';
import { clampBitsLayoutAxis, type BitsLayoutOffset } from '@/features/alerts/lib/bitsRouletteUrl';
import {
    OVERLAY_SCALE_VALUES,
    overlayAppearanceStyle,
    type OverlayScaleId
} from '@/features/overlay/lib/overlayAppearance';
import { useOverlayPreviewPalette } from '@/features/overlay/lib/useOverlayPreviewPalette';
import { formatTimerClock } from '@/features/tools/timers/timersTypes';
import type { TimersOverlayUrlConfig } from '@/features/tools/timers/lib/timersOverlayTypes';
import {
    TIMERS_LOOK_EXTRA_CSS,
    timersAccentBarStyle,
    timersCardClassName,
    timersBadgeStyle,
    timersCardStyle,
    timersStackStyle,
    timersClockStyle,
    timersLabelStyle,
    timersPositionStyle
} from '@/features/tools/timers/lib/timersOverlayStyles';
import { resolveTimersAccent } from '@/features/tools/timers/lib/timersOverlayUrl';
import { useTranslation } from '@/core/i18n/I18nContext';

type TimersOverlayPreviewProps = {
    config: TimersOverlayUrlConfig;
    remainingMs?: number;
    scale?: OverlayScaleId;
    color?: string;
    showSampleExtension?: boolean;
    pulseToken?: number;
    onOffsetChange: (offset: BitsLayoutOffset) => void;
};

export function TimersOverlayPreview({
    config,
    remainingMs = 59 * 60 * 1000 + 42 * 1000,
    scale = 'md',
    color = 'auto',
    showSampleExtension = false,
    pulseToken = 0,
    onOffsetChange
}: TimersOverlayPreviewProps) {
    const { t } = useTranslation();
    const aT = t.tools.timers;
    const frameRef = useRef<HTMLDivElement>(null);
    const [draft, setDraft] = useState<BitsLayoutOffset | null>(null);
    const draftRef = useRef(draft);
    draftRef.current = draft;
    const offset = draft ?? config.layoutOffset;
    const offsetRef = useRef(offset);
    offsetRef.current = offset;
    const dragRef = useRef<{ pointerId: number; grabX: number; grabY: number } | null>(null);
    const [dragging, setDragging] = useState(false);
    const [pulse, setPulse] = useState(false);

    useEffect(() => {
        if (dragging) return;
        if (!draft) return;
        if (draft.x === config.layoutOffset.x && draft.y === config.layoutOffset.y) {
            setDraft(null);
        }
    }, [dragging, draft, config.layoutOffset.x, config.layoutOffset.y]);

    useEffect(() => {
        if (!pulseToken || !config.pulseOnExtend) return;
        setPulse(true);
        const id = window.setTimeout(() => setPulse(false), 700);
        return () => window.clearTimeout(id);
    }, [pulseToken, config.pulseOnExtend]);

    const palette = useOverlayPreviewPalette(color);
    const primaryFallback = palette.primaryHex || '#ffffff';
    const label =
        config.labelText.trim() || aT.remaining;

    const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
        if (e.button !== 0) return;
        const frame = frameRef.current;
        if (!frame) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        const rect = frame.getBoundingClientRect();
        const cur = offsetRef.current;
        const cx = (cur.x / 100) * rect.width;
        const cy = (cur.y / 100) * rect.height;
        dragRef.current = {
            pointerId: e.pointerId,
            grabX: e.clientX - rect.left - cx,
            grabY: e.clientY - rect.top - cy
        };
        setDragging(true);
    };

    const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
        const drag = dragRef.current;
        const frame = frameRef.current;
        if (!drag || drag.pointerId !== e.pointerId || !frame) return;
        const rect = frame.getBoundingClientRect();
        const x = clampBitsLayoutAxis(((e.clientX - rect.left - drag.grabX) / rect.width) * 100, 50);
        const y = clampBitsLayoutAxis(((e.clientY - rect.top - drag.grabY) / rect.height) * 100, 50);
        setDraft({ x, y });
    };

    const endDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
        const drag = dragRef.current;
        if (!drag || drag.pointerId !== e.pointerId) return;
        dragRef.current = null;
        setDragging(false);
        const next = draftRef.current ?? offsetRef.current;
        onOffsetChange(next);
        setDraft(null);
    };

    const zoom = OVERLAY_SCALE_VALUES[scale];
    const positioned = { ...timersPositionStyle({ ...config, layoutOffset: offset }) };
    const cardCls = timersCardClassName(config);
    const extensionVisible = showSampleExtension && config.showLastExtension;
    const appearanceStyle = overlayAppearanceStyle({
        color: color && color !== 'auto' ? color : null,
        scale,
        scaleValue: 1
    });

    return (
        <div className="flex h-full min-h-0 flex-col gap-2">
            <div
                ref={frameRef}
                className="relative min-h-0 flex-1 overflow-hidden rounded-xl border border-border-subtle bg-[#0a0a0f]"
                style={{ touchAction: 'none', ...appearanceStyle }}
            >
                <div
                    className={`absolute z-10 select-none ${dragging ? 'cursor-grabbing' : 'cursor-grab'} ${
                        pulse ? 'animate-[timersPulse_0.7s_ease-out]' : ''
                    }`}
                    style={{
                        ...positioned,
                        zoom
                    }}
                    onPointerDown={onPointerDown}
                    onPointerMove={onPointerMove}
                    onPointerUp={endDrag}
                    onPointerCancel={endDrag}
                >
                    <div
                        className={`gap-1 ${cardCls}`}
                        style={{
                            ...timersStackStyle(config),
                            ...timersCardStyle(config, primaryFallback),
                            color: resolveTimersAccent(config, primaryFallback)
                        }}
                    >
                        {config.showLabel && config.labelPosition !== 'below' ? (
                            <span
                                style={timersLabelStyle(config, {
                                    preview: true,
                                    primaryFallback
                                })}
                            >
                                {label}
                            </span>
                        ) : null}
                        <p
                            className="tabular-nums"
                            style={timersClockStyle(config, {
                                preview: true,
                                primaryFallback
                            })}
                        >
                            {formatTimerClock(remainingMs)}
                        </p>
                        {config.showLabel && config.labelPosition === 'below' ? (
                            <span
                                style={timersLabelStyle(config, {
                                    preview: true,
                                    primaryFallback
                                })}
                            >
                                {label}
                            </span>
                        ) : null}
                        {config.showAccentBar ? (
                            <span style={timersAccentBarStyle(config, primaryFallback)} />
                        ) : null}
                        {extensionVisible ? (
                            <span style={timersBadgeStyle(config, primaryFallback)}>
                                {aT.sampleExtension}
                            </span>
                        ) : null}
                    </div>
                </div>
            </div>
            <p className="shrink-0 text-center text-[0.65rem] text-text-muted">{aT.layoutDragHint}</p>
            <style>{`
                @keyframes timersPulse {
                    0% { transform: translate3d(-50%, -50%, 0) scale(1); }
                    40% { transform: translate3d(-50%, -50%, 0) scale(${config.pulseScale / 100}); }
                    100% { transform: translate3d(-50%, -50%, 0) scale(1); }
                }
                ${TIMERS_LOOK_EXTRA_CSS}
            `}</style>
        </div>
    );
}
