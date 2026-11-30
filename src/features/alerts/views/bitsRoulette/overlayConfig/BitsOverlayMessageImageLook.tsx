import {
    BITS_WINNER_HOLD_MAX_SEC,
    BITS_WINNER_HOLD_MIN_SEC,
    normalizeWinnerHoldSec,
    type BitsRouletteUrlConfig,
    type BitsReactionMode,
    type BitsWinnerCardStyle
} from '@/features/alerts/lib/bitsRouletteUrl';
import {
    BITS_CONFETTI_SOUND_IDS,
    normalizeConfettiSound,
    playBitsConfettiSound
} from '@/features/alerts/lib/bitsConfettiSound';
import { toolConfigInput } from '@/core/utils/tw';
import { SelectField } from '@/shared/ui/SelectField';
import type { Translations } from '@/core/i18n/locales/es';

export interface BitsOverlayMessageImageLookProps {
    bitsMode: BitsReactionMode;
    bitsConfig: BitsRouletteUrlConfig;
    bitsT: Translations['alerts']['bitsRoulette'];
    onBitsUpdate: (patch: Partial<BitsRouletteUrlConfig>) => void;
}

export function BitsOverlayMessageImageLook({
    bitsMode,
    bitsConfig,
    bitsT,
    onBitsUpdate
}: BitsOverlayMessageImageLookProps) {
    return (
        <>
            {bitsMode === 'message' ? (
                <div className="space-y-3">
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
                    <div className="flex items-center gap-2 text-[0.75rem] text-text-main">
                        <input
                            type="checkbox"
                            checked={bitsConfig.showDonor}
                            onChange={(e) => onBitsUpdate({ showDonor: e.target.checked })}
                            aria-label={bitsT.showDonor}
                            className="size-3.5 shrink-0 accent-primary"
                        />
                        <span className="select-none">{bitsT.showDonor}</span>
                    </div>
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
            ) : null}

            {bitsMode === 'image' ? (
                <div className="space-y-3">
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
                    <div className="flex items-center gap-2 text-[0.75rem] text-text-main">
                        <input
                            type="checkbox"
                            checked={bitsConfig.showDonor}
                            onChange={(e) => onBitsUpdate({ showDonor: e.target.checked })}
                            aria-label={bitsT.showDonor}
                            className="size-3.5 shrink-0 accent-primary"
                        />
                        <span className="select-none">{bitsT.showDonor}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[0.75rem] text-text-main">
                        <input
                            type="checkbox"
                            checked={bitsConfig.confetti}
                            onChange={(e) => {
                                const on = e.target.checked;
                                onBitsUpdate({
                                    confetti: on,
                                    ...(on && bitsConfig.confettiSound === 'none'
                                        ? { confettiSound: 'confetti' as const }
                                        : {})
                                });
                            }}
                            aria-label={bitsT.confetti}
                            className="size-3.5 shrink-0 accent-primary"
                        />
                        <span className="select-none">{bitsT.confetti}</span>
                    </div>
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
            ) : null}
        </>
    );
}