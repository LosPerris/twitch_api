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
    SUBSCRIBE_HOLD_MAX_SEC,
    SUBSCRIBE_HOLD_MIN_SEC,
    SUBSCRIBE_MESSAGE_TEMPLATE_MAX,
    subscribeOffsetsForAlign,
    normalizeAlertSoundVolume,
    normalizeBlockedLogins,
    normalizeSubscribeAnim,
    normalizeSubscribeAnimSpeed,
    normalizeSubscribeAvatarShape,
    normalizeSubscribeAvatarSize,
    normalizeSubscribeHoldSec,
    normalizeSubscribeOverlayColor,
    normalizeOptionalMessage,
    type SubscribeAlertUrlConfig,
    type SubscribeAnimMode,
    type SubscribeAnimSpeed,
    type SubscribeAvatarShape,
    type SubscribeAvatarSize
} from '@/features/alerts/lib/subscribeAlertUrl';
import { SHOUTOUT_ANIMS, SHOUTOUT_ANIM_SPEEDS } from '@/features/commands/lib/shoutoutOverlaySchema';
import { toolConfigInput } from '@/core/utils/tw';
import { AlertFrameFields, AlertTextChromeFields } from '@/features/alerts/components/AlertFrameFields';
import { SelectField } from '@/shared/ui/SelectField';
import { SegmentToggle } from '@/shared/ui/SegmentToggle';
import { FlagToggle } from '@/shared/ui/FlagToggle';
import { ColorPicker } from '@/shared/ui/ColorPicker';
import type { Translations } from '@/core/i18n/locales/es';

export type SubscribeOverlaySectionProps = {
    subscribeConfig: SubscribeAlertUrlConfig;
    subscribeT: Translations['alerts']['subscribeAlert'];
    onSubscribeUpdate: (patch: Partial<SubscribeAlertUrlConfig>) => void;
    onPreviewMotion?: () => void;
};

export function SubscribeOverlaySelectionSection({
    subscribeConfig,
    subscribeT,
    onSubscribeUpdate
}: SubscribeOverlaySectionProps) {
    return (
        <div className="space-y-3">
            <div>
                <p className="mb-1.5 text-[0.7rem] text-text-muted">{subscribeT.imagePickMode}</p>
                <SegmentToggle
                    value={subscribeConfig.imagePickMode}
                    aria-label={subscribeT.imagePickMode}
                    onChange={(id) => onSubscribeUpdate({ imagePickMode: id as BitsImagePickMode })}
                    options={[
                        { id: 'sequential', label: subscribeT.imagePickSequential },
                        { id: 'random', label: subscribeT.imagePickRandom }
                    ]}
                />
                <p className="mt-1.5 text-[0.65rem] leading-snug text-text-muted">
                    {subscribeConfig.imagePickMode === 'sequential'
                        ? subscribeT.imagePickSequentialHint
                        : subscribeT.imagePickRandomHint}
                </p>
            </div>
        </div>
    );
}

