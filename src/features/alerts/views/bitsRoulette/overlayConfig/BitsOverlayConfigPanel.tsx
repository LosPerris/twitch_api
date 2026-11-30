import { useEffect, useMemo, useRef, useState } from 'react';
import {
    OverlayAppearanceFields,
    OverlayConfigShell
} from '@/features/overlay/components/overlayConfigShell';
import { BitsRouletteConfigForm } from '@/features/alerts/views/bitsRoulette/BitsRouletteConfigForm';
import { BitsRouletteReactionPanels } from '@/features/alerts/views/bitsRoulette/BitsRouletteReactionPanels';
import { BitsRouletteFooterActions } from '@/features/alerts/views/bitsRoulette/BitsRouletteFooterActions';
import { BitsOverlayRouletteLook } from '@/features/alerts/views/bitsRoulette/overlayConfig/BitsOverlayRouletteLook';
import { BitsOverlayMessageImageLook } from '@/features/alerts/views/bitsRoulette/overlayConfig/BitsOverlayMessageImageLook';
import {
    normalizeSpinBanner,
    type BitsRouletteUrlConfig
} from '@/features/alerts/lib/bitsRouletteUrl';
import { patchBitsRoulettePrefs, readBitsRoulettePrefs } from '@/features/alerts/lib/bitsRoulettePrefs';
import { useRequiredSession } from '@/core/session/useSession';
import type { useBitsRouletteView } from '@/features/alerts/views/bitsRoulette/useBitsRouletteView';

type BitsVm = ReturnType<typeof useBitsRouletteView>;

type BitsOverlayConfigPanelProps = {
    onBack: () => void;
    vm: BitsVm;
};

