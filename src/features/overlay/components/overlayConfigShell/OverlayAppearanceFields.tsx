import { useRequiredSession } from '@/core/session/useSession';
import { readScopedPref, writeScopedPref } from '@/core/session/localPrefs';
import { useTranslation } from '@/core/i18n/I18nContext';
import type { OverlayTool } from '@/features/overlay/lib/types';
import {
    isOverlayScaleId,
    type OverlayScaleId
} from '@/features/overlay/lib/overlayAppearance';
import {
    overlayColorPrefKey,
    overlayScalePrefKey
} from '@/features/overlay/components/overlaySetup/overlaySetupPrefs';
import {
    resolveWheelPalette,
    ROULETTE_COLOR_PRESETS
} from '@/features/tools/roulette/lib/wheelUtils';
import { themeActiveChoice, themeIdleChoice } from '@/core/utils/tw';
import { useEffect, useState } from 'react';

type OverlayAppearanceFieldsProps = {
    tool: OverlayTool;
    showColor?: boolean;
    showScale?: boolean;
    onColorChange?: (color: string) => void;
    onScaleChange?: (scale: OverlayScaleId) => void;
};

export function OverlayAppearanceFields({
    tool,
    showColor = true,
    showScale = true,
    onColorChange,
    onScaleChange
}: OverlayAppearanceFieldsProps) {
    const session = useRequiredSession();
    const { t } = useTranslation();
    const aT = t.overlay.appearance;
    const [color, setColor] = useState(
        () => readScopedPref(overlayColorPrefKey(tool), session.userId) || 'auto'
    );
    const [scale, setScale] = useState<OverlayScaleId>(() => {
        const stored = readScopedPref(overlayScalePrefKey(tool), session.userId);
        return stored && isOverlayScaleId(stored) ? stored : 'md';
    });

    useEffect(() => {
        setColor(readScopedPref(overlayColorPrefKey(tool), session.userId) || 'auto');
        const stored = readScopedPref(overlayScalePrefKey(tool), session.userId);
        setScale(stored && isOverlayScaleId(stored) ? stored : 'md');
    }, [tool, session.userId]);

    const changeColor = (next: string) => {
        setColor(next);
        writeScopedPref(overlayColorPrefKey(tool), session.userId, next);
        onColorChange?.(next);
    };

    const changeScale = (next: OverlayScaleId) => {
        setScale(next);
        writeScopedPref(overlayScalePrefKey(tool), session.userId, next);
        onScaleChange?.(next);
    };

    return (
        <div className="space-y-4">
            {showColor ? (
                <div>
                    <p className="mb-1.5 text-[0.7rem] font-semibold text-text-muted">
                        {aT.colorLabel}
                    </p>
                    <div className="grid grid-cols-3 gap-1.5">
                        {ROULETTE_COLOR_PRESETS.map((preset) => {
                            const isSelected = color === preset.id;
                            const palette = resolveWheelPalette(preset.id);
                            return (
                                <button
                                    key={preset.id}
                                    type="button"
                                    onClick={() => changeColor(preset.id)}
                                    title={preset.label}
                                    className={`flex items-center gap-1.5 overflow-hidden rounded-md px-2 py-1.5 text-left text-[0.65rem] font-medium ${
                                        isSelected ? themeActiveChoice : themeIdleChoice
                                    }`}
                                >
                                    <span
                                        className="size-3 shrink-0 rounded-full border border-white/20"
                                        style={{
                                            backgroundColor: preset.isAuto
                                                ? 'var(--primary)'
                                                : palette.primaryHex
                                        }}
                                    />
                                    <span className="min-w-0 truncate">{preset.label}</span>
                                </button>
                            );
                        })}
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-3 rounded-lg border border-border-subtle bg-bg-secondary px-2.5 py-1.5">
                        <span className="text-[0.65rem] text-text-muted">{aT.customColor}</span>
                        <div className="flex items-center gap-2">
                            <input
                                type="color"
                                aria-label={aT.customColor}
                                value={color.startsWith('#') ? color : '#9146ff'}
                                onChange={(e) => changeColor(e.target.value)}
                                className="size-5 cursor-pointer rounded border-0 bg-transparent p-0"
                            />
                            <span className="font-mono text-[0.65rem] uppercase text-text-main">
                                {color.startsWith('#') ? color : aT.preset}
                            </span>
                        </div>
                    </div>
                </div>
            ) : null}

            {showScale ? (
                <div>
                    <p className="mb-1.5 text-[0.7rem] font-semibold text-text-muted">
                        {aT.scaleLabel}
                    </p>
                    <div className="grid grid-cols-3 gap-1.5">
                        {(['sm', 'md', 'lg'] as const).map((id) => {
                            const selected = scale === id;
                            const label =
                                id === 'sm' ? aT.scaleSm : id === 'lg' ? aT.scaleLg : aT.scaleMd;
                            return (
                                <button
                                    key={id}
                                    type="button"
                                    onClick={() => changeScale(id)}
                                    className={`rounded-md px-2 py-1.5 text-[0.65rem] font-medium ${
                                        selected ? themeActiveChoice : themeIdleChoice
                                    }`}
                                >
                                    {label}
                                </button>
                            );
                        })}
                    </div>
                </div>
            ) : null}
        </div>
    );
}