export function SubscribeOverlayTextSection({
    subscribeConfig,
    subscribeT,
    onSubscribeUpdate,
    showCaption
}: SubscribeOverlaySectionProps & { showCaption: boolean }) {
    return (
        <div className="space-y-3">
            {showCaption ? (
                <label className="block text-[0.7rem] text-text-muted">
                    {subscribeT.imageCaption}
                    <input
                        type="text"
                        value={subscribeConfig.messageTemplate}
                        maxLength={SUBSCRIBE_MESSAGE_TEMPLATE_MAX}
                        onChange={(e) =>
                            onSubscribeUpdate({
                                messageTemplate: normalizeOptionalMessage(e.target.value)
                            })
                        }
                        placeholder={subscribeT.imageCaptionPlaceholder}
                        aria-label={subscribeT.imageCaption}
                        className={`${toolConfigInput} mt-1 w-full`}
                    />
                    <span className="mt-1 block text-[0.65rem] leading-snug text-text-muted">
                        {subscribeT.imageCaptionHint}
                    </span>
                </label>
            ) : null}
            <label className="block text-[0.7rem] text-text-muted">
                {subscribeT.fontSize}
                <div className="mt-1">
                    <SelectField
                        value={subscribeConfig.fontSize}
                        onChange={(e) =>
                            onSubscribeUpdate({
                                fontSize: normalizeBitsFontSize(e.target.value) as BitsFontSize
                            })
                        }
                        aria-label={subscribeT.fontSize}
                        className="!w-full !max-w-none min-w-0"
                        options={BITS_FONT_SIZES.map((size) => ({
                            value: size,
                            label: subscribeT.fontSizes[size]
                        }))}
                    />
                </div>
                <span className="mt-1 block text-[0.65rem] leading-snug text-text-muted">
                    {subscribeT.fontSizeHint}
                </span>
            </label>
            <label className="block text-[0.7rem] text-text-muted">
                {subscribeT.fontFamily}
                <div className="mt-1">
                    <SelectField
                        value={subscribeConfig.fontFamily}
                        onChange={(e) =>
                            onSubscribeUpdate({
                                fontFamily: normalizeBitsFontFamily(
                                    e.target.value
                                ) as BitsFontFamily
                            })
                        }
                        aria-label={subscribeT.fontFamily}
                        className="!w-full !max-w-none min-w-0"
                        options={BITS_FONT_FAMILIES.map((family) => ({
                            value: family,
                            label: subscribeT.fontFamilies[family]
                        }))}
                    />
                </div>
                <span className="mt-1 block text-[0.65rem] leading-snug text-text-muted">
                    {subscribeT.fontFamilyHint}
                </span>
            </label>
            <div>
                <p className="mb-1.5 text-[0.7rem] text-text-muted">{subscribeT.textStyle}</p>
                <div className="flex flex-wrap gap-1.5">
                    {(
                        [
                            ['textBold', subscribeT.textBold],
                            ['textItalic', subscribeT.textItalic],
                            ['textUnderline', subscribeT.textUnderline],
                            ['textUppercase', subscribeT.textUppercase],
                            ['textShadow', subscribeT.textShadow]
                        ] as const
                    ).map(([key, label]) => {
                        const on = subscribeConfig[key];
                        return (
                            <button
                                key={key}
                                type="button"
                                aria-pressed={on}
                                onClick={() => onSubscribeUpdate({ [key]: !on })}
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
                chrome={subscribeConfig}
                labels={subscribeT}
                onChange={onSubscribeUpdate}
            />
        </div>
    );
}

/** Selección + tipografía (y caption en modo imagen). */
export function SubscribeOverlayContentSection({
    subscribeConfig,
    subscribeT,
    onSubscribeUpdate,
    showCaption
}: SubscribeOverlaySectionProps & { showCaption: boolean }) {
    return (
        <div className="space-y-4">
            <SubscribeOverlaySelectionSection
                subscribeConfig={subscribeConfig}
                subscribeT={subscribeT}
                onSubscribeUpdate={onSubscribeUpdate}
            />
            <SubscribeOverlayTextSection
                subscribeConfig={subscribeConfig}
                subscribeT={subscribeT}
                onSubscribeUpdate={onSubscribeUpdate}
                showCaption={showCaption}
            />
        </div>
    );
}

export function SubscribeOverlayLayoutSection({
    subscribeConfig,
    subscribeT,
    onSubscribeUpdate
}: SubscribeOverlaySectionProps) {
    return (
        <div className="space-y-3">
            <div>
                <p className="mb-1.5 text-[0.7rem] text-text-muted">{subscribeT.layoutAlign}</p>
                <SegmentToggle
                    value={subscribeConfig.layoutAlign}
                    aria-label={subscribeT.layoutAlign}
                    buttonClassName="!px-1.5 !text-[0.7rem]"
                    onChange={(align) => {
                        onSubscribeUpdate(subscribeOffsetsForAlign(align));
                    }}
                    options={BITS_LAYOUT_ALIGNS.map((align) => ({
                        id: align,
                        label: subscribeT.layoutAligns[align]
                    }))}
                />
                <p className="mt-1.5 text-[0.65rem] leading-snug text-text-muted">
                    {subscribeT.layoutAlignHint}
                </p>
            </div>
            <button
                type="button"
                onClick={() => onSubscribeUpdate(subscribeOffsetsForAlign(subscribeConfig.layoutAlign))}
                className="inline-flex h-8 w-full items-center justify-center rounded-md border border-border-subtle px-3 text-[0.75rem] font-medium text-text-main transition hover:bg-white/5"
            >
                {subscribeT.resetLayerOffsets}
            </button>
        </div>
    );
}

export function SubscribeOverlayCardSection({
    subscribeConfig,
    subscribeT,
    onSubscribeUpdate,
    showCardStyle
}: SubscribeOverlaySectionProps & { showCardStyle: boolean }) {
    return (
        <div className="space-y-3">
            {showCardStyle ? (
                <AlertFrameFields
                    chrome={subscribeConfig}
                    labels={subscribeT}
                    onChange={onSubscribeUpdate}
                />
            ) : null}
            <label className="block text-[0.7rem] text-text-muted">
                {subscribeT.holdSec}
                <input
                    type="number"
                    min={SUBSCRIBE_HOLD_MIN_SEC}
                    max={SUBSCRIBE_HOLD_MAX_SEC}
                    step={1}
                    value={subscribeConfig.holdSec}
                    onChange={(e) =>
                        onSubscribeUpdate({
                            holdSec: normalizeSubscribeHoldSec(e.target.value)
                        })
                    }
                    aria-label={subscribeT.holdSec}
                    className={`${toolConfigInput} mt-1 w-full`}
                />
                <span className="mt-1 block text-[0.65rem] leading-snug text-text-muted">
                    {subscribeT.holdSecHint}
                </span>
            </label>
        </div>
    );
}

export function SubscribeOverlayMotionSection({
    subscribeConfig,
    subscribeT,
    onSubscribeUpdate,
    onPreviewMotion
}: SubscribeOverlaySectionProps) {
    return (
        <div className="space-y-3">
            <label className="block text-[0.7rem] text-text-muted">
                {subscribeT.enterAnim}
                <div className="mt-1">
                    <SelectField
                        value={subscribeConfig.enterAnim}
                        onChange={(e) =>
                            onSubscribeUpdate({
                                enterAnim: normalizeSubscribeAnim(e.target.value) as SubscribeAnimMode
                            })
                        }
                        aria-label={subscribeT.enterAnim}
                        className="!w-full !max-w-none min-w-0"
                        options={SHOUTOUT_ANIMS.map((id) => ({
                            value: id,
                            label: subscribeT.animModes[id]
                        }))}
                    />
                </div>
            </label>
            <label className="block text-[0.7rem] text-text-muted">
                {subscribeT.exitAnim}
                <div className="mt-1">
                    <SelectField
                        value={subscribeConfig.exitAnim}
                        onChange={(e) =>
                            onSubscribeUpdate({
                                exitAnim: normalizeSubscribeAnim(e.target.value) as SubscribeAnimMode
                            })
                        }
                        aria-label={subscribeT.exitAnim}
                        className="!w-full !max-w-none min-w-0"
                        options={SHOUTOUT_ANIMS.map((id) => ({
                            value: id,
                            label: subscribeT.animModes[id]
                        }))}
                    />
                </div>
            </label>
            <label className="block text-[0.7rem] text-text-muted">
                {subscribeT.animSpeed}
                <div className="mt-1">
                    <SelectField
                        value={subscribeConfig.animSpeed}
                        onChange={(e) =>
                            onSubscribeUpdate({
                                animSpeed: normalizeSubscribeAnimSpeed(
                                    e.target.value
                                ) as SubscribeAnimSpeed
                            })
                        }
                        aria-label={subscribeT.animSpeed}
                        className="!w-full !max-w-none min-w-0"
                        options={SHOUTOUT_ANIM_SPEEDS.map((id) => ({
                            value: id,
                            label: subscribeT.animSpeeds[id]
                        }))}
                    />
                </div>
            </label>
            <label className="block text-[0.7rem] text-text-muted">
                {subscribeT.alertSound}
                <div className="mt-1 flex items-center gap-2">
                    <div className="min-w-0 flex-1">
                        <SelectField
                            value={subscribeConfig.alertSound}
                            onChange={(e) =>
                                onSubscribeUpdate({
                                    alertSound: normalizeConfettiSound(e.target.value)
                                })
                            }
                            aria-label={subscribeT.alertSound}
                            className="!w-full !max-w-none min-w-0"
                            options={BITS_CONFETTI_SOUND_IDS.map((id) => ({
                                value: id,
                                label: subscribeT.confettiSounds[id]
                            }))}
                        />
                    </div>
                    {subscribeConfig.alertSound !== 'none' ? (
                    <button
                        type="button"
                        onClick={() =>
                            playBitsConfettiSound(
                                subscribeConfig.alertSound,
                                subscribeConfig.alertSoundVolume
                            )
                        }
                        className="shrink-0 rounded-md border border-border-subtle px-2 py-1.5 text-[0.7rem] font-medium text-text-main transition hover:bg-white/5"
                    >
                        {subscribeT.alertSoundPreview}
                    </button>
                    ) : null}
                </div>
            </label>
            {subscribeConfig.alertSound === 'none' ? null : (
            <label className="block text-[0.7rem] text-text-muted">
                {subscribeT.alertSoundVolume}
                <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={subscribeConfig.alertSoundVolume}
                    onChange={(e) =>
                        onSubscribeUpdate({
                            alertSoundVolume: normalizeAlertSoundVolume(e.target.value)
                        })
                    }
                    aria-label={subscribeT.alertSoundVolume}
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
                    {subscribeT.previewReplay}
                </button>
            ) : null}
        </div>
    );
}

export function SubscribeOverlayAvatarSection({
    subscribeConfig,
    subscribeT,
    onSubscribeUpdate
}: SubscribeOverlaySectionProps) {
    return (
        <div className="space-y-3">
            <FlagToggle
                label={subscribeT.showAvatar}
                checked={subscribeConfig.showAvatar}
                onChange={(on) => onSubscribeUpdate({ showAvatar: on })}
                onLabel={subscribeT.toggleOn}
                offLabel={subscribeT.toggleOff}
            />
            {subscribeConfig.showAvatar ? (
            <>
            <label className="block text-[0.7rem] text-text-muted">
                {subscribeT.avatarSize}
                <div className="mt-1">
                    <SelectField
                        value={subscribeConfig.avatarSize}
                        onChange={(e) =>
                            onSubscribeUpdate({
                                avatarSize: normalizeSubscribeAvatarSize(
                                    e.target.value
                                ) as SubscribeAvatarSize
                            })
                        }
                        aria-label={subscribeT.avatarSize}
                        className="!w-full !max-w-none min-w-0"
                        options={(['sm', 'md', 'lg'] as const).map((id) => ({
                            value: id,
                            label: subscribeT.avatarSizes[id]
                        }))}
                    />
                </div>
            </label>
            <label className="block text-[0.7rem] text-text-muted">
                {subscribeT.avatarShape}
                <div className="mt-1">
                    <SelectField
                        value={subscribeConfig.avatarShape}
                        onChange={(e) =>
                            onSubscribeUpdate({
                                avatarShape: normalizeSubscribeAvatarShape(
                                    e.target.value
                                ) as SubscribeAvatarShape
                            })
                        }
                        aria-label={subscribeT.avatarShape}
                        className="!w-full !max-w-none min-w-0"
                        options={(['circle', 'rounded', 'square'] as const).map((id) => ({
                            value: id,
                            label: subscribeT.avatarShapes[id]
                        }))}
                    />
                </div>
            </label>
            </>
            ) : null}
        </div>
    );
}

export function SubscribeOverlayColorsSection({
    subscribeConfig,
    subscribeT,
    onSubscribeUpdate,
    showCardBg = true
}: SubscribeOverlaySectionProps & { showCardBg?: boolean }) {
    const text = normalizeSubscribeOverlayColor(subscribeConfig.textColor);
    const bg = normalizeSubscribeOverlayColor(subscribeConfig.cardBg);
    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between gap-3 rounded-lg border border-border-subtle bg-bg-secondary px-2.5 py-1.5">
                <span className="text-[0.7rem] text-text-muted">{subscribeT.textColor}</span>
                <div className="flex items-center gap-2">
                    <ColorPicker
                        value={text === 'auto' ? '#ffffff' : text}
                        onChange={(hex) => onSubscribeUpdate({ textColor: hex as `#${string}` })}
                        aria-label={subscribeT.textColor}
                        size="sm"
                    />
                    <button
                        type="button"
                        className="text-[0.65rem] font-medium text-brand-text hover:underline"
                        onClick={() => onSubscribeUpdate({ textColor: 'auto' })}
                    >
                        {subscribeT.colorAuto}
                    </button>
                </div>
            </div>
            {showCardBg ? (
                <div className="flex items-center justify-between gap-3 rounded-lg border border-border-subtle bg-bg-secondary px-2.5 py-1.5">
                    <span className="text-[0.7rem] text-text-muted">{subscribeT.cardBg}</span>
                    <div className="flex items-center gap-2">
                        <ColorPicker
                            value={bg === 'auto' ? '#1a1a24' : bg}
                            onChange={(hex) => onSubscribeUpdate({ cardBg: hex as `#${string}` })}
                            aria-label={subscribeT.cardBg}
                            size="sm"
                        />
                        <button
                            type="button"
                            className="text-[0.65rem] font-medium text-brand-text hover:underline"
                            onClick={() => onSubscribeUpdate({ cardBg: 'auto' })}
                        >
                            {subscribeT.colorAuto}
                        </button>
                    </div>
                </div>
            ) : null}
        </div>
    );
}

function CompactChip({
    label,
    active,
    onClick
}: {
    label: string;
    active: boolean;
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-pressed={active}
            className={`rounded-md border px-2 py-1 text-[0.7rem] font-semibold transition ${
                active
                    ? 'border-primary/50 bg-primary/20 text-brand-text'
                    : 'border-border-subtle text-text-muted hover:border-border-strong hover:text-text-main'
            }`}
        >
            {label}
        </button>
    );
}

export function SubscribeOverlayBadgesSection({
    subscribeConfig,
    subscribeT,
    onSubscribeUpdate
}: SubscribeOverlaySectionProps) {
    return (
        <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="text-[0.65rem] font-bold uppercase tracking-wide text-text-muted">
                    {subscribeT.sectionBadges}
                </span>
                <CompactChip
                    label={subscribeT.showTierBadge}
                    active={subscribeConfig.showTierBadge !== false}
                    onClick={() =>
                        onSubscribeUpdate({
                            showTierBadge: !(subscribeConfig.showTierBadge !== false)
                        })
                    }
                />
                <CompactChip
                    label={subscribeT.showMonthsBadge}
                    active={subscribeConfig.showMonthsBadge !== false}
                    onClick={() =>
                        onSubscribeUpdate({
                            showMonthsBadge: !(subscribeConfig.showMonthsBadge !== false)
                        })
                    }
                />
                <CompactChip
                    label={subscribeT.showGiftBadge}
                    active={subscribeConfig.showGiftBadge !== false}
                    onClick={() =>
                        onSubscribeUpdate({
                            showGiftBadge: !(subscribeConfig.showGiftBadge !== false)
                        })
                    }
                />
            </div>
            <label className="flex flex-wrap items-center gap-2 text-[0.7rem] text-text-muted">
                <span className="shrink-0">{subscribeT.tierDisplay}</span>
                <SelectField
                    value={subscribeConfig.tierDisplay === 'raw' ? 'raw' : 'label'}
                    onChange={(e) =>
                        onSubscribeUpdate({
                            tierDisplay: e.target.value === 'raw' ? 'raw' : 'label'
                        })
                    }
                    aria-label={subscribeT.tierDisplay}
                    className="!w-auto min-w-[10rem]"
                    options={[
                        { value: 'label', label: subscribeT.tierDisplayLabel },
                        { value: 'raw', label: subscribeT.tierDisplayRaw }
                    ]}
                />
            </label>
        </div>
    );
}

/** Avatar + badges + colores + marco + duración. */
export function SubscribeOverlayBlockSection({
    subscribeConfig,
    subscribeT,
    onSubscribeUpdate,
    showCardStyle
}: SubscribeOverlaySectionProps & { showCardStyle: boolean }) {
    const cardStyle = subscribeConfig.frameShape === 'none' ? 'none' : subscribeConfig.cardStyle;
    return (
        <div className="space-y-4">
            <SubscribeOverlayAvatarSection
                subscribeConfig={subscribeConfig}
                subscribeT={subscribeT}
                onSubscribeUpdate={onSubscribeUpdate}
            />
            <SubscribeOverlayBadgesSection
                subscribeConfig={subscribeConfig}
                subscribeT={subscribeT}
                onSubscribeUpdate={onSubscribeUpdate}
            />
            <SubscribeOverlayColorsSection
                subscribeConfig={subscribeConfig}
                subscribeT={subscribeT}
                onSubscribeUpdate={onSubscribeUpdate}
                showCardBg={showCardStyle && cardStyle !== 'none'}
            />
            <SubscribeOverlayCardSection
                subscribeConfig={subscribeConfig}
                subscribeT={subscribeT}
                onSubscribeUpdate={onSubscribeUpdate}
                showCardStyle={showCardStyle}
            />
        </div>
    );
}

export function SubscribeOverlayFiltersSection({
    subscribeConfig,
    subscribeT,
    onSubscribeUpdate
}: SubscribeOverlaySectionProps) {
    return (
        <div className="space-y-3">
            <div>
                <div className="mb-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <p className="text-[0.7rem] font-bold uppercase tracking-wide text-text-muted">
                        {subscribeT.sectionEventTypes}
                    </p>
                    <p className="min-w-0 flex-1 truncate text-[0.65rem] text-text-muted">
                        {subscribeT.sectionEventTypesHint}
                    </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                    <CompactChip
                        label={subscribeT.alertNew}
                        active={subscribeConfig.alertNew !== false}
                        onClick={() =>
                            onSubscribeUpdate({
                                alertNew: !(subscribeConfig.alertNew !== false)
                            })
                        }
                    />
                    <CompactChip
                        label={subscribeT.alertResub}
                        active={subscribeConfig.alertResub !== false}
                        onClick={() =>
                            onSubscribeUpdate({
                                alertResub: !(subscribeConfig.alertResub !== false)
                            })
                        }
                    />
                    <CompactChip
                        label={subscribeT.alertGift}
                        active={subscribeConfig.alertGift !== false}
                        onClick={() =>
                            onSubscribeUpdate({
                                alertGift: !(subscribeConfig.alertGift !== false)
                            })
                        }
                    />
                </div>
            </div>
            <FlagToggle
                label={subscribeT.ignoreKnownBots}
                checked={subscribeConfig.ignoreKnownBots}
                onChange={(on) => onSubscribeUpdate({ ignoreKnownBots: on })}
                onLabel={subscribeT.toggleOn}
                offLabel={subscribeT.toggleOff}
            />
            <p className="text-[0.65rem] leading-snug text-text-muted">
                {subscribeT.ignoreKnownBotsHint}
            </p>
            <label className="block text-[0.7rem] text-text-muted">
                {subscribeT.blockedLogins}
                <input
                    type="text"
                    value={subscribeConfig.blockedLogins.join(', ')}
                    onChange={(e) =>
                        onSubscribeUpdate({
                            blockedLogins: normalizeBlockedLogins(e.target.value)
                        })
                    }
                    placeholder={subscribeT.blockedLoginsPlaceholder}
                    aria-label={subscribeT.blockedLogins}
                    className={`${toolConfigInput} mt-1 w-full`}
                />
                <span className="mt-1 block text-[0.65rem] leading-snug text-text-muted">
                    {subscribeT.blockedLoginsHint}
                </span>
            </label>
        </div>
    );
}

/** Solo modo imagen (como Bits): confeti. El sonido de alerta vive en Animación. */
export function SubscribeOverlayEffectsSection({
    subscribeConfig,
    subscribeT,
    onSubscribeUpdate
}: SubscribeOverlaySectionProps) {
    return (
        <div className="space-y-3">
            <FlagToggle
                label={subscribeT.confetti}
                checked={subscribeConfig.confetti}
                onChange={(on) =>
                    onSubscribeUpdate({
                        confetti: on,
                        ...(on && subscribeConfig.confettiSound === 'none'
                            ? { confettiSound: 'confetti' as const }
                            : {})
                    })
                }
                onLabel={subscribeT.toggleOn}
                offLabel={subscribeT.toggleOff}
            />
            {subscribeConfig.confetti ? (
            <label className="block text-[0.7rem] text-text-muted">
                {subscribeT.confettiSound}
                <div className="mt-1 flex items-center gap-2">
                    <div className="min-w-0 flex-1">
                        <SelectField
                            value={subscribeConfig.confettiSound}
                            onChange={(e) =>
                                onSubscribeUpdate({
                                    confettiSound: normalizeConfettiSound(e.target.value)
                                })
                            }
                            aria-label={subscribeT.confettiSound}
                            className="!w-full !max-w-none min-w-0"
                            options={BITS_CONFETTI_SOUND_IDS.map((id) => ({
                                value: id,
                                label: subscribeT.confettiSounds[id]
                            }))}
                        />
                    </div>
                    {subscribeConfig.confettiSound !== 'none' ? (
                    <button
                        type="button"
                        onClick={() => playBitsConfettiSound(subscribeConfig.confettiSound)}
                        className="shrink-0 rounded-md border border-border-subtle px-2 py-1.5 text-[0.7rem] font-medium text-text-main transition hover:bg-white/5"
                    >
                        {subscribeT.confettiSoundPreview}
                    </button>
                    ) : null}
                </div>
            </label>
            ) : null}
        </div>
    );
}
