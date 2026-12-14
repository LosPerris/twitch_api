import type { ReactNode } from 'react';
import { OverlayAppearanceButton } from '@/features/overlay/components/OverlayAppearanceButton';
import { OverlayUrlButton } from '@/features/overlay/components/OverlayUrlButton';
import type { OverlayTool } from '@/features/overlay/lib/types';

type OverlayHeaderActionsProps = {
    tool: OverlayTool;
    configLabel: string;
    onOpenConfig: () => void;
    onBeforeOpen?: () => void;
    /** Extra a la derecha del grupo (p. ej. InfoTooltip). */
    trailing?: ReactNode;
};

/** Par Overlay (guía OBS) + Apariencia (panel visual), agrupados para que se lean juntos. */
export function OverlayHeaderActions({
    tool,
    configLabel,
    onOpenConfig,
    onBeforeOpen,
    trailing
}: OverlayHeaderActionsProps) {
    return (
        <>
            <div
                className="inline-flex h-8 items-stretch overflow-hidden rounded-lg border border-border-subtle"
                role="group"
            >
                <OverlayUrlButton tool={tool} compact grouped onBeforeOpen={onBeforeOpen} />
                <OverlayAppearanceButton
                    label={configLabel}
                    onClick={onOpenConfig}
                    compact
                    grouped
                />
            </div>
            {trailing}
        </>
    );
}
