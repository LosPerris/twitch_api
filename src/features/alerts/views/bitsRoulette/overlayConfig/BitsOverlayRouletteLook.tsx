import type { RefObject } from 'react';
import {
    BITS_WINNER_HOLD_MAX_SEC,
    BITS_WINNER_HOLD_MIN_SEC,
    DEFAULT_BITS_SPIN_BANNER,
    normalizeSpinBanner,
    normalizeWinnerHoldSec,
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
import type { Translations } from '@/core/i18n/locales/es';

export interface BitsOverlayRouletteLookProps {
    bitsConfig: BitsRouletteUrlConfig;
    bitsT: Translations['alerts']['bitsRoulette'];
    spinBannerInputRef: RefObject<HTMLInputElement | null>;
    onBitsUpdate: (patch: Partial<BitsRouletteUrlConfig>) => void;
    onInsertSpinBannerVar: (token: string) => void;
}

export function BitsOverlayRouletteLook({
    bitsConfig,
    bitsT,
    spinBannerInputRef,
    onBitsUpdate,
    onInsertSpinBannerVar
}: BitsOverlayRouletteLookProps) {
    return (
        <>
            <div className="grid gap-2">
                <div className="flex items-center gap-2 text-[0.75rem] text-text-main">
                    <input
                        type="checkbox"
                        checked={Boolean(bitsConfig.spinBanner)}
                        onChange={(e) =>
                            onBitsUpdate({
                                spinBanner: e.target.checked
                                    ? normalizeSpinBanner(
                                          bitsConfig.spinBanner ||
                                              bitsT.spinBannerDefault ||
                                              DEFAULT_BITS_SPIN_BANNER
                                      )
                                    : ''
                            })
                        }
                        aria-label={bitsT.spinBanner}
                        className="size-3.5 shrink-0 accent-primary"
                    />
                    <span className="select-none">{bitsT.spinBanner}</span>
                </div>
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
            </div>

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

            <div className="grid gap-3 sm:grid-cols-2">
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
                </label>
            </div>
        </>
    );
}