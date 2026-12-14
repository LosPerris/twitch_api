import { SegmentToggle } from '@/shared/ui/SegmentToggle';
import {
    cardFromChrome,
    type AlertChrome,
    type AlertFrameShape
} from '@/features/alerts/lib/alertChrome';

type Labels = {
    cardStyle: string;
    frameShapes: Record<AlertFrameShape, string>;
    borderWidth: string;
    radiusPx: string;
    blurPx: string;
    frameOpacity: string;
    letterSpacing: string;
    textOpacity: string;
    outlineWidth: string;
};

function Range({
    label,
    value,
    min,
    max,
    onChange
}: {
    label: string;
    value: number;
    min: number;
    max: number;
    onChange: (value: number) => void;
}) {
    return (
        <label className="block text-[0.7rem] text-text-muted">
            <span className="flex items-baseline justify-between gap-3">
                <span>{label}</span>
                <span className="tabular-nums text-text-main">{value}</span>
            </span>
            <input
                type="range"
                min={min}
                max={max}
                value={value}
                aria-label={label}
                onChange={(e) => onChange(Number(e.target.value))}
                className="mt-1 w-full"
            />
        </label>
    );
}

export function AlertFrameFields({
    chrome,
    labels,
    onChange
}: {
    chrome: AlertChrome;
    labels: Labels;
    onChange: (patch: Partial<AlertChrome>) => void;
}) {
    return (
        <div className="space-y-3">
            <div>
                <p className="mb-1.5 text-[0.7rem] text-text-muted">{labels.cardStyle}</p>
                <SegmentToggle
                    value={chrome.frameShape}
                    aria-label={labels.cardStyle}
                    buttonClassName="!px-1.5 !text-[0.65rem]"
                    onChange={(id) => {
                        const frameShape = (id === 'none' || id === 'pill' ? id : 'card') as AlertFrameShape;
                        const blurPx = frameShape === 'none' ? 0 : chrome.blurPx;
                        onChange({
                            frameShape,
                            blurPx,
                            borderWidth: frameShape === 'none' ? 0 : chrome.borderWidth,
                            cardStyle: cardFromChrome(frameShape, blurPx)
                        });
                    }}
                    options={(['none', 'card', 'pill'] as const).map((id) => ({
                        id,
                        label: labels.frameShapes[id]
                    }))}
                />
            </div>
            {chrome.frameShape !== 'none' ? (
                <>
                    <Range label={labels.borderWidth} value={chrome.borderWidth} min={0} max={8} onChange={(borderWidth) => onChange({ borderWidth })} />
                    <Range label={labels.radiusPx} value={Math.min(chrome.radiusPx, 48)} min={0} max={48} onChange={(radiusPx) => onChange({ radiusPx })} />
                    <Range
                        label={labels.blurPx}
                        value={chrome.blurPx}
                        min={0}
                        max={40}
                        onChange={(blurPx) =>
                            onChange({ blurPx, cardStyle: cardFromChrome(chrome.frameShape, blurPx) })
                        }
                    />
                    <Range label={labels.frameOpacity} value={chrome.frameOpacity} min={0} max={100} onChange={(frameOpacity) => onChange({ frameOpacity })} />
                </>
            ) : null}
        </div>
    );
}

export function AlertTextChromeFields({
    chrome,
    labels,
    onChange
}: {
    chrome: Pick<AlertChrome, 'letterSpacing' | 'textOpacity' | 'outlineWidth'>;
    labels: Pick<Labels, 'letterSpacing' | 'textOpacity' | 'outlineWidth'>;
    onChange: (patch: Partial<AlertChrome>) => void;
}) {
    return (
        <>
            <Range label={labels.letterSpacing} value={chrome.letterSpacing} min={-4} max={16} onChange={(letterSpacing) => onChange({ letterSpacing })} />
            <Range label={labels.textOpacity} value={chrome.textOpacity} min={20} max={100} onChange={(textOpacity) => onChange({ textOpacity })} />
            <Range label={labels.outlineWidth} value={chrome.outlineWidth} min={0} max={6} onChange={(outlineWidth) => onChange({ outlineWidth })} />
        </>
    );
}
