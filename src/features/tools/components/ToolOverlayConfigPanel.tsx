import { useMemo, useState } from 'react';
import {
    OverlayAppearanceFields,
    OverlayConfigShell
} from '@/features/overlay/components/overlayConfigShell';
import type { OverlayTool } from '@/features/overlay/lib/types';
import { useTranslation } from '@/core/i18n/I18nContext';
import { readScopedPref } from '@/core/session/localPrefs';
import {
    overlayColorPrefKey,
    overlayScalePrefKey
} from '@/features/overlay/components/overlaySetup/overlaySetupPrefs';
import { useRequiredSession } from '@/core/session/useSession';
import {
    isOverlayScaleId,
    type OverlayScaleId
} from '@/features/overlay/lib/overlayAppearance';
import { RouletteOverlayPreview } from '@/features/tools/roulette/RouletteOverlayPreview';

type ToolOverlayConfigPanelProps = {
    tool: Extract<OverlayTool, 'roulette' | 'trends' | 'questions'>;
    onBack: () => void;
    showColor?: boolean;
    showPreview?: boolean;
    onColorChange?: (color: string) => void;
};

type ToolSectionId = 'look' | 'size';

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
    const [previewScale, setPreviewScale] = useState<OverlayScaleId>(() => {
        const stored = readScopedPref(overlayScalePrefKey(tool), session.userId);
        return stored && isOverlayScaleId(stored) ? stored : 'md';
    });

    const sections = useMemo(() => {
        const list: { id: ToolSectionId; label: string; group: 'appearance' }[] = [];
        if (showColor) list.push({ id: 'look', label: cT.sectionLook, group: 'appearance' as const });
        list.push({ id: 'size', label: cT.sectionSize, group: 'appearance' as const });
        return list;
    }, [cT.sectionLook, cT.sectionSize, showColor]);

    const preview =
        showPreview && tool === 'roulette' ? (
            <RouletteOverlayPreview wheelColor={previewColor} scale={previewScale} />
        ) : undefined;

    const handleColorChange = (color: string) => {
        setPreviewColor(color);
        onColorChange?.(color);
    };

    return (
        <OverlayConfigShell
            tool={tool}
            title={cT.configTitle}
            description={cT.configDesc}
            backLabel={cT.back}
            onBack={onBack}
            sections={sections}
            previewTitle={preview ? cT.previewTitle : undefined}
            previewHint={preview ? cT.previewHintRoulette : undefined}
            preview={preview}
        >
            {(active) => {
                if (active === 'look' && showColor) {
                    return (
                        <OverlayAppearanceFields
                            tool={tool}
                            showColor
                            showScale={false}
                            onColorChange={handleColorChange}
                        />
                    );
                }
                if (active === 'size') {
                    return (
                        <OverlayAppearanceFields
                            tool={tool}
                            showColor={false}
                            showScale
                            onScaleChange={setPreviewScale}
                        />
                    );
                }
                return null;
            }}
        </OverlayConfigShell>
    );
}
