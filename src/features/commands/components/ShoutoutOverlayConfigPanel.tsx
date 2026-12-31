import { useMemo, useState } from 'react';
import {
    OverlayConfigShell,
    type OverlayConfigGroup
} from '@/features/overlay/components/overlayConfigShell';
import { OverlayAppearanceFields } from '@/features/overlay/components/overlayConfigShell/OverlayAppearanceFields';
import {
    ShoutoutOverlayPreview,
    type ShoutoutPreviewMode
} from '@/features/commands/components/ShoutoutOverlayPreview';
import { ShoutoutOverlayClipSection } from '@/features/commands/components/ShoutoutOverlayClipSection';
import { ShoutoutOverlayTestSection } from '@/features/commands/components/ShoutoutOverlayTestSection';
import type { OverlayT } from '@/features/commands/components/shoutoutOverlayConfigUi';
import { ShoutoutStyleFrame } from '@/features/commands/components/shoutoutStyle/ShoutoutStyleFrame';
import { ShoutoutStyleHud } from '@/features/commands/components/shoutoutStyle/ShoutoutStyleHud';
import { ShoutoutStyleMessage } from '@/features/commands/components/shoutoutStyle/ShoutoutStyleMessage';
import { ShoutoutStylePositions } from '@/features/commands/components/shoutoutStyle/ShoutoutStylePositions';
import { ShoutoutStylePresetsAndElements } from '@/features/commands/components/shoutoutStyle/ShoutoutStylePresetsAndElements';
import {
    ShoutoutStyleColors,
    ShoutoutStyleMotion
} from '@/features/commands/components/shoutoutStyle/ShoutoutStyleAccentMotion';
import { useShoutoutOverlayConfig } from '@/features/commands/hooks/useShoutoutOverlayConfig';
import { useTranslation } from '@/core/i18n/I18nContext';

interface ShoutoutOverlayConfigPanelProps {
    onBack: () => void;
}

type ConfigSectionId =
    | 'clip'
    | 'presets'
    | 'message'
    | 'hud'
    | 'positions'
    | 'frame'
    | 'colors'
    | 'motion'
    | 'obs'
    | 'test';

const SECTION_GROUP: Record<ConfigSectionId, OverlayConfigGroup> = {
    clip: 'content',
    message: 'content',
    presets: 'appearance',
    hud: 'appearance',
    positions: 'appearance',
    frame: 'appearance',
    colors: 'appearance',
    motion: 'appearance',
    obs: 'appearance',
    test: 'test'
};

function sectionLabel(id: ConfigSectionId, overlayT: OverlayT, obsLabel: string): string {
    switch (id) {
        case 'clip':
            return overlayT.sectionClip;
        case 'presets':
            return overlayT.sectionPresets;
        case 'message':
            return overlayT.sectionMessage;
        case 'hud':
            return overlayT.sectionHud;
        case 'positions':
            return overlayT.sectionPositions;
        case 'frame':
            return overlayT.sectionFrame;
        case 'colors':
            return overlayT.sectionColors;
        case 'motion':
            return overlayT.sectionMotion;
        case 'obs':
            return obsLabel;
        case 'test':
            return overlayT.testTitle;
    }
}

