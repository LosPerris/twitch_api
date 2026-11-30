import type { RefObject } from 'react';
import {
    BITS_ALIGN_TO_OFFSET,
    BITS_FONT_FAMILIES,
    BITS_FONT_SIZES,
    BITS_LAYOUT_ALIGNS,
    BITS_MESSAGE_TEMPLATE_MAX,
    BITS_WINNER_HOLD_MAX_SEC,
    BITS_WINNER_HOLD_MIN_SEC,
    DEFAULT_BITS_SPIN_BANNER,
    normalizeBitsFontFamily,
    normalizeBitsFontSize,
    normalizeLayoutAlign,
    normalizeOptionalMessage,
    normalizeSpinBanner,
    normalizeWinnerHoldSec,
    type BitsFontFamily,
    type BitsFontSize,
    type BitsImagePickMode,
    type BitsLayoutAlign,
    type BitsRouletteUrlConfig,
    type BitsWinnerCardStyle
} from '@/features/alerts/lib/bitsRouletteUrl';
import {
    BITS_CONFETTI_SOUND_IDS,
    normalizeConfettiSound,
    playBitsConfettiSound
} from '@/features/alerts/lib/bitsConfettiSound';
import { toolConfigInput } from '@/core/utils/tw';
import { SelectField } from '@/shared/ui/SelectField';
import { SegmentToggle } from '@/shared/ui/SegmentToggle';
import { FlagToggle } from '@/shared/ui/FlagToggle';
import type { Translations } from '@/core/i18n/locales/es';

export type BitsOverlaySectionProps = {
    bitsConfig: BitsRouletteUrlConfig;
    bitsT: Translations['alerts']['bitsRoulette'];
    onBitsUpdate: (patch: Partial<BitsRouletteUrlConfig>) => void;
};

export function BitsOverlayBannerSection({
    bitsConfig,
    bitsT,
    onBitsUpdate,
    spinBannerInputRef,
    onInsertSpinBannerVar
}: BitsOverlaySectionProps & {
    spinBannerInputRef: RefObject<HTMLInputElement | null>;
    onInsertSpinBannerVar: (token: string) => void;
}) {
    return (
        <div className="space-y-3">
            <FlagToggle
                label={bitsT.spinBanner}
                hint={bitsT.spinBannerHint}
                checked={Boolean(bitsConfig.spinBanner)}
                onChange={(on) =>
                    onBitsUpdate({
                        spinBanner: on
                            ? normalizeSpinBanner(
                                  bitsConfig.spinBanner ||
                                      bitsT.spinBannerDefault ||
                                      DEFAULT_BITS_SPIN_BANNER
                              )
                            : ''
                    })
                }
                onLabel={bitsT.toggleOn}
                offLabel={bitsT.toggleOff}
            />
            {bitsConfig.spinBanner ? (
                <div className="space-y-1">
                    <label className="block text-[0.7rem] text-text-muted">
                        {bitsT.spinBannerText}
                        <input
                            ref={spinBannerInputRef}
                            type="text"
                            value={bitsConfig.spinBanner}
                            maxLength={80}
                            onChange={(e) =>
                                onBitsUpdate({
                                    spinBanner: normalizeSpinBanner(e.target.value)
                                })
                            }
                            placeholder={bitsT.spinBannerDefault || DEFAULT_BITS_SPIN_BANNER}
                            className={`${toolConfigInput} mt-1`}
                        />
                    </label>
                    <small className="flex flex-wrap items-center gap-x-1 gap-y-1 text-[0.6875rem] leading-snug text-text-muted">
                        <strong className="text-text-main">{bitsT.spinBannerVars}</strong>
                        {(['{name}', '{bits}'] as const).map((token) => (
                            <button
                                key={token}
                                type="button"
                                onClick={() => onInsertSpinBannerVar(token)}
                                title={bitsT.spinBannerInsertVar.replace('{var}', token)}
                                aria-label={bitsT.spinBannerInsertVar.replace('{var}', token)}
                                className="rounded border border-primary/30 bg-primary/15 px-1.5 py-0.5 font-mono text-[0.75rem] font-medium text-brand-text transition-colors hover:border-primary/50 hover:bg-primary/25 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary/40"
                            >
                                {token}
                            </button>
                        ))}
                    </small>
                </div>
            ) : null}
        </div>
    );
}

