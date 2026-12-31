import { useEffect, useMemo, useState } from 'react';
import {
    OverlayAppearanceFields,
    OverlayConfigShell
} from '@/features/overlay/components/overlayConfigShell';
import {
    FollowOverlayBlockSection,
    FollowOverlayContentSection,
    FollowOverlayEffectsSection,
    FollowOverlayFiltersSection,
    FollowOverlayLayoutSection,
    FollowOverlayMotionSection
} from '@/features/alerts/views/followAlert/overlayConfig/FollowOverlaySections';
import { FollowOverlayLayoutPreview } from '@/features/alerts/views/followAlert/overlayConfig/FollowOverlayLayoutPreview';
import {
    patchFollowAlertPrefs,
    readFollowAlertPrefs
} from '@/features/alerts/lib/followAlertPrefs';
import type { FollowAlertUrlConfig, FollowLayerId, FollowReactionMode } from '@/features/alerts/lib/followAlertUrl';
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
import { FollowAlertFooterActions } from '@/features/alerts/views/followAlert/FollowAlertFooterActions';
import type { useFollowAlertView } from '@/features/alerts/views/followAlert/useFollowAlertView';

const PREVIEW_AVATAR_FALLBACK = staticPath('/img/logo.png');

type FollowVm = ReturnType<typeof useFollowAlertView>;

type FollowOverlayConfigPanelProps = {
    onBack: () => void;
    vm: FollowVm;
};

function followSectionsForMode(
    mode: FollowReactionMode,
    aT: FollowVm['aT']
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

const LAYER_OFFSET_KEYS: Record<FollowLayerId, keyof FollowAlertUrlConfig> = {
    text: 'textOffset',
    avatar: 'avatarOffset',
    image: 'imageOffset'
};

export function FollowOverlayConfigPanel({ onBack, vm }: FollowOverlayConfigPanelProps) {
    const session = useRequiredSession();
    const aT = vm.aT;
    const tool = 'follow-alert' as const;
    const [followConfig, setFollowConfig] = useState<FollowAlertUrlConfig>(() =>
        readFollowAlertPrefs(session.userId)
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
        setFollowConfig(readFollowAlertPrefs(session.userId));
    }, [session.userId, vm.reactionMode]);

    const sections = useMemo(
        () => followSectionsForMode(vm.reactionMode, aT),
        [vm.reactionMode, aT]
    );

    const updateFollow = (patch: Partial<FollowAlertUrlConfig>) => {
        setFollowConfig(patchFollowAlertPrefs(session.userId, patch));
    };

    const replayMotion = () => setMotionPlayToken((n) => n + 1);

    const sectionProps = {
        followConfig,
        followT: aT,
        onFollowUpdate: updateFollow,
        onPreviewMotion: replayMotion
    };

    const previewUrls =
        vm.reactionMode === 'image'
            ? vm.imageUrls.filter((u) => u.trim())
            : followConfig.imageUrls;

    const previewConfig: FollowAlertUrlConfig = {
        ...followConfig,
        imageUrls: previewUrls.length > 0 ? previewUrls : followConfig.imageUrls,
        imageUrl: previewUrls[0] || followConfig.imageUrl,
        messageTemplates:
            vm.reactionMode === 'message'
                ? vm.messageTemplates.length > 0
                    ? vm.messageTemplates
                    : followConfig.messageTemplates
                : followConfig.messageTemplates,
        messageTemplate:
            vm.reactionMode === 'message'
                ? vm.messageTemplates[0] || followConfig.messageTemplate
                : followConfig.messageTemplate
    };

    const onLayerOffsetChange = (layer: FollowLayerId, offset: BitsLayoutOffset) => {
        const key = LAYER_OFFSET_KEYS[layer];
        const patch: Partial<FollowAlertUrlConfig> = { [key]: offset };
        if (layer === 'text') {
            patch.layoutOffset = offset;
        }
        updateFollow(patch);
    };

    const preview = (
        <FollowOverlayLayoutPreview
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
                        <FollowOverlayContentSection
                            {...sectionProps}
                            showCaption={vm.reactionMode === 'image'}
                        />
                    );
                }
                if (active === 'block') {
                    return (
                        <FollowOverlayBlockSection
                            {...sectionProps}
                            showCardStyle={vm.reactionMode !== 'image'}
                        />
                    );
                }
                if (active === 'layout') {
                    return <FollowOverlayLayoutSection {...sectionProps} />;
                }
                if (active === 'motion') {
                    return <FollowOverlayMotionSection {...sectionProps} />;
                }
                if (active === 'effects') {
                    return <FollowOverlayEffectsSection {...sectionProps} />;
                }
                if (active === 'filters') {
                    return <FollowOverlayFiltersSection {...sectionProps} />;
                }
                if (active === 'test') {
                    return (
                        <div className="space-y-3">
                            <p className="text-[0.75rem] leading-snug text-text-muted">
                                {aT.previewHint}
                            </p>
                            <FollowAlertFooterActions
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
