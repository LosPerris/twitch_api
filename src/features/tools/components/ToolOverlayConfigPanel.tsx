import { useMemo, useState } from 'react';
import {
    OverlayAppearanceFields,
    OverlayConfigShell
} from '@/features/overlay/components/overlayConfigShell';
import type { OverlayTool } from '@/features/overlay/lib/types';
import { useTranslation } from '@/core/i18n/I18nContext';
import { resolveWheelPalette } from '@/features/tools/roulette/lib/wheelUtils';
import { readScopedPref } from '@/core/session/localPrefs';
import { overlayColorPrefKey } from '@/features/overlay/components/overlaySetup/overlaySetupPrefs';
import { useRequiredSession } from '@/core/session/useSession';

type ToolOverlayConfigPanelProps = {
    tool: Extract<OverlayTool, 'roulette' | 'trends' | 'questions'>;
    onBack: () => void;
    showColor?: boolean;
    showPreview?: boolean;
    onColorChange?: (color: string) => void;
};

export function ToolOverlayConfigPanel({
    tool,
    onBack,
    showColor = true,
    showPreview = false,
    onColorChange
}: ToolOverlayConfigPanelProps) {
    const session = useRequiredSession();
    const { t } = useTranslation();
    const cT = t.tools.overlayConfig;
    const [previewColor, setPreviewColor] = useState(
        () => readScopedPref(overlayColorPrefKey(tool), session.userId) || 'auto'
    );

    const sections = useMemo(
        () => [{ id: 'appearance' as const, label: cT.sectionAppearance }],
        [cT.sectionAppearance]
    );

    const palette = resolveWheelPalette(previewColor);

    return (
        <OverlayConfigShell
            tool={tool}
            title={cT.configTitle}
            description={cT.configDesc}
            backLabel={cT.back}
            onBack={onBack}
            sections={sections}
            previewTitle={showPreview ? cT.previewTitle : undefined}
            previewHint={showPreview ? cT.previewHint : undefined}
            preview={
                showPreview ? (
                    <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-border-subtle bg-[#121216]">
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div
                                className="flex size-[42%] items-center justify-center rounded-full border-4 shadow-lg"
                                style={{
                                    borderColor: palette.primaryHex,
                                    background: `conic-gradient(${palette.primaryHex}, color-mix(in srgb, ${palette.primaryHex} 45%, #0a0a0f), ${palette.primaryHex})`
                                }}
                            >
                                <div className="size-[42%] rounded-full bg-[#121216]" />
                            </div>
                        </div>
                    </div>
                ) : undefined
            }
        >
            {() => (
                <OverlayAppearanceFields
                    tool={tool}
                    showColor={showColor}
                    showScale
                    onColorChange={(color) => {
                        setPreviewColor(color);
                        onColorChange?.(color);
                    }}
                />
            )}
        </OverlayConfigShell>
    );
}
