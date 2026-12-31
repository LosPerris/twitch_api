import {
    BITS_FONT_FAMILIES,
    BITS_FONT_SIZES,
    BITS_LAYOUT_ALIGNS,
    normalizeBitsFontFamily,
    normalizeBitsFontSize,
    type BitsFontFamily,
    type BitsFontSize,
    type BitsImagePickMode
} from '@/features/alerts/lib/bitsRouletteUrl';
import {
    BITS_CONFETTI_SOUND_IDS,
    normalizeConfettiSound,
    playBitsConfettiSound
} from '@/features/alerts/lib/bitsConfettiSound';
import {
    FOLLOW_HOLD_MAX_SEC,
    FOLLOW_HOLD_MIN_SEC,
    FOLLOW_MESSAGE_TEMPLATE_MAX,
    followOffsetsForAlign,
    normalizeAlertSoundVolume,
    normalizeBlockedLogins,
    normalizeFollowAnim,
    normalizeFollowAnimSpeed,
    normalizeFollowAvatarShape,
    normalizeFollowAvatarSize,
    followCardFromChrome,
    normalizeFollowFrameShape,
    normalizeFollowHoldSec,
    normalizeFollowOverlayColor,
    normalizeOptionalMessage,
    type FollowAlertUrlConfig,
    type FollowAnimMode,
    type FollowAnimSpeed,
    type FollowAvatarShape,
    type FollowAvatarSize,
} from '@/features/alerts/lib/followAlertUrl';
import { SHOUTOUT_ANIMS, SHOUTOUT_ANIM_SPEEDS } from '@/features/commands/lib/shoutoutOverlaySchema';
import { toolConfigInput } from '@/core/utils/tw';
import { SelectField } from '@/shared/ui/SelectField';
import { SegmentToggle } from '@/shared/ui/SegmentToggle';
import { FlagToggle } from '@/shared/ui/FlagToggle';
import { ColorPicker } from '@/shared/ui/ColorPicker';
import type { Translations } from '@/core/i18n/locales/es';

export type FollowOverlaySectionProps = {
    followConfig: FollowAlertUrlConfig;
    followT: Translations['alerts']['followAlert'];
    onFollowUpdate: (patch: Partial<FollowAlertUrlConfig>) => void;
    onPreviewMotion?: () => void;
};

export function FollowOverlaySelectionSection({
    followConfig,
    followT,
    onFollowUpdate
}: FollowOverlaySectionProps) {
    return (
        <div className="space-y-3">
            <div>
                <p className="mb-1.5 text-[0.7rem] text-text-muted">{followT.imagePickMode}</p>
                <SegmentToggle
                    value={followConfig.imagePickMode}
                    aria-label={followT.imagePickMode}
                    onChange={(id) => onFollowUpdate({ imagePickMode: id as BitsImagePickMode })}
                    options={[
                        { id: 'sequential', label: followT.imagePickSequential },
                        { id: 'random', label: followT.imagePickRandom }
                    ]}
                />
                <p className="mt-1.5 text-[0.65rem] leading-snug text-text-muted">
                    {followConfig.imagePickMode === 'sequential'
                        ? followT.imagePickSequentialHint
                        : followT.imagePickRandomHint}
                </p>
            </div>
        </div>
    );
}

