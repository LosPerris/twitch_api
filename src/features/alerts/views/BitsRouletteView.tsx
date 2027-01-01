import { useEffect, useRef } from 'react';
import { useDashboardScreen } from '@/features/dashboard/lib/tabs/useDashboardScreen';
import { BitsRouletteSkeleton } from '@/shared/ui/skeletons/BitsRouletteSkeleton';
import { fadeIn, toolPanelShell } from '@/core/utils/tw';
import { UpdateTwitchPermissionsCallout } from '@/features/dashboard/components/UpdateTwitchPermissions';
import { useBitsRouletteView } from '@/features/alerts/views/bitsRoulette/useBitsRouletteView';
import { BitsRouletteHeader } from '@/features/alerts/views/bitsRoulette/BitsRouletteHeader';
import { BitsRouletteConfigForm } from '@/features/alerts/views/bitsRoulette/BitsRouletteConfigForm';
import { BitsRouletteReactionPanels } from '@/features/alerts/views/bitsRoulette/BitsRouletteReactionPanels';
import { BitsUnsavedToast } from '@/features/alerts/views/bitsRoulette/BitsUnsavedToast';
import { BitsOverlayConfigPanel } from '@/features/alerts/views/bitsRoulette/overlayConfig/BitsOverlayConfigPanel';

function scrollDashboardTop() {
    const el = document.querySelector<HTMLElement>('[data-dashboard-scroll]');
    if (el) el.scrollTop = 0;
}

export function BitsRouletteView({ active = true }: { active?: boolean }) {
    const screen = useDashboardScreen('appearance');
    const configOpen = screen.open;
    const vm = useBitsRouletteView(active, !configOpen);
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

    if (vm.loading) {
        return <BitsRouletteSkeleton />;
    }

    if (configOpen) {
        return (
            <div className="animate-fade-soft min-h-0" style={{ animationDuration: '0.28s' }}>
                <BitsOverlayConfigPanel onBack={screen.hide} vm={vm} />
            </div>
        );
    }

    return (
        <div
            className={`${toolPanelShell(vm.focusMode)} min-h-0 overflow-hidden ${
                vm.focusMode ? 'h-full' : `${fadeIn} max-h-[calc(100dvh-10.5rem)]`
            }`}
        >
            <BitsRouletteHeader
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
                onOpenConfig={openConfig}
            />

            <div className="flex min-h-0 flex-1 flex-col overflow-hidden p-3 sm:p-4">
                <UpdateTwitchPermissionsCallout
                    hints={['bits']}
                    message={vm.aT.permissionsNeeded}
                    className="mb-2 shrink-0"
                />

                <BitsRouletteConfigForm
                    aT={vm.aT}
                    threshold={vm.threshold}
                    setThreshold={vm.setThreshold}
                    matchMode={vm.matchMode}
                    setMatchMode={vm.setMatchMode}
                    cooldownSec={vm.cooldownSec}
                    setCooldownSec={vm.setCooldownSec}
                />

                <div className="mt-2 min-h-0 flex-1 overflow-hidden">
                    <BitsRouletteReactionPanels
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
                        options={vm.options}
                        setOptions={vm.setOptions}
                        maxOptions={vm.maxOptions}
                        profile={vm.profile}
                    />
                </div>
            </div>

            <BitsUnsavedToast
                dirty={vm.dirty}
                aT={vm.aT}
                saveLocalConfig={vm.saveLocalConfig}
                cancelLocalConfig={vm.cancelLocalConfig}
            />
        </div>
    );
}
