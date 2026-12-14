import { Copy, Loader2 } from 'lucide-react';
import type { OverlayTool } from '@/features/overlay/lib/types';
import { Sheet } from '@/shared/ui/Sheet';
import { modalBtnPrimary } from '@/core/utils/tw';
import { useOverlaySetupModal } from '@/features/overlay/components/overlaySetup/useOverlaySetupModal';
import { OverlaySetupPlatformTabs } from '@/features/overlay/components/overlaySetup/OverlaySetupPlatformTabs';
import { OverlaySetupGuidePanel } from '@/features/overlay/components/overlaySetup/OverlaySetupGuidePanel';

interface OverlaySetupModalProps {
    open: boolean;
    onClose: () => void;
    tool: OverlayTool;
}

export function OverlaySetupModal({ open, onClose, tool }: OverlaySetupModalProps) {
    const {
        t,
        mT,
        platform,
        setPlatform,
        loading,
        copying,
        copied,
        guide,
        toolLabel,
        finalUrl,
        copyUrl
    } = useOverlaySetupModal(open, tool);

    return (
        <Sheet
            open={open}
            onClose={onClose}
            title={`${mT.titlePrefix} ${toolLabel}`}
            description={mT.description}
            footer={
                <div className="flex w-full flex-col gap-3">
                    <p className="text-[0.8125rem] leading-snug text-text-muted">
                        {mT.warning}{' '}
                        <strong className="font-semibold text-text-main">{mT.warningBold}</strong>
                    </p>
                    <button
                        type="button"
                        className={`${modalBtnPrimary} h-11 gap-2 text-[0.875rem]`}
                        disabled={!finalUrl || loading || copying}
                        onClick={() => void copyUrl()}
                    >
                        {loading ? (
                            <>
                                <Loader2 className="size-4 animate-spin" aria-hidden />
                                {mT.generating}
                            </>
                        ) : copying ? (
                            <>
                                <Loader2 className="size-4 animate-spin" aria-hidden />
                                {mT.copying}
                            </>
                        ) : copied ? (
                            mT.copied
                        ) : (
                            <>
                                <Copy className="size-4 shrink-0" aria-hidden />
                                {mT.copySrc}
                            </>
                        )}
                    </button>
                </div>
            }
        >
            <div className="flex flex-col gap-5">
                <OverlaySetupPlatformTabs
                    platform={platform}
                    onPlatformChange={setPlatform}
                    ariaLabel={t.common.aria.streamingPlatform}
                />

                <OverlaySetupGuidePanel guide={guide} sizeCaption={mT.sizeCaption} />
            </div>
        </Sheet>
    );
}
