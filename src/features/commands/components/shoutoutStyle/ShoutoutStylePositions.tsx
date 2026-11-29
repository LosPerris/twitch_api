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
    chipToggleOn,
    fieldLabel,
    sectionDesc,
    sectionTitle
} from '@/features/commands/components/shoutoutOverlayConfigUi';
import type { ShoutoutStyleBlockProps } from '@/features/commands/components/shoutoutStyle/types';

export function ShoutoutStylePositions({
    overlay,
    overlayT,
    controlsOff,
    patch
}: ShoutoutStyleBlockProps) {
    return (
        <div className="rounded-xl border border-border-subtle/80 p-3.5">
            <p className={`${sectionTitle} mb-1`}>{overlayT.sectionPositions}</p>
            <p className={`${sectionDesc} mb-3`}>{overlayT.sectionPositionsDesc}</p>
            <div className="space-y-3.5">
                <div>
                    <span className={fieldLabel}>{overlayT.boxArtSize}</span>
                    <div className="grid grid-cols-3 gap-1.5">
                        {SHOUTOUT_AVATAR_SIZES.map((size) => {
                            const on = (overlay.boxArtSize || 'md') === size;
                            return (
                                <button
                                    key={size}
                                    type="button"
                                    disabled={
                                        controlsOff || overlay.showBoxArt === false
                                    }
                                    aria-pressed={on}
                                    onClick={() =>
                                        patch(
                                            {
                                                boxArtSize: parseAvatarSize(size)
                                            },
                                            true
                                        )
                                    }
                                    className={`${chipBtn} ${on ? chipToggleOn : chipToggleOff}`}
                                >
                                    {overlayT.avatarSizes[size]}
                                </button>
                            );
                        })}
                    </div>
                </div>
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
        </div>
    );
}