export function FollowOverlayTextSection({
    followConfig,
    followT,
    onFollowUpdate,
    showCaption
}: FollowOverlaySectionProps & { showCaption: boolean }) {
    return (
        <div className="space-y-3">
            {showCaption ? (
                <label className="block text-[0.7rem] text-text-muted">
                    {followT.imageCaption}
                    <input
                        type="text"
                        value={followConfig.messageTemplate}
                        maxLength={FOLLOW_MESSAGE_TEMPLATE_MAX}
                        onChange={(e) =>
                            onFollowUpdate({
                                messageTemplate: normalizeOptionalMessage(e.target.value)
                            })
                        }
                        placeholder={followT.imageCaptionPlaceholder}
                        aria-label={followT.imageCaption}
                        className={`${toolConfigInput} mt-1 w-full`}
                    />
                    <span className="mt-1 block text-[0.65rem] leading-snug text-text-muted">
                        {followT.imageCaptionHint}
                    </span>
                </label>
            ) : null}
            <label className="block text-[0.7rem] text-text-muted">
                {followT.fontSize}
                <div className="mt-1">
                    <SelectField
                        value={followConfig.fontSize}
                        onChange={(e) =>
                            onFollowUpdate({
                                fontSize: normalizeBitsFontSize(e.target.value) as BitsFontSize
                            })
                        }
                        aria-label={followT.fontSize}
                        className="!w-full !max-w-none min-w-0"
                        options={BITS_FONT_SIZES.map((size) => ({
                            value: size,
                            label: followT.fontSizes[size]
                        }))}
                    />
                </div>
                <span className="mt-1 block text-[0.65rem] leading-snug text-text-muted">
                    {followT.fontSizeHint}
                </span>
            </label>
            <label className="block text-[0.7rem] text-text-muted">
                {followT.fontFamily}
                <div className="mt-1">
                    <SelectField
                        value={followConfig.fontFamily}
                        onChange={(e) =>
                            onFollowUpdate({
                                fontFamily: normalizeBitsFontFamily(
                                    e.target.value
                                ) as BitsFontFamily
                            })
                        }
                        aria-label={followT.fontFamily}
                        className="!w-full !max-w-none min-w-0"
                        options={BITS_FONT_FAMILIES.map((family) => ({
                            value: family,
                            label: followT.fontFamilies[family]
                        }))}
                    />
                </div>
                <span className="mt-1 block text-[0.65rem] leading-snug text-text-muted">
                    {followT.fontFamilyHint}
                </span>
            </label>
            <div>
                <p className="mb-1.5 text-[0.7rem] text-text-muted">{followT.textStyle}</p>
                <div className="flex flex-wrap gap-1.5">
                    {(
                        [
                            ['textBold', followT.textBold],
                            ['textItalic', followT.textItalic],
                            ['textUnderline', followT.textUnderline],
                            ['textUppercase', followT.textUppercase],
                            ['textShadow', followT.textShadow]
                        ] as const
                    ).map(([key, label]) => {
                        const on = followConfig[key];
                        return (
                            <button
                                key={key}
                                type="button"
                                aria-pressed={on}
                                onClick={() => onFollowUpdate({ [key]: !on })}
                                className={`rounded-md border px-2.5 py-1 text-[0.7rem] font-medium transition ${
                                    on
                                        ? 'border-primary/50 bg-primary/20 text-brand-text'
                                        : 'border-border-subtle text-text-muted hover:bg-white/5'
                                }`}
                            >
                                {label}
                            </button>
                        );
                    })}
                </div>
            </div>
            <ChromeRange
                label={followT.letterSpacing}
                value={followConfig.letterSpacing}
                min={-4}
                max={16}
                onChange={(letterSpacing) => onFollowUpdate({ letterSpacing })}
            />
            <ChromeRange
                label={followT.textOpacity}
                value={followConfig.textOpacity}
                min={20}
                max={100}
                onChange={(textOpacity) => onFollowUpdate({ textOpacity })}
            />
            <ChromeRange
                label={followT.outlineWidth}
                value={followConfig.outlineWidth}
                min={0}
                max={6}
                onChange={(outlineWidth) => onFollowUpdate({ outlineWidth })}
            />
        </div>
    );
}

