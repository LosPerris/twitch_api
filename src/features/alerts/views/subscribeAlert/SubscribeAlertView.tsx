import { useEffect, useRef } from 'react';
import { useDashboardScreen } from '@/features/dashboard/lib/tabs/useDashboardScreen';
import { BitsRouletteSkeleton } from '@/shared/ui/skeletons/BitsRouletteSkeleton';
import { fadeIn, toolPanelShell } from '@/core/utils/tw';
import { UpdateTwitchPermissionsCallout } from '@/features/dashboard/components/UpdateTwitchPermissions';
import { useSubscribeAlertView } from '@/features/alerts/views/subscribeAlert/useSubscribeAlertView';
import { SubscribeAlertHeader } from '@/features/alerts/views/subscribeAlert/SubscribeAlertHeader';
import { SubscribeAlertRulesForm } from '@/features/alerts/views/subscribeAlert/SubscribeAlertRulesForm';
import { SubscribeAlertReactionPanels } from '@/features/alerts/views/subscribeAlert/SubscribeAlertReactionPanels';
import { SubscribeAlertPresets } from '@/features/alerts/views/subscribeAlert/SubscribeAlertPresets';
import { SubscribeUnsavedToast } from '@/features/alerts/views/subscribeAlert/SubscribeUnsavedToast';
import { SubscribeOverlayConfigPanel } from '@/features/alerts/views/subscribeAlert/overlayConfig/SubscribeOverlayConfigPanel';
import type { SubscribeAlertUrlConfig } from '@/features/alerts/lib/subscribeAlertUrl';

function scrollDashboardTop() {
    const el = document.querySelector<HTMLElement>('[data-dashboard-scroll]');
    if (el) el.scrollTop = 0;
}

export function SubscribeAlertView({ active = true }: { active?: boolean }) {
    const screen = useDashboardScreen('appearance');
    const configOpen = screen.open;
    const vm = useSubscribeAlertView(active, !configOpen);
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
                <SubscribeOverlayConfigPanel onBack={screen.hide} vm={vm} />
            </div>
        );
    }

    return (
        <div
            className={`${toolPanelShell(vm.focusMode)} min-h-0 overflow-hidden ${
                vm.focusMode ? 'h-full' : `${fadeIn} max-h-[calc(100dvh-10.5rem)]`
            }`}
        >
            <SubscribeAlertHeader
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
                    hints={[]}
                    message={vm.aT.permissionsNeeded}
                    className="mb-2 shrink-0"
                />

                <SubscribeAlertRulesForm
                    aT={vm.aT}
                    cooldownSec={vm.cooldownSec}
                    setCooldownSec={vm.setCooldownSec}
                />

                <SubscribeAlertPresets
                    aT={vm.aT}
                    onApplied={(cfg: SubscribeAlertUrlConfig) => {
                        vm.applyPresetConfig(cfg);
                    }}
                />

                <div className="mt-0 min-h-0 flex-1 overflow-hidden">
                    <SubscribeAlertReactionPanels
                        aT={vm.aT}
                        reactionMode={vm.reactionMode}
                        messageTemplates={vm.messageTemplates}
                        templateKind={vm.templateKind}
                        setTemplateKind={vm.setTemplateKind}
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

            <SubscribeUnsavedToast
                dirty={vm.dirty}
                aT={vm.aT}
                saveLocalConfig={vm.saveLocalConfig}
                cancelLocalConfig={vm.cancelLocalConfig}
            />
        </div>
    );
}
