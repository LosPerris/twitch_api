import { useEffect, useRef } from 'react';
import { useDashboardScreen } from '@/features/dashboard/lib/tabs/useDashboardScreen';
import { BitsRouletteSkeleton } from '@/shared/ui/skeletons/BitsRouletteSkeleton';
import { fadeIn, toolPanelShell } from '@/core/utils/tw';
import { UpdateTwitchPermissionsCallout } from '@/features/dashboard/components/UpdateTwitchPermissions';
import { useRaidAlertView } from '@/features/alerts/views/raidAlert/useRaidAlertView';
import { RaidAlertHeader } from '@/features/alerts/views/raidAlert/RaidAlertHeader';
import { RaidAlertRulesForm } from '@/features/alerts/views/raidAlert/RaidAlertRulesForm';
import { RaidAlertReactionPanels } from '@/features/alerts/views/raidAlert/RaidAlertReactionPanels';
import { RaidAlertPresets } from '@/features/alerts/views/raidAlert/RaidAlertPresets';
import { RaidUnsavedToast } from '@/features/alerts/views/raidAlert/RaidUnsavedToast';
import { RaidOverlayConfigPanel } from '@/features/alerts/views/raidAlert/overlayConfig/RaidOverlayConfigPanel';
import type { RaidAlertUrlConfig } from '@/features/alerts/lib/raidAlertUrl';

function scrollDashboardTop() {
    const el = document.querySelector<HTMLElement>('[data-dashboard-scroll]');
    if (el) el.scrollTop = 0;
}

export function RaidAlertView({ active = true }: { active?: boolean }) {
    const screen = useDashboardScreen('appearance');
    const configOpen = screen.open;
    const vm = useRaidAlertView(active, !configOpen);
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
                <RaidOverlayConfigPanel onBack={screen.hide} vm={vm} />
            </div>
        );
    }

    return (
        <div
            className={`${toolPanelShell(vm.focusMode)} min-h-0 overflow-hidden ${
                vm.focusMode ? 'h-full' : `${fadeIn} max-h-[calc(100dvh-10.5rem)]`
            }`}
        >
            <RaidAlertHeader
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

                <RaidAlertRulesForm
                    aT={vm.aT}
                    cooldownSec={vm.cooldownSec}
                    setCooldownSec={vm.setCooldownSec}
                />

                <RaidAlertPresets
                    aT={vm.aT}
                    onApplied={(cfg: RaidAlertUrlConfig) => {
                        vm.applyPresetConfig(cfg);
                    }}
                />

                <div className="mt-0 min-h-0 flex-1 overflow-hidden">
                    <RaidAlertReactionPanels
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

            <RaidUnsavedToast
                dirty={vm.dirty}
                aT={vm.aT}
                saveLocalConfig={vm.saveLocalConfig}
                cancelLocalConfig={vm.cancelLocalConfig}
            />
        </div>
    );
}
