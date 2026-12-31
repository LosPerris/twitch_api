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
    RAID_HOLD_MAX_SEC,
    RAID_HOLD_MIN_SEC,
    RAID_MESSAGE_TEMPLATE_MAX,
    raidOffsetsForAlign,
    normalizeAlertSoundVolume,
    normalizeBlockedLogins,
    normalizeRaidAnim,
    normalizeRaidAnimSpeed,
    normalizeRaidAvatarShape,
    normalizeRaidAvatarSize,
    normalizeRaidHoldSec,
    normalizeRaidOverlayColor,
    normalizeOptionalMessage,
    type RaidAlertUrlConfig,
    type RaidAnimMode,
    type RaidAnimSpeed,
    type RaidAvatarShape,
    type RaidAvatarSize
} from '@/features/alerts/lib/raidAlertUrl';
import { SHOUTOUT_ANIMS, SHOUTOUT_ANIM_SPEEDS } from '@/features/commands/lib/shoutoutOverlaySchema';
import { toolConfigInput } from '@/core/utils/tw';
import { AlertFrameFields, AlertTextChromeFields } from '@/features/alerts/components/AlertFrameFields';
import { SelectField } from '@/shared/ui/SelectField';
import { SegmentToggle } from '@/shared/ui/SegmentToggle';
import { FlagToggle } from '@/shared/ui/FlagToggle';
import { ColorPicker } from '@/shared/ui/ColorPicker';
import type { Translations } from '@/core/i18n/locales/es';

export type RaidOverlaySectionProps = {
    raidConfig: RaidAlertUrlConfig;
    raidT: Translations['alerts']['raidAlert'];
    onRaidUpdate: (patch: Partial<RaidAlertUrlConfig>) => void;
    onPreviewMotion?: () => void;
};

export function RaidOverlaySelectionSection({
    raidConfig,
    raidT,
    onRaidUpdate
}: RaidOverlaySectionProps) {
    return (
        <div className="space-y-3">
            <div>
                <p className="mb-1.5 text-[0.7rem] text-text-muted">{raidT.imagePickMode}</p>
                <SegmentToggle
                    value={raidConfig.imagePickMode}
                    aria-label={raidT.imagePickMode}
                    onChange={(id) => onRaidUpdate({ imagePickMode: id as BitsImagePickMode })}
                    options={[
                        { id: 'sequential', label: raidT.imagePickSequential },
                        { id: 'random', label: raidT.imagePickRandom }
                    ]}
                />
                <p className="mt-1.5 text-[0.65rem] leading-snug text-text-muted">
                    {raidConfig.imagePickMode === 'sequential'
                        ? raidT.imagePickSequentialHint
                        : raidT.imagePickRandomHint}
                </p>
            </div>
        </div>
    );
}

