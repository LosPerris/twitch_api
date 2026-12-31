import {
    clampHudOpacity,
    parseAvatarShape,
    parseAvatarSize,
    parseFontSize,
    SHOUTOUT_AVATAR_SHAPES,
    SHOUTOUT_AVATAR_SIZES,
    SHOUTOUT_FONT_SIZES
} from '@/features/commands/lib/shoutoutOverlayPrefs';
import { fieldLabel } from '@/features/commands/components/shoutoutOverlayConfigUi';
import { SegmentToggle } from '@/shared/ui/SegmentToggle';
import type { ShoutoutStyleBlockProps } from '@/features/commands/components/shoutoutStyle/types';

export function ShoutoutStyleHud({
    overlay,
    overlayT,
    controlsOff,
    patch
}: ShoutoutStyleBlockProps) {
    return (
        <div className="space-y-3">
            {overlay.showLogo === false ? null : (
            <>
            <div>
                <span className={fieldLabel}>{overlayT.avatarSize}</span>
                <SegmentToggle
                    value={overlay.avatarSize}
                    aria-label={overlayT.avatarSize}
                    disabled={controlsOff}
                    onChange={(size) => patch({ avatarSize: parseAvatarSize(size) }, true)}
                    options={SHOUTOUT_AVATAR_SIZES.map((size) => ({
                        id: size,
                        label: overlayT.avatarSizes[size]
                    }))}
                />
            </div>
            <div>
                <span className={fieldLabel}>{overlayT.avatarShape}</span>
                <SegmentToggle
                    value={overlay.avatarShape}
                    aria-label={overlayT.avatarShape}
                    disabled={controlsOff}
                    onChange={(shape) =>
                        patch({ avatarShape: parseAvatarShape(shape) }, true)
                    }
                    options={SHOUTOUT_AVATAR_SHAPES.map((shape) => ({
                        id: shape,
                        label: overlayT.avatarShapes[shape]
                    }))}
                />
            </div>
            </>
            )}
            <div>
                <span className={fieldLabel}>{overlayT.fontSize}</span>
                <SegmentToggle
                    value={overlay.fontSize}
                    aria-label={overlayT.fontSize}
                    disabled={controlsOff}
                    onChange={(size) => patch({ fontSize: parseFontSize(size) }, true)}
                    options={SHOUTOUT_FONT_SIZES.map((size) => ({
                        id: size,
                        label: overlayT.fontSizes[size]
                    }))}
                />
            </div>
            <div>
                <div className="mb-1 flex items-baseline justify-between gap-2">
                    <span className={`${fieldLabel} mb-0`}>{overlayT.hudOpacity}</span>
                    <span className="text-[0.75rem] font-medium tabular-nums text-text-main">
                        {overlay.hudOpacity}%
                    </span>
                </div>
                <input
                    type="range"
                    min={40}
                    max={90}
                    step={5}
                    value={overlay.hudOpacity}
                    disabled={controlsOff}
                    onChange={(e) =>
                        patch({ hudOpacity: clampHudOpacity(Number(e.target.value)) })
                    }
                    className="w-full accent-primary disabled:opacity-50"
                />
            </div>
        </div>
    );
}
