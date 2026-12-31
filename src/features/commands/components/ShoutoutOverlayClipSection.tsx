import {
    clampMaxDurationSec,
    clampVolume,
    parseClipMode,
    parseFallback
} from '@/features/commands/lib/shoutoutOverlayPrefs';
import { SelectField } from '@/shared/ui/SelectField';
import {
    CLIP_MODES,
    FALLBACKS,
    fieldLabel,
    type SectionBase
} from '@/features/commands/components/shoutoutOverlayConfigUi';

export function ShoutoutOverlayClipSection({
    overlay,
    overlayT,
    controlsOff,
    patch,
    showVideoFields,
    showDuration
}: Omit<SectionBase, 'overlayRef' | 'messageInputRef'> & {
    showVideoFields: boolean;
    showDuration: boolean;
}) {
    return (
        <div className="space-y-3">
            {showVideoFields ? (
                <>
                    <div>
                        <span className={fieldLabel}>{overlayT.clipMode}</span>
                        <SelectField
                            value={overlay.clipMode}
                            disabled={controlsOff}
                            options={CLIP_MODES.map((m) => ({
                                value: m,
                                label: overlayT.modes[m]
                            }))}
                            onChange={(e) =>
                                patch({ clipMode: parseClipMode(e.target.value) }, true)
                            }
                        />
                    </div>
                    <div>
                        <div className="mb-1 flex items-baseline justify-between gap-2">
                            <span className={`${fieldLabel} mb-0`}>{overlayT.volume}</span>
                            <span className="text-[0.75rem] font-medium tabular-nums text-text-main">
                                {overlay.volume}%
                            </span>
                        </div>
                        <input
                            type="range"
                            min={0}
                            max={100}
                            value={overlay.volume}
                            disabled={controlsOff}
                            onChange={(e) =>
                                patch({ volume: clampVolume(Number(e.target.value)) })
                            }
                            className="w-full accent-primary disabled:opacity-50"
                        />
                    </div>
                </>
            ) : null}
            {showDuration ? (
            <div>
                <div className="mb-1 flex items-baseline justify-between gap-2">
                    <span className={`${fieldLabel} mb-0`}>{overlayT.maxDuration}</span>
                    <span className="text-[0.75rem] font-medium tabular-nums text-text-main">
                        {overlay.maxDurationSec}s
                    </span>
                </div>
                <input
                    type="range"
                    min={8}
                    max={45}
                    value={overlay.maxDurationSec}
                    disabled={controlsOff}
                    onChange={(e) =>
                        patch({
                            maxDurationSec: clampMaxDurationSec(Number(e.target.value))
                        })
                    }
                    className="w-full accent-primary disabled:opacity-50"
                />
            </div>
            ) : null}
            <div>
                <span className={fieldLabel}>{overlayT.fallback}</span>
                <SelectField
                    value={overlay.fallback}
                    disabled={controlsOff}
                    options={FALLBACKS.map((f) => ({
                        value: f,
                        label: overlayT.fallbackModes[f]
                    }))}
                    onChange={(e) =>
                        patch({ fallback: parseFallback(e.target.value) }, true)
                    }
                />
            </div>
        </div>
    );
}