export function BitsOverlaySelectionSection({
    bitsConfig,
    bitsT,
    onBitsUpdate
}: BitsOverlaySectionProps) {
    return (
        <div className="space-y-3">
            <div>
                <p className="mb-1.5 text-[0.7rem] text-text-muted">{bitsT.imagePickMode}</p>
                <SegmentToggle
                    value={bitsConfig.imagePickMode}
                    aria-label={bitsT.imagePickMode}
                    onChange={(id) => onBitsUpdate({ imagePickMode: id as BitsImagePickMode })}
                    options={[
                        { id: 'sequential', label: bitsT.imagePickSequential },
                        { id: 'random', label: bitsT.imagePickRandom }
                    ]}
                />
                <p className="mt-1.5 text-[0.65rem] leading-snug text-text-muted">
                    {bitsConfig.imagePickMode === 'sequential'
                        ? bitsT.imagePickSequentialHint
                        : bitsT.imagePickRandomHint}
                </p>
            </div>
        </div>
    );
}

export function BitsOverlayTextSection({
    bitsConfig,
    bitsT,
    onBitsUpdate,
    showCaption
}: BitsOverlaySectionProps & { showCaption: boolean }) {
    return (
        <div className="space-y-3">
            {showCaption ? (
                <label className="block text-[0.7rem] text-text-muted">
                    {bitsT.imageCaption}
                    <input
                        type="text"
                        value={bitsConfig.messageTemplate}
                        maxLength={BITS_MESSAGE_TEMPLATE_MAX}
                        onChange={(e) =>
                            onBitsUpdate({
                                messageTemplate: normalizeOptionalMessage(e.target.value)
                            })
                        }
                        placeholder={bitsT.imageCaptionPlaceholder}
                        aria-label={bitsT.imageCaption}
                        className={`${toolConfigInput} mt-1 w-full`}
                    />
                    <span className="mt-1 block text-[0.65rem] leading-snug text-text-muted">
                        {bitsT.imageCaptionHint}
                    </span>
                </label>
            ) : null}
            <label className="block text-[0.7rem] text-text-muted">
                {bitsT.fontSize}
                <div className="mt-1">
                    <SelectField
                        value={bitsConfig.fontSize}
                        onChange={(e) =>
                            onBitsUpdate({
                                fontSize: normalizeBitsFontSize(e.target.value) as BitsFontSize
                            })
                        }
                        aria-label={bitsT.fontSize}
                        className="!w-full !max-w-none min-w-0"
                        options={BITS_FONT_SIZES.map((size) => ({
                            value: size,
                            label: bitsT.fontSizes[size]
                        }))}
                    />
                </div>
                <span className="mt-1 block text-[0.65rem] leading-snug text-text-muted">
                    {bitsT.fontSizeHint}
                </span>
            </label>
            <label className="block text-[0.7rem] text-text-muted">
                {bitsT.fontFamily}
                <div className="mt-1">
                    <SelectField
                        value={bitsConfig.fontFamily}
                        onChange={(e) =>
                            onBitsUpdate({
                                fontFamily: normalizeBitsFontFamily(e.target.value) as BitsFontFamily
                            })
                        }
                        aria-label={bitsT.fontFamily}
                        className="!w-full !max-w-none min-w-0"
                        options={BITS_FONT_FAMILIES.map((family) => ({
                            value: family,
                            label: bitsT.fontFamilies[family]
                        }))}
                    />
                </div>
                <span className="mt-1 block text-[0.65rem] leading-snug text-text-muted">
                    {bitsT.fontFamilyHint}
                </span>
            </label>
        </div>
    );
}

export function BitsOverlayLayoutSection({
    bitsConfig,
    bitsT,
    onBitsUpdate
}: BitsOverlaySectionProps) {
    return (
        <div className="space-y-3">
            <div>
                <p className="mb-1.5 text-[0.7rem] text-text-muted">{bitsT.layoutAlign}</p>
                <SegmentToggle
                    value={bitsConfig.layoutAlign}
                    aria-label={bitsT.layoutAlign}
                    buttonClassName="!px-1.5 !text-[0.7rem]"
                    onChange={(align) => {
                        const next = normalizeLayoutAlign(align) as BitsLayoutAlign;
                        onBitsUpdate({
                            layoutAlign: next,
                            layoutOffset: { ...BITS_ALIGN_TO_OFFSET[next] }
                        });
                    }}
                    options={BITS_LAYOUT_ALIGNS.map((align) => ({
                        id: align,
                        label: bitsT.layoutAligns[align]
                    }))}
                />
                <p className="mt-1.5 text-[0.65rem] leading-snug text-text-muted">
                    {bitsT.layoutAlignHint}
                </p>
            </div>
        </div>
    );
}

