import { useEffect, useMemo, useState } from 'react';
import {
    OverlayAppearanceFields,
    OverlayConfigShell
} from '@/features/overlay/components/overlayConfigShell';
import {
    TimersOverlayContentSection,
    TimersOverlayLayoutSection,
    TimersOverlayStyleSection,
    TimersOverlayTextSection
} from '@/features/tools/timers/overlayConfig/TimersOverlaySections';
import { TimersOverlayPreview } from '@/features/tools/timers/overlayConfig/TimersOverlayPreview';
import {
    patchTimersOverlayPrefs,
    readTimersOverlayPrefs
} from '@/features/tools/timers/lib/timersOverlayPrefs';
import type { TimersOverlayUrlConfig } from '@/features/tools/timers/lib/timersOverlayTypes';
import type { BitsLayoutOffset } from '@/features/alerts/lib/bitsRouletteTypes';
import { useRequiredSession } from '@/core/session/useSession';
import { useTranslation } from '@/core/i18n/I18nContext';
import { readScopedPref } from '@/core/session/localPrefs';
import {
    overlayColorPrefKey,
    overlayScalePrefKey
} from '@/features/overlay/components/overlaySetup/overlaySetupPrefs';
import {
    isOverlayScaleId,
    type OverlayScaleId
} from '@/features/overlay/lib/overlayAppearance';

type TimersSectionId = 'look' | 'text' | 'style' | 'layout' | 'content';

type TimersOverlayConfigPanelProps = {
    onBack: () => void;
};

export function TimersOverlayConfigPanel({ onBack }: TimersOverlayConfigPanelProps) {
    const session = useRequiredSession();
    const { t } = useTranslation();
    const aT = t.tools.timers;
    const tool = 'timers' as const;
    const [config, setConfig] = useState<TimersOverlayUrlConfig>(() =>
        readTimersOverlayPrefs(session.userId)
    );
    const [previewColor, setPreviewColor] = useState(
        () => readScopedPref(overlayColorPrefKey(tool), session.userId) || 'auto'
    );
    const [previewScale, setPreviewScale] = useState<OverlayScaleId>(() => {
        const stored = readScopedPref(overlayScalePrefKey(tool), session.userId);
        return stored && isOverlayScaleId(stored) ? stored : 'md';
    });
    const [pulseToken, setPulseToken] = useState(0);

    useEffect(() => {
        setConfig(readTimersOverlayPrefs(session.userId));
    }, [session.userId]);

    const sections = useMemo(
        () =>
            [
                { id: 'look' as const, label: aT.sectionLook, group: 'appearance' as const },
                { id: 'text' as const, label: aT.sectionText, group: 'content' as const },
                { id: 'style' as const, label: aT.sectionStyle, group: 'appearance' as const },
                { id: 'layout' as const, label: aT.sectionLayout, group: 'appearance' as const },
                { id: 'content' as const, label: aT.sectionContent, group: 'content' as const }
            ] satisfies { id: TimersSectionId; label: string; group: 'content' | 'appearance' }[],
        [aT]
    );

    const update = (patch: Partial<TimersOverlayUrlConfig>) => {
        const next = patchTimersOverlayPrefs(session.userId, patch);
        setConfig(next);
        if (
            patch.pulseOnExtend === true ||
            patch.showLastExtension === true ||
            ('layoutOffset' in patch && config.pulseOnExtend)
        ) {
            setPulseToken((n) => n + 1);
        }
    };

    const onOffsetChange = (layoutOffset: BitsLayoutOffset) => {
        update({ layoutOffset });
    };

    const preview = (
        <TimersOverlayPreview
            config={config}
            scale={previewScale}
            color={previewColor}
            showSampleExtension={config.showLastExtension}
            pulseToken={pulseToken}
            onOffsetChange={onOffsetChange}
        />
    );

    return (
        <OverlayConfigShell
            tool={tool}
            title={aT.configTitle}
            description={aT.configDesc}
            backLabel={aT.back}
            onBack={onBack}
            sections={sections}
            previewTitle={aT.previewTitle}
            previewHint={aT.previewHint}
            preview={preview}
        >
            {(active) => {
                if (active === 'look') {
                    return (
                        <OverlayAppearanceFields
                            tool={tool}
                            showColor
                            showScale
                            onColorChange={(next) => {
                                setPreviewColor(next);
                                // Color de Apariencia pinta el overlay: campos en Auto
                                // siguen primaryFallback / --primary.
                                update({
                                    textColor: 'auto',
                                    accentColor: 'auto',
                                    glowColor: 'auto',
                                    borderColor: 'auto',
                                    labelColor: 'auto',
                                    accentBarColor: 'auto',
                                    badgeBg: 'auto',
                                    badgeText: 'auto'
                                });
                            }}
                            onScaleChange={setPreviewScale}
                        />
                    );
                }
                if (active === 'text') {
                    return <TimersOverlayTextSection config={config} aT={aT} onUpdate={update} />;
                }
                if (active === 'style') {
                    return <TimersOverlayStyleSection config={config} aT={aT} onUpdate={update} />;
                }
                if (active === 'layout') {
                    return <TimersOverlayLayoutSection config={config} aT={aT} onUpdate={update} />;
                }
                if (active === 'content') {
                    return (
                        <TimersOverlayContentSection config={config} aT={aT} onUpdate={update} />
                    );
                }
                return null;
            }}
        </OverlayConfigShell>
    );
}
