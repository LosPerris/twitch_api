import { useEffect, useMemo, useState } from 'react';
import {
    OverlayAppearanceFields,
    OverlayConfigShell
} from '@/features/overlay/components/overlayConfigShell';
import {
    SubscribeOverlayBlockSection,
    SubscribeOverlayContentSection,
    SubscribeOverlayEffectsSection,
    SubscribeOverlayFiltersSection,
    SubscribeOverlayLayoutSection,
    SubscribeOverlayMotionSection
} from '@/features/alerts/views/subscribeAlert/overlayConfig/SubscribeOverlaySections';
import { SubscribeOverlayLayoutPreview } from '@/features/alerts/views/subscribeAlert/overlayConfig/SubscribeOverlayLayoutPreview';
import {
    patchSubscribeAlertPrefs,
    readSubscribeAlertPrefs
} from '@/features/alerts/lib/subscribeAlertPrefs';
import type { SubscribeAlertUrlConfig, SubscribeLayerId, SubscribeReactionMode } from '@/features/alerts/lib/subscribeAlertUrl';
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
import { SubscribeAlertFooterActions } from '@/features/alerts/views/subscribeAlert/SubscribeAlertFooterActions';
import type { useSubscribeAlertView } from '@/features/alerts/views/subscribeAlert/useSubscribeAlertView';

const PREVIEW_AVATAR_FALLBACK = staticPath('/img/logo.png');

type SubscribeVm = ReturnType<typeof useSubscribeAlertView>;

type SubscribeOverlayConfigPanelProps = {
    onBack: () => void;
    vm: SubscribeVm;
};

function subscribeSectionsForMode(
    mode: SubscribeReactionMode,
    aT: SubscribeVm['aT']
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

const LAYER_OFFSET_KEYS: Record<SubscribeLayerId, keyof SubscribeAlertUrlConfig> = {
    text: 'textOffset',
    avatar: 'avatarOffset',
    image: 'imageOffset'
};

export function SubscribeOverlayConfigPanel({ onBack, vm }: SubscribeOverlayConfigPanelProps) {
    const session = useRequiredSession();
    const aT = vm.aT;
    const tool = 'subscribe-alert' as const;
    const [subscribeConfig, setSubscribeConfig] = useState<SubscribeAlertUrlConfig>(() =>
        readSubscribeAlertPrefs(session.userId)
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
        setSubscribeConfig(readSubscribeAlertPrefs(session.userId));
    }, [session.userId, vm.reactionMode]);

    const sections = useMemo(
        () => subscribeSectionsForMode(vm.reactionMode, aT),
        [vm.reactionMode, aT]
    );

    const updateSubscribe = (patch: Partial<SubscribeAlertUrlConfig>) => {
        setSubscribeConfig(patchSubscribeAlertPrefs(session.userId, patch));
    };

    const replayMotion = () => setMotionPlayToken((n) => n + 1);

    const sectionProps = {
        subscribeConfig,
        subscribeT: aT,
        onSubscribeUpdate: updateSubscribe,
        onPreviewMotion: replayMotion
    };

    const previewUrls =
        vm.reactionMode === 'image'
            ? vm.imageUrls.filter((u) => u.trim())
            : subscribeConfig.imageUrls;

    const previewConfig: SubscribeAlertUrlConfig = {
        ...subscribeConfig,
        imageUrls: previewUrls.length > 0 ? previewUrls : subscribeConfig.imageUrls,
        imageUrl: previewUrls[0] || subscribeConfig.imageUrl,
        messageTemplates:
            vm.reactionMode === 'message'
                ? vm.messageTemplates.length > 0
                    ? vm.messageTemplates
                    : subscribeConfig.messageTemplates
                : subscribeConfig.messageTemplates,
        messageTemplate:
            vm.reactionMode === 'message'
                ? vm.messageTemplates[0] || subscribeConfig.messageTemplate
                : subscribeConfig.messageTemplate
    };

    const onLayerOffsetChange = (layer: SubscribeLayerId, offset: BitsLayoutOffset) => {
        const key = LAYER_OFFSET_KEYS[layer];
        const patch: Partial<SubscribeAlertUrlConfig> = { [key]: offset };
        if (layer === 'text') {
            patch.layoutOffset = offset;
        }
        updateSubscribe(patch);
    };

    const preview = (
        <SubscribeOverlayLayoutPreview
            mode={vm.reactionMode === 'image' ? 'image' : 'message'}
            scale={previewScale}
            color={previewColor}
            config={previewConfig}
            avatarUrl={session.profile_image_url?.trim() || PREVIEW_AVATAR_FALLBACK}
            sampleName={session.displayName || session.login || 'Viewer'}
            sampleUser={session.login || 'viewer'}
            sampleCount={1000}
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
                        <SubscribeOverlayContentSection
                            {...sectionProps}
                            showCaption={vm.reactionMode === 'image'}
                        />
                    );
                }
                if (active === 'block') {
                    return (
                        <SubscribeOverlayBlockSection
                            {...sectionProps}
                            showCardStyle={vm.reactionMode !== 'image'}
                        />
                    );
                }
                if (active === 'layout') {
                    return <SubscribeOverlayLayoutSection {...sectionProps} />;
                }
                if (active === 'motion') {
                    return <SubscribeOverlayMotionSection {...sectionProps} />;
                }
                if (active === 'effects') {
                    return <SubscribeOverlayEffectsSection {...sectionProps} />;
                }
                if (active === 'filters') {
                    return <SubscribeOverlayFiltersSection {...sectionProps} />;
                }
                if (active === 'test') {
                    return (
                        <div className="space-y-3">
                            <p className="text-[0.75rem] leading-snug text-text-muted">
                                {aT.previewHint}
                            </p>
                            <SubscribeAlertFooterActions
                                aT={aT}
                                testInObs={vm.testInObs}
                                testing={vm.testing}
                                enabled={vm.enabled}
                                testSubKind={vm.testSubKind}
                                setTestSubKind={vm.setTestSubKind}
                            />
                        </div>
                    );
                }
                return null;
            }}
        </OverlayConfigShell>
    );
}