export function RaidOverlayTextSection({
    raidConfig,
    raidT,
    onRaidUpdate,
    showCaption
}: RaidOverlaySectionProps & { showCaption: boolean }) {
    return (
        <div className="space-y-3">
            {showCaption ? (
                <label className="block text-[0.7rem] text-text-muted">
                    {raidT.imageCaption}
                    <input
                        type="text"
                        value={raidConfig.messageTemplate}
                        maxLength={RAID_MESSAGE_TEMPLATE_MAX}
                        onChange={(e) =>
                            onRaidUpdate({
                                messageTemplate: normalizeOptionalMessage(e.target.value)
                            })
                        }
                        placeholder={raidT.imageCaptionPlaceholder}
                        aria-label={raidT.imageCaption}
                        className={`${toolConfigInput} mt-1 w-full`}
                    />
                    <span className="mt-1 block text-[0.65rem] leading-snug text-text-muted">
                        {raidT.imageCaptionHint}
                    </span>
                </label>
            ) : null}
            <label className="block text-[0.7rem] text-text-muted">
                {raidT.fontSize}
                <div className="mt-1">
                    <SelectField
                        value={raidConfig.fontSize}
                        onChange={(e) =>
                            onRaidUpdate({
                                fontSize: normalizeBitsFontSize(e.target.value) as BitsFontSize
                            })
                        }
                        aria-label={raidT.fontSize}
                        className="!w-full !max-w-none min-w-0"
                        options={BITS_FONT_SIZES.map((size) => ({
                            value: size,
                            label: raidT.fontSizes[size]
                        }))}
                    />
                </div>
                <span className="mt-1 block text-[0.65rem] leading-snug text-text-muted">
                    {raidT.fontSizeHint}
                </span>
            </label>
            <label className="block text-[0.7rem] text-text-muted">
                {raidT.fontFamily}
                <div className="mt-1">
                    <SelectField
                        value={raidConfig.fontFamily}
                        onChange={(e) =>
                            onRaidUpdate({
                                fontFamily: normalizeBitsFontFamily(
                                    e.target.value
                                ) as BitsFontFamily
                            })
                        }
                        aria-label={raidT.fontFamily}
                        className="!w-full !max-w-none min-w-0"
                        options={BITS_FONT_FAMILIES.map((family) => ({
                            value: family,
                            label: raidT.fontFamilies[family]
                        }))}
                    />
                </div>
                <span className="mt-1 block text-[0.65rem] leading-snug text-text-muted">
                    {raidT.fontFamilyHint}
                </span>
            </label>
            <div>
                <p className="mb-1.5 text-[0.7rem] text-text-muted">{raidT.textStyle}</p>
                <div className="flex flex-wrap gap-1.5">
                    {(
                        [
                            ['textBold', raidT.textBold],
                            ['textItalic', raidT.textItalic],
                            ['textUnderline', raidT.textUnderline],
                            ['textUppercase', raidT.textUppercase],
                            ['textShadow', raidT.textShadow]
                        ] as const
                    ).map(([key, label]) => {
                        const on = raidConfig[key];
                        return (
                            <button
                                key={key}
                                type="button"
                                aria-pressed={on}
                                onClick={() => onRaidUpdate({ [key]: !on })}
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
            <AlertTextChromeFields
                chrome={raidConfig}
                labels={raidT}
                onChange={onRaidUpdate}
            />
        </div>
    );
}

/** Selección + tipografía (y caption en modo imagen). */
export function RaidOverlayContentSection({
    raidConfig,
    raidT,
    onRaidUpdate,
    showCaption
}: RaidOverlaySectionProps & { showCaption: boolean }) {
    return (
        <div className="space-y-4">
            <RaidOverlaySelectionSection
                raidConfig={raidConfig}
                raidT={raidT}
                onRaidUpdate={onRaidUpdate}
            />
            <RaidOverlayTextSection
                raidConfig={raidConfig}
                raidT={raidT}
                onRaidUpdate={onRaidUpdate}
                showCaption={showCaption}
            />
        </div>
    );
}

export function RaidOverlayLayoutSection({
    raidConfig,
    raidT,
    onRaidUpdate
}: RaidOverlaySectionProps) {
    return (
        <div className="space-y-3">
            <div>
                <p className="mb-1.5 text-[0.7rem] text-text-muted">{raidT.layoutAlign}</p>
                <SegmentToggle
                    value={raidConfig.layoutAlign}
                    aria-label={raidT.layoutAlign}
                    buttonClassName="!px-1.5 !text-[0.7rem]"
                    onChange={(align) => {
                        onRaidUpdate(raidOffsetsForAlign(align));
                    }}
                    options={BITS_LAYOUT_ALIGNS.map((align) => ({
                        id: align,
                        label: raidT.layoutAligns[align]
                    }))}
                />
                <p className="mt-1.5 text-[0.65rem] leading-snug text-text-muted">
                    {raidT.layoutAlignHint}
                </p>
            </div>
            <button
                type="button"
                onClick={() => onRaidUpdate(raidOffsetsForAlign(raidConfig.layoutAlign))}
                className="inline-flex h-8 w-full items-center justify-center rounded-md border border-border-subtle px-3 text-[0.75rem] font-medium text-text-main transition hover:bg-white/5"
            >
                {raidT.resetLayerOffsets}
            </button>
        </div>
    );
}

export function RaidOverlayCardSection({
    raidConfig,
    raidT,
    onRaidUpdate,
    showCardStyle
}: RaidOverlaySectionProps & { showCardStyle: boolean }) {
    return (
        <div className="space-y-3">
            {showCardStyle ? (
                <AlertFrameFields chrome={raidConfig} labels={raidT} onChange={onRaidUpdate} />
            ) : null}
            <label className="block text-[0.7rem] text-text-muted">
                {raidT.holdSec}
                <input
                    type="number"
                    min={RAID_HOLD_MIN_SEC}
                    max={RAID_HOLD_MAX_SEC}
                    step={1}
                    value={raidConfig.holdSec}
                    onChange={(e) =>
                        onRaidUpdate({
                            holdSec: normalizeRaidHoldSec(e.target.value)
                        })
                    }
                    aria-label={raidT.holdSec}
                    className={`${toolConfigInput} mt-1 w-full`}
                />
                <span className="mt-1 block text-[0.65rem] leading-snug text-text-muted">
                    {raidT.holdSecHint}
                </span>
            </label>
        </div>
    );
}

export function RaidOverlayMotionSection({
    raidConfig,
    raidT,
    onRaidUpdate,
    onPreviewMotion
}: RaidOverlaySectionProps) {
    return (
        <div className="space-y-3">
            <label className="block text-[0.7rem] text-text-muted">
                {raidT.enterAnim}
                <div className="mt-1">
                    <SelectField
                        value={raidConfig.enterAnim}
                        onChange={(e) =>
                            onRaidUpdate({
                                enterAnim: normalizeRaidAnim(e.target.value) as RaidAnimMode
                            })
                        }
                        aria-label={raidT.enterAnim}
                        className="!w-full !max-w-none min-w-0"
                        options={SHOUTOUT_ANIMS.map((id) => ({
                            value: id,
                            label: raidT.animModes[id]
                        }))}
                    />
                </div>
            </label>
            <label className="block text-[0.7rem] text-text-muted">
                {raidT.exitAnim}
                <div className="mt-1">
                    <SelectField
                        value={raidConfig.exitAnim}
                        onChange={(e) =>
                            onRaidUpdate({
                                exitAnim: normalizeRaidAnim(e.target.value) as RaidAnimMode
                            })
                        }
                        aria-label={raidT.exitAnim}
                        className="!w-full !max-w-none min-w-0"
                        options={SHOUTOUT_ANIMS.map((id) => ({
                            value: id,
                            label: raidT.animModes[id]
                        }))}
                    />
                </div>
            </label>
            <label className="block text-[0.7rem] text-text-muted">
                {raidT.animSpeed}
                <div className="mt-1">
                    <SelectField
                        value={raidConfig.animSpeed}
                        onChange={(e) =>
                            onRaidUpdate({
                                animSpeed: normalizeRaidAnimSpeed(
                                    e.target.value
                                ) as RaidAnimSpeed
                            })
                        }
                        aria-label={raidT.animSpeed}
                        className="!w-full !max-w-none min-w-0"
                        options={SHOUTOUT_ANIM_SPEEDS.map((id) => ({
                            value: id,
                            label: raidT.animSpeeds[id]
                        }))}
                    />
                </div>
            </label>
            <label className="block text-[0.7rem] text-text-muted">
                {raidT.alertSound}
                <div className="mt-1 flex items-center gap-2">
                    <div className="min-w-0 flex-1">
                        <SelectField
                            value={raidConfig.alertSound}
                            onChange={(e) =>
                                onRaidUpdate({
                                    alertSound: normalizeConfettiSound(e.target.value)
                                })
                            }
                            aria-label={raidT.alertSound}
                            className="!w-full !max-w-none min-w-0"
                            options={BITS_CONFETTI_SOUND_IDS.map((id) => ({
                                value: id,
                                label: raidT.confettiSounds[id]
                            }))}
                        />
                    </div>
                    {raidConfig.alertSound !== 'none' ? (
                    <button
                        type="button"
                        onClick={() =>
                            playBitsConfettiSound(
                                raidConfig.alertSound,
                                raidConfig.alertSoundVolume
                            )
                        }
                        className="shrink-0 rounded-md border border-border-subtle px-2 py-1.5 text-[0.7rem] font-medium text-text-main transition hover:bg-white/5"
                    >
                        {raidT.alertSoundPreview}
                    </button>
                    ) : null}
                </div>
            </label>
            {raidConfig.alertSound === 'none' ? null : (
            <label className="block text-[0.7rem] text-text-muted">
                {raidT.alertSoundVolume}
                <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={raidConfig.alertSoundVolume}
                    onChange={(e) =>
                        onRaidUpdate({
                            alertSoundVolume: normalizeAlertSoundVolume(e.target.value)
                        })
                    }
                    aria-label={raidT.alertSoundVolume}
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
                    {raidT.previewReplay}
                </button>
            ) : null}
        </div>
    );
}

export function RaidOverlayAvatarSection({
    raidConfig,
    raidT,
    onRaidUpdate
}: RaidOverlaySectionProps) {
    return (
        <div className="space-y-3">
            <FlagToggle
                label={raidT.showAvatar}
                checked={raidConfig.showAvatar}
                onChange={(on) => onRaidUpdate({ showAvatar: on })}
                onLabel={raidT.toggleOn}
                offLabel={raidT.toggleOff}
            />
            <div className="flex flex-wrap items-center gap-1.5">
                <button
                    type="button"
                    aria-pressed={raidConfig.showViewersBadge !== false}
                    onClick={() =>
                        onRaidUpdate({
                            showViewersBadge: !(raidConfig.showViewersBadge !== false)
                        })
                    }
                    className={`rounded-md border px-2 py-1 text-[0.7rem] font-semibold transition ${
                        raidConfig.showViewersBadge !== false
                            ? 'border-primary/50 bg-primary/20 text-brand-text'
                            : 'border-border-subtle text-text-muted hover:border-border-strong hover:text-text-main'
                    }`}
                >
                    {raidT.showViewersBadge}
                </button>
            </div>
            {raidConfig.showAvatar ? (
            <>
            <label className="block text-[0.7rem] text-text-muted">
                {raidT.avatarSize}
                <div className="mt-1">
                    <SelectField
                        value={raidConfig.avatarSize}
                        onChange={(e) =>
                            onRaidUpdate({
                                avatarSize: normalizeRaidAvatarSize(
                                    e.target.value
                                ) as RaidAvatarSize
                            })
                        }
                        aria-label={raidT.avatarSize}
                        className="!w-full !max-w-none min-w-0"
                        options={(['sm', 'md', 'lg'] as const).map((id) => ({
                            value: id,
                            label: raidT.avatarSizes[id]
                        }))}
                    />
                </div>
            </label>
            <label className="block text-[0.7rem] text-text-muted">
                {raidT.avatarShape}
                <div className="mt-1">
                    <SelectField
                        value={raidConfig.avatarShape}
                        onChange={(e) =>
                            onRaidUpdate({
                                avatarShape: normalizeRaidAvatarShape(
                                    e.target.value
                                ) as RaidAvatarShape
                            })
                        }
                        aria-label={raidT.avatarShape}
                        className="!w-full !max-w-none min-w-0"
                        options={(['circle', 'rounded', 'square'] as const).map((id) => ({
                            value: id,
                            label: raidT.avatarShapes[id]
                        }))}
                    />
                </div>
            </label>
            </>
            ) : null}
        </div>
    );
}

export function RaidOverlayColorsSection({
    raidConfig,
    raidT,
    onRaidUpdate,
    showCardBg = true
}: RaidOverlaySectionProps & { showCardBg?: boolean }) {
    const text = normalizeRaidOverlayColor(raidConfig.textColor);
    const bg = normalizeRaidOverlayColor(raidConfig.cardBg);
    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between gap-3 rounded-lg border border-border-subtle bg-bg-secondary px-2.5 py-1.5">
                <span className="text-[0.7rem] text-text-muted">{raidT.textColor}</span>
                <div className="flex items-center gap-2">
                    <ColorPicker
                        value={text === 'auto' ? '#ffffff' : text}
                        onChange={(hex) => onRaidUpdate({ textColor: hex as `#${string}` })}
                        aria-label={raidT.textColor}
                        size="sm"
                    />
                    <button
                        type="button"
                        className="text-[0.65rem] font-medium text-brand-text hover:underline"
                        onClick={() => onRaidUpdate({ textColor: 'auto' })}
                    >
                        {raidT.colorAuto}
                    </button>
                </div>
            </div>
            {showCardBg ? (
                <div className="flex items-center justify-between gap-3 rounded-lg border border-border-subtle bg-bg-secondary px-2.5 py-1.5">
                    <span className="text-[0.7rem] text-text-muted">{raidT.cardBg}</span>
                    <div className="flex items-center gap-2">
                        <ColorPicker
                            value={bg === 'auto' ? '#1a1a24' : bg}
                            onChange={(hex) => onRaidUpdate({ cardBg: hex as `#${string}` })}
                            aria-label={raidT.cardBg}
                            size="sm"
                        />
                        <button
                            type="button"
                            className="text-[0.65rem] font-medium text-brand-text hover:underline"
                            onClick={() => onRaidUpdate({ cardBg: 'auto' })}
                        >
                            {raidT.colorAuto}
                        </button>
                    </div>
                </div>
            ) : null}
        </div>
    );
}

/** Avatar + colores + marco + duración. */
export function RaidOverlayBlockSection({
    raidConfig,
    raidT,
    onRaidUpdate,
    showCardStyle
}: RaidOverlaySectionProps & { showCardStyle: boolean }) {
    const cardStyle = raidConfig.frameShape === 'none' ? 'none' : raidConfig.cardStyle;
    return (
        <div className="space-y-4">
            <RaidOverlayAvatarSection
                raidConfig={raidConfig}
                raidT={raidT}
                onRaidUpdate={onRaidUpdate}
            />
            <RaidOverlayColorsSection
                raidConfig={raidConfig}
                raidT={raidT}
                onRaidUpdate={onRaidUpdate}
                showCardBg={showCardStyle && cardStyle !== 'none'}
            />
            <RaidOverlayCardSection
                raidConfig={raidConfig}
                raidT={raidT}
                onRaidUpdate={onRaidUpdate}
                showCardStyle={showCardStyle}
            />
        </div>
    );
}

export function RaidOverlayFiltersSection({
    raidConfig,
    raidT,
    onRaidUpdate
}: RaidOverlaySectionProps) {
    return (
        <div className="space-y-3">
            <FlagToggle
                label={raidT.ignoreKnownBots}
                checked={raidConfig.ignoreKnownBots}
                onChange={(on) => onRaidUpdate({ ignoreKnownBots: on })}
                onLabel={raidT.toggleOn}
                offLabel={raidT.toggleOff}
            />
            <p className="text-[0.65rem] leading-snug text-text-muted">
                {raidT.ignoreKnownBotsHint}
            </p>
            <label className="block text-[0.7rem] text-text-muted">
                {raidT.blockedLogins}
                <input
                    type="text"
                    value={raidConfig.blockedLogins.join(', ')}
                    onChange={(e) =>
                        onRaidUpdate({
                            blockedLogins: normalizeBlockedLogins(e.target.value)
                        })
                    }
                    placeholder={raidT.blockedLoginsPlaceholder}
                    aria-label={raidT.blockedLogins}
                    className={`${toolConfigInput} mt-1 w-full`}
                />
                <span className="mt-1 block text-[0.65rem] leading-snug text-text-muted">
                    {raidT.blockedLoginsHint}
                </span>
            </label>
        </div>
    );
}

/** Solo modo imagen (como Bits): confeti. El sonido de alerta vive en Animación. */
export function RaidOverlayEffectsSection({
    raidConfig,
    raidT,
    onRaidUpdate
}: RaidOverlaySectionProps) {
    return (
        <div className="space-y-3">
            <FlagToggle
                label={raidT.confetti}
                checked={raidConfig.confetti}
                onChange={(on) =>
                    onRaidUpdate({
                        confetti: on,
                        ...(on && raidConfig.confettiSound === 'none'
                            ? { confettiSound: 'confetti' as const }
                            : {})
                    })
                }
                onLabel={raidT.toggleOn}
                offLabel={raidT.toggleOff}
            />
            {raidConfig.confetti ? (
            <label className="block text-[0.7rem] text-text-muted">
                {raidT.confettiSound}
                <div className="mt-1 flex items-center gap-2">
                    <div className="min-w-0 flex-1">
                        <SelectField
                            value={raidConfig.confettiSound}
                            onChange={(e) =>
                                onRaidUpdate({
                                    confettiSound: normalizeConfettiSound(e.target.value)
                                })
                            }
                            aria-label={raidT.confettiSound}
                            className="!w-full !max-w-none min-w-0"
                            options={BITS_CONFETTI_SOUND_IDS.map((id) => ({
                                value: id,
                                label: raidT.confettiSounds[id]
                            }))}
                        />
                    </div>
                    {raidConfig.confettiSound !== 'none' ? (
                    <button
                        type="button"
                        onClick={() => playBitsConfettiSound(raidConfig.confettiSound)}
                        className="shrink-0 rounded-md border border-border-subtle px-2 py-1.5 text-[0.7rem] font-medium text-text-main transition hover:bg-white/5"
                    >
                        {raidT.confettiSoundPreview}
                    </button>
                    ) : null}
                </div>
            </label>
            ) : null}
        </div>
    );
}
