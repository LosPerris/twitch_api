import { useEffect, useMemo, useRef, useState } from 'react';
import {
    OverlayAppearanceFields,
    OverlayConfigShell
} from '@/features/overlay/components/overlayConfigShell';
import {
    BitsOverlayBannerSection,
    BitsOverlayCardSection,
    BitsOverlayEffectsSection,
    BitsOverlayLayoutSection,
    BitsOverlaySelectionSection,
    BitsOverlayTextSection
} from '@/features/alerts/views/bitsRoulette/overlayConfig/BitsOverlaySections';
import { BitsOverlayRoulettePreview } from '@/features/alerts/views/bitsRoulette/overlayConfig/BitsOverlayRoulettePreview';
import { BitsOverlayLayoutPreview } from '@/features/alerts/views/bitsRoulette/overlayConfig/BitsOverlayLayoutPreview';
import { BitsRouletteFooterActions } from '@/features/alerts/views/bitsRoulette/BitsRouletteFooterActions';
import {
    normalizeSpinBanner,
    type BitsReactionMode,
    type BitsRouletteUrlConfig
} from '@/features/alerts/lib/bitsRouletteUrl';
import { patchBitsRoulettePrefs, readBitsRoulettePrefs } from '@/features/alerts/lib/bitsRoulettePrefs';
import { useRequiredSession } from '@/core/session/useSession';
import { readScopedPref } from '@/core/session/localPrefs';
import {
    overlayColorPrefKey,
    overlayScalePrefKey
} from '@/features/overlay/components/overlaySetup/overlaySetupPrefs';
import {
    isOverlayScaleId,
    type OverlayScaleId
} from '@/features/overlay/lib/overlayAppearance';
import type { useBitsRouletteView } from '@/features/alerts/views/bitsRoulette/useBitsRouletteView';

type BitsVm = ReturnType<typeof useBitsRouletteView>;

type BitsOverlayConfigPanelProps = {
    onBack: () => void;
    vm: BitsVm;
};

function bitsSectionsForMode(
    mode: BitsReactionMode,
    aT: BitsVm['aT']
) {
    const look = { id: 'look' as const, label: aT.sectionLook, group: 'appearance' as const };
    const card = { id: 'card' as const, label: aT.sectionCard, group: 'appearance' as const };
    const test = { id: 'test' as const, label: aT.sectionTest, group: 'test' as const };

    if (mode === 'roulette') {
        return [
            look,
            { id: 'banner', label: aT.sectionBanner, group: 'content' as const },
            card,
            { id: 'effects', label: aT.sectionEffects, group: 'appearance' as const },
            test
        ];
    }

    if (mode === 'message') {
        return [
            look,
            { id: 'selection', label: aT.sectionSelection, group: 'content' as const },
            { id: 'text', label: aT.sectionText, group: 'content' as const },
            { id: 'layout', label: aT.sectionLayout, group: 'appearance' as const },
            card,
            test
        ];
    }

    return [
        look,
        { id: 'selection', label: aT.sectionSelection, group: 'content' as const },
        { id: 'text', label: aT.sectionText, group: 'content' as const },
        { id: 'layout', label: aT.sectionLayout, group: 'appearance' as const },
        card,
        { id: 'effects', label: aT.sectionEffects, group: 'appearance' as const },
        test
    ];
}