function ChromeRange({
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

/** Selección + tipografía (y caption en modo imagen). */
export function FollowOverlayContentSection({
    followConfig,
    followT,
    onFollowUpdate,
    showCaption
}: FollowOverlaySectionProps & { showCaption: boolean }) {
    return (
        <div className="space-y-4">
            <FollowOverlaySelectionSection
                followConfig={followConfig}
                followT={followT}
                onFollowUpdate={onFollowUpdate}
            />
            <FollowOverlayTextSection
                followConfig={followConfig}
                followT={followT}
                onFollowUpdate={onFollowUpdate}
                showCaption={showCaption}
            />
        </div>
    );
}

export function FollowOverlayLayoutSection({
    followConfig,
    followT,
    onFollowUpdate
}: FollowOverlaySectionProps) {
    return (
        <div className="space-y-3">
            <div>
                <p className="mb-1.5 text-[0.7rem] text-text-muted">{followT.layoutAlign}</p>
                <SegmentToggle
                    value={followConfig.layoutAlign}
                    aria-label={followT.layoutAlign}
                    buttonClassName="!px-1.5 !text-[0.7rem]"
                    onChange={(align) => {
                        onFollowUpdate(followOffsetsForAlign(align));
                    }}
                    options={BITS_LAYOUT_ALIGNS.map((align) => ({
                        id: align,
                        label: followT.layoutAligns[align]
                    }))}
                />
                <p className="mt-1.5 text-[0.65rem] leading-snug text-text-muted">
                    {followT.layoutAlignHint}
                </p>
            </div>
            <button
                type="button"
                onClick={() => onFollowUpdate(followOffsetsForAlign(followConfig.layoutAlign))}
                className="inline-flex h-8 w-full items-center justify-center rounded-md border border-border-subtle px-3 text-[0.75rem] font-medium text-text-main transition hover:bg-white/5"
            >
                {followT.resetLayerOffsets}
            </button>
        </div>
    );
}

export function FollowOverlayCardSection({
    followConfig,
    followT,
    onFollowUpdate,
    showCardStyle
}: FollowOverlaySectionProps & { showCardStyle: boolean }) {
    return (
        <div className="space-y-3">
            {showCardStyle ? (
                <div className="space-y-3">
                    <div>
                        <p className="mb-1.5 text-[0.7rem] text-text-muted">{followT.cardStyle}</p>
                        <SegmentToggle
                            value={followConfig.frameShape}
                            aria-label={followT.cardStyle}
                            buttonClassName="!px-1.5 !text-[0.65rem]"
                            onChange={(id) => {
                                const frameShape = normalizeFollowFrameShape(id) ?? 'card';
                                const blurPx = frameShape === 'none' ? 0 : followConfig.blurPx;
                                onFollowUpdate({
                                    frameShape,
                                    blurPx,
                                    borderWidth: frameShape === 'none' ? 0 : followConfig.borderWidth,
                                    cardStyle: followCardFromChrome(frameShape, blurPx)
                                });
                            }}
                            options={(['none', 'card', 'pill'] as const).map((id) => ({
                                id,
                                label: followT.frameShapes[id]
                            }))}
                        />
                    </div>
                    {followConfig.frameShape !== 'none' ? (
                        <>
                            <ChromeRange
                                label={followT.borderWidth}
                                value={followConfig.borderWidth}
                                min={0}
                                max={8}
                                onChange={(borderWidth) => onFollowUpdate({ borderWidth })}
                            />
                            <ChromeRange
                                label={followT.radiusPx}
                                value={followConfig.radiusPx}
                                min={0}
                                max={48}
                                onChange={(radiusPx) => onFollowUpdate({ radiusPx })}
                            />
                            <ChromeRange
                                label={followT.blurPx}
                                value={followConfig.blurPx}
                                min={0}
                                max={40}
                                onChange={(blurPx) =>
                                    onFollowUpdate({
                                        blurPx,
                                        cardStyle: followCardFromChrome(followConfig.frameShape, blurPx)
                                    })
                                }
                            />
                            <ChromeRange
                                label={followT.frameOpacity}
                                value={followConfig.frameOpacity}
                                min={0}
                                max={100}
                                onChange={(frameOpacity) => onFollowUpdate({ frameOpacity })}
                            />
                        </>
                    ) : null}
                </div>
            ) : null}
            <label className="block text-[0.7rem] text-text-muted">
                {followT.holdSec}
                <input
                    type="number"
                    min={FOLLOW_HOLD_MIN_SEC}
                    max={FOLLOW_HOLD_MAX_SEC}
                    step={1}
                    value={followConfig.holdSec}
                    onChange={(e) =>
                        onFollowUpdate({
                            holdSec: normalizeFollowHoldSec(e.target.value)
                        })
                    }
                    aria-label={followT.holdSec}
                    className={`${toolConfigInput} mt-1 w-full`}
                />
                <span className="mt-1 block text-[0.65rem] leading-snug text-text-muted">
                    {followT.holdSecHint}
                </span>
            </label>
        </div>
    );
}

export function FollowOverlayMotionSection({
    followConfig,
    followT,
    onFollowUpdate,
    onPreviewMotion
}: FollowOverlaySectionProps) {
    return (
        <div className="space-y-3">
            <label className="block text-[0.7rem] text-text-muted">
                {followT.enterAnim}
                <div className="mt-1">
                    <SelectField
                        value={followConfig.enterAnim}
                        onChange={(e) =>
                            onFollowUpdate({
                                enterAnim: normalizeFollowAnim(e.target.value) as FollowAnimMode
                            })
                        }
                        aria-label={followT.enterAnim}
                        className="!w-full !max-w-none min-w-0"
                        options={SHOUTOUT_ANIMS.map((id) => ({
                            value: id,
                            label: followT.animModes[id]
                        }))}
                    />
                </div>
            </label>
            <label className="block text-[0.7rem] text-text-muted">
                {followT.exitAnim}
                <div className="mt-1">
                    <SelectField
                        value={followConfig.exitAnim}
                        onChange={(e) =>
                            onFollowUpdate({
                                exitAnim: normalizeFollowAnim(e.target.value) as FollowAnimMode
                            })
                        }
                        aria-label={followT.exitAnim}
                        className="!w-full !max-w-none min-w-0"
                        options={SHOUTOUT_ANIMS.map((id) => ({
                            value: id,
                            label: followT.animModes[id]
                        }))}
                    />
                </div>
            </label>
            <label className="block text-[0.7rem] text-text-muted">
                {followT.animSpeed}
                <div className="mt-1">
                    <SelectField
                        value={followConfig.animSpeed}
                        onChange={(e) =>
                            onFollowUpdate({
                                animSpeed: normalizeFollowAnimSpeed(
                                    e.target.value
                                ) as FollowAnimSpeed
                            })
                        }
                        aria-label={followT.animSpeed}
                        className="!w-full !max-w-none min-w-0"
                        options={SHOUTOUT_ANIM_SPEEDS.map((id) => ({
                            value: id,
                            label: followT.animSpeeds[id]
                        }))}
                    />
                </div>
            </label>
            <label className="block text-[0.7rem] text-text-muted">
                {followT.alertSound}
                <div className="mt-1 flex items-center gap-2">
                    <div className="min-w-0 flex-1">
                        <SelectField
                            value={followConfig.alertSound}
                            onChange={(e) =>
                                onFollowUpdate({
                                    alertSound: normalizeConfettiSound(e.target.value)
                                })
                            }
                            aria-label={followT.alertSound}
                            className="!w-full !max-w-none min-w-0"
                            options={BITS_CONFETTI_SOUND_IDS.map((id) => ({
                                value: id,
                                label: followT.confettiSounds[id]
                            }))}
                        />
                    </div>
                    {followConfig.alertSound !== 'none' ? (
                    <button
                        type="button"
                        onClick={() =>
                            playBitsConfettiSound(
                                followConfig.alertSound,
                                followConfig.alertSoundVolume
                            )
                        }
                        className="shrink-0 rounded-md border border-border-subtle px-2 py-1.5 text-[0.7rem] font-medium text-text-main transition hover:bg-white/5"
                    >
                        {followT.alertSoundPreview}
                    </button>
                    ) : null}
                </div>
            </label>
            {followConfig.alertSound === 'none' ? null : (
            <label className="block text-[0.7rem] text-text-muted">
                {followT.alertSoundVolume}
                <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={followConfig.alertSoundVolume}
                    onChange={(e) =>
                        onFollowUpdate({
                            alertSoundVolume: normalizeAlertSoundVolume(e.target.value)
                        })
                    }
                    aria-label={followT.alertSoundVolume}
                    className="mt-2 w-full accent-primary"
                />
            </label>
            )}
            {onPreviewMotion ? (
                <button
                    type="button"
                    onClick={onPreviewMotion}
                    className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-md border border-border-subtle px-3 text-[0.75rem] font-medium text-text-main transition hover:bg-white/5"
                >
                    {followT.previewReplay}
                </button>
            ) : null}
        </div>
    );
}

export function FollowOverlayAvatarSection({
    followConfig,
    followT,
    onFollowUpdate
}: FollowOverlaySectionProps) {
    return (
        <div className="space-y-3">
            <FlagToggle
                label={followT.showAvatar}
                checked={followConfig.showAvatar}
                onChange={(on) => onFollowUpdate({ showAvatar: on })}
                onLabel={followT.toggleOn}
                offLabel={followT.toggleOff}
            />
            {followConfig.showAvatar ? (
            <>
            <label className="block text-[0.7rem] text-text-muted">
                {followT.avatarSize}
                <div className="mt-1">
                    <SelectField
                        value={followConfig.avatarSize}
                        onChange={(e) =>
                            onFollowUpdate({
                                avatarSize: normalizeFollowAvatarSize(
                                    e.target.value
                                ) as FollowAvatarSize
                            })
                        }
                        aria-label={followT.avatarSize}
                        className="!w-full !max-w-none min-w-0"
                        options={(['sm', 'md', 'lg'] as const).map((id) => ({
                            value: id,
                            label: followT.avatarSizes[id]
                        }))}
                    />
                </div>
            </label>
            <label className="block text-[0.7rem] text-text-muted">
                {followT.avatarShape}
                <div className="mt-1">
                    <SelectField
                        value={followConfig.avatarShape}
                        onChange={(e) =>
                            onFollowUpdate({
                                avatarShape: normalizeFollowAvatarShape(
                                    e.target.value
                                ) as FollowAvatarShape
                            })
                        }
                        aria-label={followT.avatarShape}
                        className="!w-full !max-w-none min-w-0"
                        options={(['circle', 'rounded', 'square'] as const).map((id) => ({
                            value: id,
                            label: followT.avatarShapes[id]
                        }))}
                    />
                </div>
            </label>
            </>
            ) : null}
        </div>
    );
}

export function FollowOverlayColorsSection({
    followConfig,
    followT,
    onFollowUpdate,
    showCardBg = true
}: FollowOverlaySectionProps & { showCardBg?: boolean }) {
    const text = normalizeFollowOverlayColor(followConfig.textColor);
    const bg = normalizeFollowOverlayColor(followConfig.cardBg);
    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between gap-3 rounded-lg border border-border-subtle bg-bg-secondary px-2.5 py-1.5">
                <span className="text-[0.7rem] text-text-muted">{followT.textColor}</span>
                <div className="flex items-center gap-2">
                    <ColorPicker
                        value={text === 'auto' ? '#ffffff' : text}
                        onChange={(hex) => onFollowUpdate({ textColor: hex as `#${string}` })}
                        aria-label={followT.textColor}
                        size="sm"
                    />
                    <button
                        type="button"
                        className="text-[0.65rem] font-medium text-brand-text hover:underline"
                        onClick={() => onFollowUpdate({ textColor: 'auto' })}
                    >
                        {followT.colorAuto}
                    </button>
                </div>
            </div>
            {showCardBg ? (
                <div className="flex items-center justify-between gap-3 rounded-lg border border-border-subtle bg-bg-secondary px-2.5 py-1.5">
                    <span className="text-[0.7rem] text-text-muted">{followT.cardBg}</span>
                    <div className="flex items-center gap-2">
                        <ColorPicker
                            value={bg === 'auto' ? '#1a1a24' : bg}
                            onChange={(hex) => onFollowUpdate({ cardBg: hex as `#${string}` })}
                            aria-label={followT.cardBg}
                            size="sm"
                        />
                        <button
                            type="button"
                            className="text-[0.65rem] font-medium text-brand-text hover:underline"
                            onClick={() => onFollowUpdate({ cardBg: 'auto' })}
                        >
                            {followT.colorAuto}
                        </button>
                    </div>
                </div>
            ) : null}
        </div>
    );
}

/** Avatar + colores + marco + duración. */
export function FollowOverlayBlockSection({
    followConfig,
    followT,
    onFollowUpdate,
    showCardStyle
}: FollowOverlaySectionProps & { showCardStyle: boolean }) {
    const cardStyle = followConfig.frameShape === 'none' ? 'none' : followConfig.cardStyle;
    return (
        <div className="space-y-4">
            <FollowOverlayAvatarSection
                followConfig={followConfig}
                followT={followT}
                onFollowUpdate={onFollowUpdate}
            />
            <FollowOverlayColorsSection
                followConfig={followConfig}
                followT={followT}
                onFollowUpdate={onFollowUpdate}
                showCardBg={showCardStyle && cardStyle !== 'none'}
            />
            <FollowOverlayCardSection
                followConfig={followConfig}
                followT={followT}
                onFollowUpdate={onFollowUpdate}
                showCardStyle={showCardStyle}
            />
        </div>
    );
}

export function FollowOverlayFiltersSection({
    followConfig,
    followT,
    onFollowUpdate
}: FollowOverlaySectionProps) {
    return (
        <div className="space-y-3">
            <FlagToggle
                label={followT.ignoreKnownBots}
                checked={followConfig.ignoreKnownBots}
                onChange={(on) => onFollowUpdate({ ignoreKnownBots: on })}
                onLabel={followT.toggleOn}
                offLabel={followT.toggleOff}
            />
            <p className="text-[0.65rem] leading-snug text-text-muted">
                {followT.ignoreKnownBotsHint}
            </p>
            <label className="block text-[0.7rem] text-text-muted">
                {followT.blockedLogins}
                <input
                    type="text"
                    value={followConfig.blockedLogins.join(', ')}
                    onChange={(e) =>
                        onFollowUpdate({
                            blockedLogins: normalizeBlockedLogins(e.target.value)
                        })
                    }
                    placeholder={followT.blockedLoginsPlaceholder}
                    aria-label={followT.blockedLogins}
                    className={`${toolConfigInput} mt-1 w-full`}
                />
                <span className="mt-1 block text-[0.65rem] leading-snug text-text-muted">
                    {followT.blockedLoginsHint}
                </span>
            </label>
        </div>
    );
}

/** Solo modo imagen (como Bits): confeti. El sonido de alerta vive en Animación. */
export function FollowOverlayEffectsSection({
    followConfig,
    followT,
    onFollowUpdate
}: FollowOverlaySectionProps) {
    return (
        <div className="space-y-3">
            <FlagToggle
                label={followT.confetti}
                checked={followConfig.confetti}
                onChange={(on) =>
                    onFollowUpdate({
                        confetti: on,
                        ...(on && followConfig.confettiSound === 'none'
                            ? { confettiSound: 'confetti' as const }
                            : {})
                    })
                }
                onLabel={followT.toggleOn}
                offLabel={followT.toggleOff}
            />
            {followConfig.confetti ? (
            <label className="block text-[0.7rem] text-text-muted">
                {followT.confettiSound}
                <div className="mt-1 flex items-center gap-2">
                    <div className="min-w-0 flex-1">
                        <SelectField
                            value={followConfig.confettiSound}
                            onChange={(e) =>
                                onFollowUpdate({
                                    confettiSound: normalizeConfettiSound(e.target.value)
                                })
                            }
                            aria-label={followT.confettiSound}
                            className="!w-full !max-w-none min-w-0"
                            options={BITS_CONFETTI_SOUND_IDS.map((id) => ({
                                value: id,
                                label: followT.confettiSounds[id]
                            }))}
                        />
                    </div>
                    {followConfig.confettiSound !== 'none' ? (
                    <button
                        type="button"
                        onClick={() => playBitsConfettiSound(followConfig.confettiSound)}
                        className="shrink-0 rounded-md border border-border-subtle px-2 py-1.5 text-[0.7rem] font-medium text-text-main transition hover:bg-white/5"
                    >
                        {followT.confettiSoundPreview}
                    </button>
                    ) : null}
                </div>
            </label>
            ) : null}
        </div>
    );
}