export function BitsOverlayConfigPanel({ onBack, vm }: BitsOverlayConfigPanelProps) {
    const session = useRequiredSession();
    const aT = vm.aT;
    const spinBannerInputRef = useRef<HTMLInputElement>(null);
    const [bitsConfig, setBitsConfig] = useState<BitsRouletteUrlConfig>(() =>
        readBitsRoulettePrefs(session.userId)
    );

    useEffect(() => {
        setBitsConfig(readBitsRoulettePrefs(session.userId));
    }, [session.userId, vm.reactionMode]);

    const sections = useMemo(
        () =>
            [
                { id: 'rules' as const, label: aT.sectionRules },
                { id: 'reaction' as const, label: aT.sectionReaction },
                { id: 'appearance' as const, label: aT.sectionAppearance },
                { id: 'test' as const, label: aT.sectionTest }
            ],
        [aT]
    );

    const updateBits = (patch: Partial<BitsRouletteUrlConfig>) => {
        setBitsConfig(patchBitsRoulettePrefs(session.userId, patch));
    };

    const insertSpinBannerVar = (token: string) => {
        const el = spinBannerInputRef.current;
        const current = bitsConfig.spinBanner || '';
        if (!el) {
            updateBits({ spinBanner: normalizeSpinBanner(`${current}${token}`) });
            return;
        }
        const start = el.selectionStart ?? current.length;
        const end = el.selectionEnd ?? current.length;
        const next = normalizeSpinBanner(
            `${current.slice(0, start)}${token}${current.slice(end)}`
        );
        updateBits({ spinBanner: next });
        requestAnimationFrame(() => {
            const pos = Math.min(start + token.length, next.length);
            el.focus();
            el.setSelectionRange(pos, pos);
        });
    };

    const modeLabel =
        vm.reactionMode === 'message'
            ? aT.reactionModeMessage
            : vm.reactionMode === 'image'
              ? aT.reactionModeImage
              : aT.reactionModeRoulette;

    const enableToggle = (
        <label
            className={`inline-flex h-8 cursor-pointer items-center gap-2 rounded-lg border px-3 text-[0.75rem] font-medium transition ${
                vm.enabled
                    ? 'border-success/30 bg-success/10 text-success'
                    : 'border-border-subtle text-text-muted hover:bg-white/[0.02] hover:text-text-main'
            } ${vm.saving ? 'cursor-not-allowed opacity-50' : ''}`}
        >
            <input
                type="checkbox"
                checked={vm.enabled}
                disabled={vm.saving}
                onChange={(e) => void vm.toggleEnabled(e.target.checked)}
                className="size-3.5 shrink-0 accent-primary"
            />
            {aT.enabled}
        </label>
    );

    return (
        <OverlayConfigShell
            tool="bits-roulette"
            title={aT.configTitle}
            description={aT.configDesc}
            backLabel={aT.back}
            onBack={onBack}
            sections={sections}
            enableToggle={enableToggle}
            previewTitle={aT.previewTitle}
            previewHint={aT.previewHint}
            preview={
                <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-border-subtle bg-[#121216]">
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center">
                        <p className="text-[0.7rem] font-medium uppercase tracking-wide text-text-muted">
                            {modeLabel}
                        </p>
                        {vm.reactionMode === 'roulette' ? (
                            <p className="text-[0.8125rem] font-semibold text-text-main">
                                {(vm.options.filter(Boolean).slice(0, 3).join(' · ') ||
                                    aT.optionsTitle) +
                                    (vm.options.filter(Boolean).length > 3 ? '…' : '')}
                            </p>
                        ) : null}
                        {vm.reactionMode === 'message' ? (
                            <p className="max-w-[90%] text-[0.8125rem] font-semibold text-text-main">
                                {vm.messageTemplate || aT.messageTemplate}
                            </p>
                        ) : null}
                        {vm.reactionMode === 'image' ? (
                            vm.previewImageUrl ? (
                                <img
                                    src={vm.previewImageUrl}
                                    alt=""
                                    className="max-h-[55%] max-w-[70%] rounded-md object-contain"
                                />
                            ) : (
                                <p className="text-[0.75rem] text-text-muted">{aT.imageUrl}</p>
                            )
                        ) : null}
                    </div>
                </div>
            }
        >
            {(active) => (
                <>
                    {active === 'rules' ? (
                        <BitsRouletteConfigForm
                            aT={aT}
                            threshold={vm.threshold}
                            setThreshold={vm.setThreshold}
                            matchMode={vm.matchMode}
                            setMatchMode={vm.setMatchMode}
                            cooldownSec={vm.cooldownSec}
                            setCooldownSec={vm.setCooldownSec}
                        />
                    ) : null}
                    {active === 'reaction' ? (
                        <BitsRouletteReactionPanels
                            aT={aT}
                            reactionMode={vm.reactionMode}
                            messageTemplate={vm.messageTemplate}
                            setMessageTemplate={vm.setMessageTemplate}
                            imageUrlDraft={vm.imageUrlDraft}
                            onImageUrlDraftChange={vm.onImageUrlDraftChange}
                            imageUrlError={vm.imageUrlError}
                            imageCaption={vm.imageCaption}
                            setImageCaption={vm.setImageCaption}
                            previewImageUrl={vm.previewImageUrl}
                            options={vm.options}
                            setOptions={vm.setOptions}
                            maxOptions={vm.maxOptions}
                            profile={vm.profile}
                        />
                    ) : null}
                    {active === 'appearance' ? (
                        <div className="space-y-5">
                            <OverlayAppearanceFields tool="bits-roulette" />
                            <div className="space-y-3 border-t border-border-subtle pt-4">
                                {vm.reactionMode === 'roulette' ? (
                                    <BitsOverlayRouletteLook
                                        bitsConfig={bitsConfig}
                                        bitsT={aT}
                                        spinBannerInputRef={spinBannerInputRef}
                                        onBitsUpdate={updateBits}
                                        onInsertSpinBannerVar={insertSpinBannerVar}
                                    />
                                ) : (
                                    <BitsOverlayMessageImageLook
                                        bitsMode={vm.reactionMode}
                                        bitsConfig={bitsConfig}
                                        bitsT={aT}
                                        onBitsUpdate={updateBits}
                                    />
                                )}
                            </div>
                        </div>
                    ) : null}
                    {active === 'test' ? (
                        <BitsRouletteFooterActions
                            aT={aT}
                            saveLocalConfig={vm.saveLocalConfig}
                            testSpin={vm.testSpin}
                            testing={vm.testing}
                        />
                    ) : null}
                </>
            )}
        </OverlayConfigShell>
    );
}