export function BitsOverlayConfigPanel({ onBack, vm }: BitsOverlayConfigPanelProps) {
    const session = useRequiredSession();
    const aT = vm.aT;
    const tool = 'bits-roulette' as const;
    const spinBannerInputRef = useRef<HTMLInputElement>(null);
    const [bitsConfig, setBitsConfig] = useState<BitsRouletteUrlConfig>(() =>
        readBitsRoulettePrefs(session.userId)
    );
    const [previewColor, setPreviewColor] = useState(
        () => readScopedPref(overlayColorPrefKey(tool), session.userId) || 'auto'
    );
    const [previewScale, setPreviewScale] = useState<OverlayScaleId>(() => {
        const stored = readScopedPref(overlayScalePrefKey(tool), session.userId);
        return stored && isOverlayScaleId(stored) ? stored : 'md';
    });

    useEffect(() => {
        setBitsConfig(readBitsRoulettePrefs(session.userId));
    }, [session.userId, vm.reactionMode]);

    const sections = useMemo(
        () => bitsSectionsForMode(vm.reactionMode, aT),
        [vm.reactionMode, aT]
    );

    const updateBits = (patch: Partial<BitsRouletteUrlConfig>) => {
        setBitsConfig(patchBitsRoulettePrefs(session.userId, patch));
    };

    const sectionProps = {
        bitsConfig,
        bitsT: aT,
        onBitsUpdate: updateBits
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

    const preview =
        vm.reactionMode === 'roulette' ? (
            <BitsOverlayRoulettePreview
                prizes={vm.options}
                wheelColor={previewColor}
                scale={previewScale}
                cardStyle={bitsConfig.cardStyle === 'solid' ? 'solid' : 'glass'}
                showDonor={bitsConfig.showDonor}
                donorLabel={aT.donorLabel}
            />
        ) : (
            <BitsOverlayLayoutPreview
                mode={vm.reactionMode === 'image' ? 'image' : 'message'}
                scale={previewScale}
                color={previewColor}
                config={{
                    ...bitsConfig,
                    imageUrls: vm.previewImageUrls,
                    imageUrl: vm.previewImageUrls[0] || '',
                    messageTemplates:
                        vm.reactionMode === 'message'
                            ? vm.messageTemplates.length > 0
                                ? vm.messageTemplates
                                : bitsConfig.messageTemplates
                            : bitsConfig.messageTemplates,
                    messageTemplate:
                        vm.reactionMode === 'message'
                            ? vm.messageTemplates[0] || bitsConfig.messageTemplate
                            : bitsConfig.messageTemplate
                }}
                donorLabel={aT.donorLabel}
                onOffsetChange={(layoutOffset) => updateBits({ layoutOffset })}
            />
        );

    return (
        <OverlayConfigShell
            key={vm.reactionMode}
            tool={tool}
            title={aT.configTitle}
            description={aT.configDesc}
            backLabel={aT.back}
            onBack={onBack}
            sections={sections}
            previewTitle={aT.previewTitle}
            previewHint={aT.previewHint}
            preview={preview}
        >
            {(active) => {
                if (active === 'look') {
                    return (
                        <OverlayAppearanceFields
                            tool={tool}
                            showColor
                            showScale
                            onColorChange={setPreviewColor}
                            onScaleChange={setPreviewScale}
                        />
                    );
                }
                if (active === 'banner') {
                    return (
                        <BitsOverlayBannerSection
                            {...sectionProps}
                            spinBannerInputRef={spinBannerInputRef}
                            onInsertSpinBannerVar={insertSpinBannerVar}
                        />
                    );
                }
                if (active === 'selection') {
                    return <BitsOverlaySelectionSection {...sectionProps} />;
                }
                if (active === 'text') {
                    return (
                        <BitsOverlayTextSection
                            {...sectionProps}
                            showCaption={vm.reactionMode === 'image'}
                        />
                    );
                }
                if (active === 'layout') {
                    return <BitsOverlayLayoutSection {...sectionProps} />;
                }
                if (active === 'card') {
                    return (
                        <BitsOverlayCardSection
                            {...sectionProps}
                            showCardStyle={vm.reactionMode !== 'image'}
                        />
                    );
                }
                if (active === 'effects') {
                    return <BitsOverlayEffectsSection {...sectionProps} />;
                }
                if (active === 'test') {
                    return (
                        <div className="space-y-3">
                            <p className="text-[0.75rem] leading-snug text-text-muted">
                                {aT.previewHint}
                            </p>
                            <BitsRouletteFooterActions
                                aT={aT}
                                testSpin={vm.testSpin}
                                testing={vm.testing}
                            />
                        </div>
                    );
                }
                return null;
            }}
        </OverlayConfigShell>
    );
}
