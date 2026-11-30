import {
    matchesVisualPreset,
    SHOUTOUT_VISUAL_PRESET_IDS,
    SHOUTOUT_VISUAL_PRESETS,
    type ShoutoutVisualPresetId
} from '@/features/commands/lib/shoutoutOverlayPrefs';
import { fieldLabel } from '@/features/commands/components/shoutoutOverlayConfigUi';
import { SegmentToggle } from '@/shared/ui/SegmentToggle';
import { FlagToggle } from '@/shared/ui/FlagToggle';
import type { ShoutoutStyleBlockProps } from '@/features/commands/components/shoutoutStyle/types';

export function ShoutoutStylePresetsAndElements({
    overlay,
    overlayT,
    controlsOff,
    patch
}: ShoutoutStyleBlockProps) {
    const activePreset =
        SHOUTOUT_VISUAL_PRESET_IDS.find((id) => matchesVisualPreset(overlay, id)) ??
        'minimal';

    return (
        <div className="space-y-3">
            <div>
                <span className={fieldLabel}>{overlayT.visualPreset}</span>
                <SegmentToggle
                    value={activePreset}
                    aria-label={overlayT.visualPreset}
                    disabled={controlsOff}
                    onChange={(id) =>
                        patch(
                            {
                                ...SHOUTOUT_VISUAL_PRESETS[id as ShoutoutVisualPresetId]
                            },
                            true
                        )
                    }
                    options={SHOUTOUT_VISUAL_PRESET_IDS.map((id) => ({
                        id,
                        label: overlayT.visualPresets[id]
                    }))}
                />
            </div>
            <div className="space-y-3">
                <span className={fieldLabel}>{overlayT.elements}</span>
                {(
                    [
                        ['showLogo', overlayT.showLogo],
                        ['showGame', overlayT.showGame],
                        ['showBoxArt', overlayT.showBoxArt],
                        ['showMessage', overlayT.showMessage]
                    ] as const
                ).map(([key, label]) => (
                    <FlagToggle
                        key={key}
                        label={label}
                        checked={overlay[key] !== false}
                        disabled={controlsOff}
                        onChange={(next) => patch({ [key]: next }, true)}
                        onLabel={overlayT.toggleOn}
                        offLabel={overlayT.toggleOff}
                    />
                ))}
            </div>
        </div>
    );
}
