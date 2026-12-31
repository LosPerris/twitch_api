import { useEffect, useMemo, useState } from 'react';
import {
    OverlayAppearanceFields,
    OverlayConfigShell
} from '@/features/overlay/components/overlayConfigShell';
import {
    RaidOverlayBlockSection,
    RaidOverlayContentSection,
    RaidOverlayEffectsSection,
    RaidOverlayFiltersSection,
    RaidOverlayLayoutSection,
    RaidOverlayMotionSection
} from '@/features/alerts/views/raidAlert/overlayConfig/RaidOverlaySections';
import { RaidOverlayLayoutPreview } from '@/features/alerts/views/raidAlert/overlayConfig/RaidOverlayLayoutPreview';
import {
    patchRaidAlertPrefs,
    readRaidAlertPrefs
} from '@/features/alerts/lib/raidAlertPrefs';
import type { RaidAlertUrlConfig, RaidLayerId, RaidReactionMode } from '@/features/alerts/lib/raidAlertUrl';
import type { BitsLayoutOffset } from '@/features/alerts/lib/bitsRouletteTypes';
import { staticPath } from '@/core/config/paths';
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
import { RaidAlertFooterActions } from '@/features/alerts/views/raidAlert/RaidAlertFooterActions';
import type { useRaidAlertView } from '@/features/alerts/views/raidAlert/useRaidAlertView';

const PREVIEW_AVATAR_FALLBACK = staticPath('/img/logo.png');

type RaidVm = ReturnType<typeof useRaidAlertView>;

type RaidOverlayConfigPanelProps = {
    onBack: () => void;
    vm: RaidVm;
};

function raidSectionsForMode(
    mode: RaidReactionMode,
    aT: RaidVm['aT']
) {
    const look = { id: 'look' as const, label: aT.sectionLook, group: 'appearance' as const };
    const content = { id: 'content' as const, label: aT.sectionContent, group: 'content' as const };
    const block = { id: 'block' as const, label: aT.sectionBlock, group: 'appearance' as const };
    const layout = { id: 'layout' as const, label: aT.sectionLayout, group: 'appearance' as const };
    const motion = { id: 'motion' as const, label: aT.sectionMotion, group: 'appearance' as const };
    const filters = { id: 'filters' as const, label: aT.sectionFilters, group: 'appearance' as const };
    const test = { id: 'test' as const, label: aT.sectionTest, group: 'test' as const };

    if (mode === 'message') {
        return [look, content, block, layout, motion, filters, test];
    }

    return [
        look,
        content,
        block,
        layout,
        motion,
        { id: 'effects', label: aT.sectionEffects, group: 'appearance' as const },
        filters,
        test
    ];
}

const LAYER_OFFSET_KEYS: Record<RaidLayerId, keyof RaidAlertUrlConfig> = {
    text: 'textOffset',
    avatar: 'avatarOffset',
    image: 'imageOffset'
};

export function RaidOverlayConfigPanel({ onBack, vm }: RaidOverlayConfigPanelProps) {
    const session = useRequiredSession();
    const aT = vm.aT;
    const tool = 'raid-alert' as const;
    const [raidConfig, setRaidConfig] = useState<RaidAlertUrlConfig>(() =>
        readRaidAlertPrefs(session.userId)
    );
    const [previewColor, setPreviewColor] = useState(
        () => readScopedPref(overlayColorPrefKey(tool), session.userId) || 'auto'
    );
    const [previewScale, setPreviewScale] = useState<OverlayScaleId>(() => {
        const stored = readScopedPref(overlayScalePrefKey(tool), session.userId);
        return stored && isOverlayScaleId(stored) ? stored : 'md';
    });
    const [motionPlayToken, setMotionPlayToken] = useState(0);

    useEffect(() => {
        setRaidConfig(readRaidAlertPrefs(session.userId));
    }, [session.userId, vm.reactionMode]);

    const sections = useMemo(
        () => raidSectionsForMode(vm.reactionMode, aT),
        [vm.reactionMode, aT]
    );

    const updateRaid = (patch: Partial<RaidAlertUrlConfig>) => {
        setRaidConfig(patchRaidAlertPrefs(session.userId, patch));
    };

    const replayMotion = () => setMotionPlayToken((n) => n + 1);

    const sectionProps = {
        raidConfig,
        raidT: aT,
        onRaidUpdate: updateRaid,
        onPreviewMotion: replayMotion
    };

    const previewUrls =
        vm.reactionMode === 'image'
            ? vm.imageUrls.filter((u) => u.trim())
            : raidConfig.imageUrls;

    const previewConfig: RaidAlertUrlConfig = {
        ...raidConfig,
        imageUrls: previewUrls.length > 0 ? previewUrls : raidConfig.imageUrls,
        imageUrl: previewUrls[0] || raidConfig.imageUrl,
        messageTemplates:
            vm.reactionMode === 'message'
                ? vm.messageTemplates.length > 0
                    ? vm.messageTemplates
                    : raidConfig.messageTemplates
                : raidConfig.messageTemplates,
        messageTemplate:
            vm.reactionMode === 'message'
                ? vm.messageTemplates[0] || raidConfig.messageTemplate
                : raidConfig.messageTemplate
    };

    const onLayerOffsetChange = (layer: RaidLayerId, offset: BitsLayoutOffset) => {
        const key = LAYER_OFFSET_KEYS[layer];
        const patch: Partial<RaidAlertUrlConfig> = { [key]: offset };
        if (layer === 'text') {
            patch.layoutOffset = offset;
        }
        updateRaid(patch);
    };

    const preview = (
        <RaidOverlayLayoutPreview
            mode={vm.reactionMode === 'image' ? 'image' : 'message'}
            scale={previewScale}
            color={previewColor}
            config={previewConfig}
            avatarUrl={session.profile_image_url?.trim() || PREVIEW_AVATAR_FALLBACK}
            sampleName={session.displayName || session.login || 'Viewer'}
            sampleUser={session.login || 'viewer'}
            sampleCount={1234}
            motionPlayToken={motionPlayToken}
            onLayerOffsetChange={onLayerOffsetChange}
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
            onBeforeOverlayUrl={vm.flushHomeDraftToPrefs}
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
                if (active === 'content') {
                    return (
                        <RaidOverlayContentSection
                            {...sectionProps}
                            showCaption={vm.reactionMode === 'image'}
                        />
                    );
                }
                if (active === 'block') {
                    return (
                        <RaidOverlayBlockSection
                            {...sectionProps}
                            showCardStyle={vm.reactionMode !== 'image'}
                        />
                    );
                }
                if (active === 'layout') {
                    return <RaidOverlayLayoutSection {...sectionProps} />;
                }
                if (active === 'motion') {
                    return <RaidOverlayMotionSection {...sectionProps} />;
                }
                if (active === 'effects') {
                    return <RaidOverlayEffectsSection {...sectionProps} />;
                }
                if (active === 'filters') {
                    return <RaidOverlayFiltersSection {...sectionProps} />;
                }
                if (active === 'test') {
                    return (
                        <div className="space-y-3">
                            <p className="text-[0.75rem] leading-snug text-text-muted">
                                {aT.previewHint}
                            </p>
                            <RaidAlertFooterActions
                                aT={aT}
                                testInObs={vm.testInObs}
                                testing={vm.testing}
                                enabled={vm.enabled}
                            />
                        </div>
                    );
                }
                return null;
            }}
        </OverlayConfigShell>
    );
}