export function ShoutoutOverlayConfigPanel({ onBack }: ShoutoutOverlayConfigPanelProps) {
    const { t } = useTranslation();
    const aT = t.overlay.appearance;
    const {
        session,
        overlayT,
        overlay,
        saving,
        testing,
        testUser,
        setTestUser,
        patch,
        runOverlayTest,
        overlayRef,
        messageInputRef,
        busy,
        controlsOff
    } = useShoutoutOverlayConfig();
    const [previewMode, setPreviewMode] = useState<ShoutoutPreviewMode>('clip');
    const noClip = previewMode === 'fallback';
    const fallbackBlank = noClip && overlay.fallback === 'none';

    const sections = useMemo(
        () => {
            const ids: ConfigSectionId[] = fallbackBlank
                ? ['clip', 'obs', 'test']
                : [
                      'clip',
                      'presets',
                      ...(overlay.showMessage !== false ? (['message'] as const) : []),
                      'hud',
                      ...(noClip ? [] : (['positions'] as const)),
                      'frame',
                      'colors',
                      'motion',
                      'obs',
                      'test'
                  ];
            return ids.map((id) => ({
                id,
                label: sectionLabel(id, overlayT, aT.scaleLabel),
                group: SECTION_GROUP[id]
            }));
        },
        [overlayT, aT.scaleLabel, fallbackBlank, noClip, overlay.showMessage]
    );

    const blockProps = useMemo(
        () => ({ overlay, overlayT, controlsOff, patch }),
        [overlay, overlayT, controlsOff, patch]
    );

    const enableToggle = (
        <label
            className={`inline-flex h-8 cursor-pointer items-center gap-2 rounded-lg border px-3 text-[0.75rem] font-medium transition ${
                overlay.enabled
                    ? 'border-success/30 bg-success/10 text-success'
                    : 'border-border-subtle text-text-muted hover:bg-white/[0.02] hover:text-text-main'
            } ${busy ? 'cursor-not-allowed opacity-50' : ''}`}
        >
            <input
                type="checkbox"
                checked={overlay.enabled}
                disabled={busy}
                onChange={(e) => patch({ enabled: e.target.checked }, true)}
                className="size-3.5 shrink-0 accent-primary"
            />
            {overlayT.enabled}
        </label>
    );

    return (
        <OverlayConfigShell
            tool="shoutout"
            title={overlayT.configTitle}
            description={overlayT.configDesc}
            backLabel={overlayT.back}
            onBack={onBack}
            sections={sections}
            savingLabel={saving ? overlayT.saving : null}
            enableToggle={enableToggle}
            previewWide
            previewTitle={overlayT.previewTitle}
            previewHint={overlayT.previewHint}
            preview={
                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-width:thin]">
                    <ShoutoutOverlayPreview
                        overlay={overlay}
                        userLabel={testUser.trim() || session.login || 'streamer'}
                        gameLabel="Just Chatting"
                        replayLabel={overlayT.previewReplay}
                        pauseLabel={overlayT.previewPause}
                        playLabel={overlayT.previewPlay}
                        clipSampleLabel={overlayT.previewClipSample}
                        clipModeLabel={overlayT.previewModeClip}
                        fallbackModeLabel={overlayT.previewModeFallback}
                        fallbackAvatarLabel={overlayT.previewFallbackAvatar}
                        fallbackNoneLabel={overlayT.previewFallbackNone}
                        volumeLabel={overlayT.volume}
                        avatarUrl={session.profile_image_url}
                        interactive={!busy}
                        patch={patch}
                        previewMode={previewMode}
                        onPreviewModeChange={setPreviewMode}
                    />
                </div>
            }
        >
            {(active) => (
                <>
                    {active === 'clip' ? (
                        <ShoutoutOverlayClipSection
                            {...blockProps}
                            showVideoFields={!noClip}
                            showDuration={!fallbackBlank}
                        />
                    ) : null}
                    {active === 'presets' ? (
                        <div className="space-y-3">
                            <ShoutoutStylePresetsAndElements {...blockProps} />
                        </div>
                    ) : null}
                    {active === 'message' ? (
                        <ShoutoutStyleMessage
                            {...blockProps}
                            overlayRef={overlayRef}
                            messageInputRef={messageInputRef}
                        />
                    ) : null}
                    {active === 'hud' ? <ShoutoutStyleHud {...blockProps} /> : null}
                    {active === 'positions' ? <ShoutoutStylePositions {...blockProps} /> : null}
                    {active === 'frame' ? <ShoutoutStyleFrame {...blockProps} /> : null}
                    {active === 'colors' ? <ShoutoutStyleColors {...blockProps} /> : null}
                    {active === 'motion' ? <ShoutoutStyleMotion {...blockProps} /> : null}
                    {active === 'obs' ? (
                        <div className="space-y-3">
                            <p className="text-[0.75rem] leading-snug text-text-muted">{aT.desc}</p>
                            <OverlayAppearanceFields tool="shoutout" showColor={false} showScale />
                        </div>
                    ) : null}
                    {active === 'test' ? (
                        <ShoutoutOverlayTestSection
                            overlayT={overlayT}
                            overlay={overlay}
                            testUser={testUser}
                            setTestUser={setTestUser}
                            testing={testing}
                            busy={busy}
                            runOverlayTest={runOverlayTest}
                        />
                    ) : null}
                </>
            )}
        </OverlayConfigShell>
    );
}
