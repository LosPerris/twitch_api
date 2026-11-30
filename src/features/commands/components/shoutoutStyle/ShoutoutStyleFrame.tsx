import {
    clampScalePercent,
    parseCornerRadius,
    parseFrameAlign,
    parseFrameStyle,
    SHOUTOUT_CORNER_RADII,
    SHOUTOUT_FRAME_ALIGNS,
    SHOUTOUT_FRAME_STYLES
} from '@/features/commands/lib/shoutoutOverlayPrefs';
import { fieldLabel } from '@/features/commands/components/shoutoutOverlayConfigUi';
import { SegmentToggle } from '@/shared/ui/SegmentToggle';
import { FlagToggle } from '@/shared/ui/FlagToggle';
import type { ShoutoutStyleBlockProps } from '@/features/commands/components/shoutoutStyle/types';

export function ShoutoutStyleFrame({
    overlay,
    overlayT,
    controlsOff,
    patch
}: ShoutoutStyleBlockProps) {
    return (
        <div className="space-y-3">
            <p className="text-[0.75rem] leading-snug text-text-muted">
                {overlayT.sectionFrameDesc}
            </p>
            <div>
                <span className={fieldLabel}>{overlayT.frameAlign}</span>
                <SegmentToggle
                    value={overlay.frameAlign}
                    aria-label={overlayT.frameAlign}
                    disabled={controlsOff}
                    buttonClassName="!px-1.5 !text-[0.7rem]"
                    onChange={(align) =>
                        patch({ frameAlign: parseFrameAlign(align) }, true)
                    }
                    options={SHOUTOUT_FRAME_ALIGNS.map((align) => ({
                        id: align,
                        label: overlayT.frameAligns[align]
                    }))}
                />
            </div>
            <div>
                <span className={fieldLabel}>{overlayT.frameStyle}</span>
                <SegmentToggle
                    value={overlay.frameStyle}
                    aria-label={overlayT.frameStyle}
                    disabled={controlsOff}
                    onChange={(style) =>
                        patch({ frameStyle: parseFrameStyle(style) }, true)
                    }
                    options={SHOUTOUT_FRAME_STYLES.map((style) => ({
                        id: style,
                        label: overlayT.frameStyles[style]
                    }))}
                />
            </div>
            <div>
                <span className={fieldLabel}>{overlayT.cornerRadius}</span>
                <SegmentToggle
                    value={overlay.cornerRadius}
                    aria-label={overlayT.cornerRadius}
                    disabled={controlsOff || overlay.frameStyle === 'bleed'}
                    onChange={(radius) =>
                        patch({ cornerRadius: parseCornerRadius(radius) }, true)
                    }
                    options={SHOUTOUT_CORNER_RADII.map((radius) => ({
                        id: radius,
                        label: overlayT.cornerRadii[radius]
                    }))}
                />
            </div>
            <FlagToggle
                label={overlayT.shadow}
                hint={overlayT.shadowHint}
                checked={overlay.shadow !== false}
                disabled={controlsOff || overlay.frameStyle === 'bleed'}
                onChange={(shadow) => patch({ shadow }, true)}
                onLabel={overlayT.shadowOn}
                offLabel={overlayT.shadowOff}
            />
            <div>
                <div className="mb-1 flex items-baseline justify-between gap-2">
                    <span className={`${fieldLabel} mb-0`}>{overlayT.scale}</span>
                    <span className="text-[0.75rem] font-medium tabular-nums text-text-main">
                        {overlay.scalePercent}%
                    </span>
                </div>
                <input
                    type="range"
                    min={50}
                    max={100}
                    step={5}
                    value={overlay.scalePercent}
                    disabled={controlsOff || overlay.frameStyle === 'bleed'}
                    onChange={(e) =>
                        patch({
                            scalePercent: clampScalePercent(Number(e.target.value))
                        })
                    }
                    className="w-full accent-primary disabled:opacity-50"
                />
            </div>
        </div>
    );
}
