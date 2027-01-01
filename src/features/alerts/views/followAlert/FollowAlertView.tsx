import { useEffect, useRef } from 'react';
import { useDashboardScreen } from '@/features/dashboard/lib/tabs/useDashboardScreen';
import { BitsRouletteSkeleton } from '@/shared/ui/skeletons/BitsRouletteSkeleton';
import { fadeIn, toolPanelShell } from '@/core/utils/tw';
import { UpdateTwitchPermissionsCallout } from '@/features/dashboard/components/UpdateTwitchPermissions';
import { useFollowAlertView } from '@/features/alerts/views/followAlert/useFollowAlertView';
import { FollowAlertHeader } from '@/features/alerts/views/followAlert/FollowAlertHeader';
import { FollowAlertRulesForm } from '@/features/alerts/views/followAlert/FollowAlertRulesForm';
import { FollowAlertReactionPanels } from '@/features/alerts/views/followAlert/FollowAlertReactionPanels';
import { FollowAlertPresets } from '@/features/alerts/views/followAlert/FollowAlertPresets';
import { FollowUnsavedToast } from '@/features/alerts/views/followAlert/FollowUnsavedToast';
import { FollowOverlayConfigPanel } from '@/features/alerts/views/followAlert/overlayConfig/FollowOverlayConfigPanel';
import type { FollowAlertUrlConfig } from '@/features/alerts/lib/followAlertUrl';

function scrollDashboardTop() {
    const el = document.querySelector<HTMLElement>('[data-dashboard-scroll]');
    if (el) el.scrollTop = 0;
}

export function FollowAlertView({ active = true }: { active?: boolean }) {
    const screen = useDashboardScreen('appearance');
    const configOpen = screen.open;
    const vm = useFollowAlertView(active, !configOpen);
    const openTimerRef = useRef<number | null>(null);

    useEffect(() => {
        scrollDashboardTop();
    }, [configOpen]);

    useEffect(() => {
        return () => {
            if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
        };
    }, []);

    const openConfig = () => {
        if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
        openTimerRef.current = window.setTimeout(() => {
            openTimerRef.current = null;
            screen.show();
        }, 0);
    };

    if (vm.loading) return <BitsRouletteSkeleton />;

    if (configOpen) {
        return (
            <div className="animate-fade-soft min-h-0" style={{ animationDuration: '0.28s' }}>
                <FollowOverlayConfigPanel onBack={screen.hide} vm={vm} />
            </div>
        );
    }

    return (
        <div
            className={`${toolPanelShell(vm.focusMode)} min-h-0 overflow-hidden ${
                vm.focusMode ? 'h-full' : `${fadeIn} max-h-[calc(100dvh-10.5rem)]`
            }`}
        >
            <FollowAlertHeader
                active={vm.active}
                aT={vm.aT}
                enabled={vm.enabled}
                saving={vm.saving}
                toggleEnabled={vm.toggleEnabled}
                reactionGroupRef={vm.reactionGroupRef}
                reactionPill={vm.reactionPill}
                smoothReactionPill={vm.smoothReactionPill}
                reactionModes={vm.reactionModes}
                reactionMode={vm.reactionMode}
                reactionBtnRefs={vm.reactionBtnRefs}
                selectReactionMode={vm.selectReactionMode}
                announceChat={vm.announceChat}
                toggleAnnounceChat={vm.toggleAnnounceChat}
                flushHomeDraftToPrefs={vm.flushHomeDraftToPrefs}
                onOpenConfig={openConfig}
            />

            <div className="flex min-h-0 flex-1 flex-col overflow-hidden p-3 sm:p-4">
                <UpdateTwitchPermissionsCallout
                    hints={['followers']}
                    message={vm.aT.permissionsNeeded}
                    className="mb-2 shrink-0"
                />

                <FollowAlertRulesForm
                    aT={vm.aT}
                    cooldownSec={vm.cooldownSec}
                    setCooldownSec={vm.setCooldownSec}
                />

                <FollowAlertPresets
                    aT={vm.aT}
                    onApplied={(cfg: FollowAlertUrlConfig) => {
                        vm.applyPresetConfig(cfg);
                    }}
                />

                <div className="mt-0 min-h-0 flex-1 overflow-hidden">
                    <FollowAlertReactionPanels
                        aT={vm.aT}
                        reactionMode={vm.reactionMode}
                        messageTemplates={vm.messageTemplates}
                        onMessageTemplateChange={vm.onMessageTemplateChange}
                        addMessageTemplate={vm.addMessageTemplate}
                        removeMessageTemplate={vm.removeMessageTemplate}
                        insertMessageVar={vm.insertMessageVar}
                        messageInputRefs={vm.messageInputRefs}
                        focusedMessageIndexRef={vm.focusedMessageIndexRef}
                        imageUrls={vm.imageUrls}
                        onImageUrlChange={vm.onImageUrlChange}
                        addImageUrl={vm.addImageUrl}
                        removeImageUrl={vm.removeImageUrl}
                        imageUrlError={vm.imageUrlError}
                    />
                </div>
            </div>

            <FollowUnsavedToast
                dirty={vm.dirty}
                aT={vm.aT}
                saveLocalConfig={vm.saveLocalConfig}
                cancelLocalConfig={vm.cancelLocalConfig}
            />
        </div>
    );
}
