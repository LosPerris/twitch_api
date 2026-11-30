import { useEffect, useRef, useState } from 'react';
import { BitsRouletteSkeleton } from '@/shared/ui/skeletons/BitsRouletteSkeleton';
import { fadeIn, toolPanelShell } from '@/core/utils/tw';
import { UpdateTwitchPermissionsCallout } from '@/features/dashboard/components/UpdateTwitchPermissions';
import { useBitsRouletteView } from '@/features/alerts/views/bitsRoulette/useBitsRouletteView';
import { BitsRouletteHeader } from '@/features/alerts/views/bitsRoulette/BitsRouletteHeader';
import { BitsRouletteConfigForm } from '@/features/alerts/views/bitsRoulette/BitsRouletteConfigForm';
import { BitsRouletteReactionPanels } from '@/features/alerts/views/bitsRoulette/BitsRouletteReactionPanels';
import { BitsRouletteFooterActions } from '@/features/alerts/views/bitsRoulette/BitsRouletteFooterActions';
import { BitsOverlayConfigPanel } from '@/features/alerts/views/bitsRoulette/overlayConfig/BitsOverlayConfigPanel';

function scrollDashboardTop() {
    const el = document.querySelector<HTMLElement>('[data-dashboard-scroll]');
    if (el) el.scrollTop = 0;
}

export function BitsRouletteView({ active = true }: { active?: boolean }) {
    const vm = useBitsRouletteView(active);
    const [configOpen, setConfigOpen] = useState(false);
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
            setConfigOpen(true);
        }, 0);
    };

    if (vm.loading) {
        return <BitsRouletteSkeleton />;
    }

    if (configOpen) {
        return (
            <div className="animate-fade-soft min-h-0" style={{ animationDuration: '0.28s' }}>
                <BitsOverlayConfigPanel onBack={() => setConfigOpen(false)} vm={vm} />
            </div>
        );
    }

    return (
        <div className={`${toolPanelShell(vm.focusMode)} ${vm.focusMode ? '' : fadeIn}`}>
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

            <div className={`overflow-y-auto p-5 ${vm.focusMode ? 'min-h-0 flex-1' : ''}`}>
                <UpdateTwitchPermissionsCallout
                    hints={['bits']}
                    message={vm.aT.permissionsNeeded}
                    className="mb-4"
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

                <BitsRouletteReactionPanels
                    aT={vm.aT}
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

                <BitsRouletteFooterActions
                    aT={vm.aT}
                    saveLocalConfig={vm.saveLocalConfig}
                    testSpin={vm.testSpin}
                    testing={vm.testing}
                />
            </div>
        </div>
    );
}
