import {
    clampOverlayColor,
    clampExitDelaySec,
    parseAnim,
    parseAnimSpeed,
    SHOUTOUT_ANIMS,
    SHOUTOUT_ANIM_SPEEDS,
    SHOUTOUT_COLOR_AUTO_FALLBACKS
} from '@/features/commands/lib/shoutoutOverlayPrefs';
import type { ShoutoutOverlayState } from '@/features/overlay/lib/types';
import { SelectField } from '@/shared/ui/SelectField';
import { ColorPicker } from '@/shared/ui/ColorPicker';
import { btnSecondary } from '@/core/utils/tw';
import { fieldLabel } from '@/features/commands/components/shoutoutOverlayConfigUi';
import { SegmentToggle } from '@/shared/ui/SegmentToggle';
import { FlagToggle } from '@/shared/ui/FlagToggle';
import type { ShoutoutStyleBlockProps } from '@/features/commands/components/shoutoutStyle/types';

type ColorKey =
    | 'accentColor'
    | 'nameColor'
    | 'gameColor'
    | 'messageTextColor'
    | 'chipColor'
    | 'messageBgColor';

const COLOR_ROWS: {
    key: ColorKey;
    labelKey:
        | 'accent'
        | 'nameColor'
        | 'gameColor'
        | 'messageTextColor'
        | 'chipColor'
        | 'messageBgColor';
    fallback: string;
}[] = [
    { key: 'accentColor', labelKey: 'accent', fallback: SHOUTOUT_COLOR_AUTO_FALLBACKS.accent },
    { key: 'nameColor', labelKey: 'nameColor', fallback: SHOUTOUT_COLOR_AUTO_FALLBACKS.name },
    { key: 'gameColor', labelKey: 'gameColor', fallback: SHOUTOUT_COLOR_AUTO_FALLBACKS.game },
    {
        key: 'messageTextColor',
        labelKey: 'messageTextColor',
        fallback: SHOUTOUT_COLOR_AUTO_FALLBACKS.messageText
    },
    { key: 'chipColor', labelKey: 'chipColor', fallback: SHOUTOUT_COLOR_AUTO_FALLBACKS.chip },
    {
        key: 'messageBgColor',
        labelKey: 'messageBgColor',
        fallback: SHOUTOUT_COLOR_AUTO_FALLBACKS.messageBg
    }
];

function colorInputValue(raw: string | undefined, fallback: string): string {
    return raw?.startsWith('#') ? raw : fallback;
}

export function ShoutoutStyleColors({
    overlay,
    overlayT,
    controlsOff,
    patch
}: ShoutoutStyleBlockProps) {
    return (
        <div className="space-y-3">
            <p className="text-[0.75rem] leading-snug text-text-muted">
                {overlayT.sectionColorsDesc}
            </p>
            {COLOR_ROWS.filter((row) => {
                if (row.key === 'gameColor') return overlay.showGame !== false;
                if (row.key === 'messageTextColor' || row.key === 'messageBgColor') {
                    return overlay.showMessage !== false;
                }
                return true;
            }).map(({ key, labelKey, fallback }) => {
                const value = overlay[key] as string | undefined;
                return (
                    <div
                        key={key}
                        className="flex flex-wrap items-center justify-between gap-2"
                    >
                        <span className={`${fieldLabel} mb-0`}>{overlayT[labelKey]}</span>
                        <div className="flex h-8 items-center gap-2">
                            <ColorPicker
                                size="md"
                                aria-label={overlayT[labelKey]}
                                value={colorInputValue(value, fallback)}
                                disabled={controlsOff}
                                onChange={(hex) =>
                                    patch(
                                        {
                                            [key]: clampOverlayColor(hex)
                                        } as Partial<ShoutoutOverlayState>,
                                        true
                                    )
                                }
                            />
                            <button
                                type="button"
                                disabled={controlsOff}
                                className={`${btnSecondary} h-8 !px-3 text-[0.75rem]`}
                                onClick={() =>
                                    patch(
                                        { [key]: 'auto' } as Partial<ShoutoutOverlayState>,
                                        true
                                    )
                                }
                            >
                                {overlayT.accentAuto}
                            </button>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

export function ShoutoutStyleMotion({
    overlay,
    overlayT,
    controlsOff,
    patch
}: ShoutoutStyleBlockProps) {
    return (
        <div className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
                <div>
                    <span className={fieldLabel}>{overlayT.enterAnim}</span>
                    <SelectField
                        value={overlay.enterAnim}
                        disabled={controlsOff}
                        options={SHOUTOUT_ANIMS.map((a) => ({
                            value: a,
                            label: overlayT.anims[a]
                        }))}
                        onChange={(e) =>
                            patch(
                                { enterAnim: parseAnim(e.target.value, 'slide') },
                                true
                            )
                        }
                    />
                </div>
                <div>
                    <span className={fieldLabel}>{overlayT.exitAnim}</span>
                    <SelectField
                        value={overlay.exitAnim}
                        disabled={controlsOff}
                        options={SHOUTOUT_ANIMS.map((a) => ({
                            value: a,
                            label: overlayT.anims[a]
                        }))}
                        onChange={(e) =>
                            patch(
                                { exitAnim: parseAnim(e.target.value, 'fade') },
                                true
                            )
                        }
                    />
                </div>
            </div>
            <div>
                <span className={fieldLabel}>{overlayT.animSpeed}</span>
                <SegmentToggle
                    value={overlay.animSpeed}
                    aria-label={overlayT.animSpeed}
                    disabled={controlsOff}
                    onChange={(speed) =>
                        patch({ animSpeed: parseAnimSpeed(speed) }, true)
                    }
                    options={SHOUTOUT_ANIM_SPEEDS.map((speed) => ({
                        id: speed,
                        label: overlayT.animSpeeds[speed]
                    }))}
                />
            </div>
            <FlagToggle
                label={overlayT.showProgress}
                hint={overlayT.progressHint}
                checked={overlay.showProgress !== false}
                disabled={controlsOff}
                onChange={(showProgress) => patch({ showProgress }, true)}
                onLabel={overlayT.progressOn}
                offLabel={overlayT.progressOff}
            />
            <div>
                <div className="mb-1 flex items-baseline justify-between gap-2">
                    <span className={`${fieldLabel} mb-0`}>{overlayT.exitDelay}</span>
                    <span className="text-[0.75rem] font-medium tabular-nums text-text-main">
                        {overlay.exitDelaySec}s
                    </span>
                </div>
                <input
                    type="range"
                    min={0}
                    max={5}
                    value={overlay.exitDelaySec}
                    disabled={controlsOff}
                    onChange={(e) =>
                        patch({
                            exitDelaySec: clampExitDelaySec(Number(e.target.value))
                        })
                    }
                    className="w-full accent-primary disabled:opacity-50"
                />
                <p className="mt-1.5 text-[0.6875rem] leading-snug text-text-muted">
                    {overlayT.exitDelayHint}
                </p>
            </div>
        </div>
    );
}

/** @deprecated Prefer ShoutoutStyleColors + ShoutoutStyleMotion */
export function ShoutoutStyleAccentMotion(props: ShoutoutStyleBlockProps) {
    return (
        <>
            <ShoutoutStyleColors {...props} />
            <ShoutoutStyleMotion {...props} />
        </>
    );
}
