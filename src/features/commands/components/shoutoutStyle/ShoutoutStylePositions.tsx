import {
    parseAvatarSize,
    SHOUTOUT_AVATAR_SIZES,
    DEFAULT_LOGO_OFFSET,
    DEFAULT_NAME_OFFSET,
    DEFAULT_MESSAGE_OFFSET,
    DEFAULT_BOX_ART_OFFSET
} from '@/features/commands/lib/shoutoutOverlayPrefs';
import {
    chipBtn,
    chipToggleOff,
    fieldLabel
} from '@/features/commands/components/shoutoutOverlayConfigUi';
import { SegmentToggle } from '@/shared/ui/SegmentToggle';
import type { ShoutoutStyleBlockProps } from '@/features/commands/components/shoutoutStyle/types';

export function ShoutoutStylePositions({
    overlay,
    overlayT,
    controlsOff,
    patch
}: ShoutoutStyleBlockProps) {
    return (
        <div className="space-y-3">
            <p className="text-[0.75rem] leading-snug text-text-muted">
                {overlayT.sectionPositionsDesc}
            </p>
            {overlay.showBoxArt === false || overlay.showGame === false ? null : (
            <div>
                <span className={fieldLabel}>{overlayT.boxArtSize}</span>
                <SegmentToggle
                    value={overlay.boxArtSize || 'md'}
                    aria-label={overlayT.boxArtSize}
                    disabled={controlsOff}
                    onChange={(size) =>
                        patch({ boxArtSize: parseAvatarSize(size) }, true)
                    }
                    options={SHOUTOUT_AVATAR_SIZES.map((size) => ({
                        id: size,
                        label: overlayT.avatarSizes[size]
                    }))}
                />
            </div>
            )}
            <button
                type="button"
                disabled={controlsOff}
                onClick={() =>
                    patch(
                        {
                            logoOffset: { ...DEFAULT_LOGO_OFFSET },
                            nameOffset: { ...DEFAULT_NAME_OFFSET },
                            messageOffset: { ...DEFAULT_MESSAGE_OFFSET },
                            boxArtOffset: { ...DEFAULT_BOX_ART_OFFSET },
                            logoPosition: 'tl',
                            namePosition: 'tl',
                            messagePosition: 'tl',
                            boxArtPosition: 'br',
                            hudPosition: 'tl'
                        },
                        true
                    )
                }
                className={`${chipBtn} w-full ${chipToggleOff}`}
            >
                {overlayT.resetPositions}
            </button>
        </div>
    );
}