export function BitsOverlayCardSection({
    bitsConfig,
    bitsT,
    onBitsUpdate,
    showCardStyle
}: BitsOverlaySectionProps & { showCardStyle: boolean }) {
    return (
        <div className="space-y-3">
            {showCardStyle ? (
                <label className="block text-[0.7rem] text-text-muted">
                    {bitsT.cardStyle}
                    <div className="mt-1">
                        <SelectField
                            value={bitsConfig.cardStyle}
                            onChange={(e) =>
                                onBitsUpdate({
                                    cardStyle: e.target.value as BitsWinnerCardStyle
                                })
                            }
                            aria-label={bitsT.cardStyle}
                            className="!w-full !max-w-none min-w-0"
                            options={[
                                { value: 'glass', label: bitsT.cardGlass },
                                { value: 'solid', label: bitsT.cardSolid }
                            ]}
                        />
                    </div>
                </label>
            ) : null}
            <FlagToggle
                label={bitsT.showDonor}
                hint={bitsT.showDonorHint}
                checked={bitsConfig.showDonor}
                onChange={(showDonor) => onBitsUpdate({ showDonor })}
                onLabel={bitsT.toggleOn}
                offLabel={bitsT.toggleOff}
            />
            <label className="block text-[0.7rem] text-text-muted">
                {bitsT.winnerHold}
                <input
                    type="number"
                    min={BITS_WINNER_HOLD_MIN_SEC}
                    max={BITS_WINNER_HOLD_MAX_SEC}
                    step={1}
                    value={bitsConfig.winnerHoldSec}
                    onChange={(e) =>
                        onBitsUpdate({
                            winnerHoldSec: normalizeWinnerHoldSec(e.target.value)
                        })
                    }
                    aria-label={bitsT.winnerHold}
                    className={`${toolConfigInput} mt-1 w-full`}
                />
                <span className="mt-1 block text-[0.65rem] leading-snug text-text-muted">
                    {bitsT.winnerHoldHint}
                </span>
            </label>
        </div>
    );
}

export function BitsOverlayEffectsSection({
    bitsConfig,
    bitsT,
    onBitsUpdate
}: BitsOverlaySectionProps) {
    return (
        <div className="space-y-3">
            <FlagToggle
                label={bitsT.confetti}
                checked={bitsConfig.confetti}
                onChange={(on) =>
                    onBitsUpdate({
                        confetti: on,
                        ...(on && bitsConfig.confettiSound === 'none'
                            ? { confettiSound: 'confetti' as const }
                            : {})
                    })
                }
                onLabel={bitsT.toggleOn}
                offLabel={bitsT.toggleOff}
            />
            <label className="block text-[0.7rem] text-text-muted">
                {bitsT.confettiSound}
                <div className="mt-1 flex items-center gap-2">
                    <div className="min-w-0 flex-1">
                        <SelectField
                            value={bitsConfig.confettiSound}
                            onChange={(e) =>
                                onBitsUpdate({
                                    confettiSound: normalizeConfettiSound(e.target.value)
                                })
                            }
                            aria-label={bitsT.confettiSound}
                            className="!w-full !max-w-none min-w-0"
                            options={BITS_CONFETTI_SOUND_IDS.map((id) => ({
                                value: id,
                                label: bitsT.confettiSounds[id]
                            }))}
                        />
                    </div>
                    <button
                        type="button"
                        disabled={bitsConfig.confettiSound === 'none'}
                        onClick={() => playBitsConfettiSound(bitsConfig.confettiSound)}
                        className="shrink-0 rounded-md border border-border-subtle px-2 py-1.5 text-[0.7rem] font-medium text-text-main transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        {bitsT.confettiSoundPreview}
                    </button>
                </div>
            </label>
        </div>
    );
}
