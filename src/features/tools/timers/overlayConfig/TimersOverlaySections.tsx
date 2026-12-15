import {
    BITS_FONT_FAMILIES,
    BITS_FONT_SIZES,
    BITS_LAYOUT_ALIGNS,
    normalizeBitsFontFamily,
    normalizeBitsFontSize,
    type BitsFontFamily,
    type BitsFontSize
} from '@/features/alerts/lib/bitsRouletteUrl';
import { toolConfigInput } from '@/core/utils/tw';
import { SelectField } from '@/shared/ui/SelectField';
import { SegmentToggle } from '@/shared/ui/SegmentToggle';
import { FlagToggle } from '@/shared/ui/FlagToggle';
import { ColorPicker } from '@/shared/ui/ColorPicker';
import type { Translations } from '@/core/i18n/locales/es';
import {
    TIMERS_BORDER_STYLES,
    TIMERS_FRAME_PADDINGS,
    TIMERS_FRAME_SHAPES,
    TIMERS_LABEL_ALIGNS,
    TIMERS_LABEL_POSITIONS,
    TIMERS_LABEL_SIZES,
    TIMERS_SEED_IDS,
    type TimersOverlayUrlConfig
} from '@/features/tools/timers/lib/timersOverlayTypes';
import { getTimersThemePreset } from '@/features/tools/timers/lib/timersOverlayPresets';
import {
    timersClockStyle,
    timersFrameStyle,
    timersStackStyle
} from '@/features/tools/timers/lib/timersOverlayStyles';
import {
    draftTimersLabelText,
    normalizeTimersBorderStyle,
    normalizeTimersFramePadding,
    normalizeTimersFrameShape,
    normalizeTimersLabelAlign,
    normalizeTimersLabelPosition,
    normalizeTimersLabelSize,
    normalizeTimersOverlayColor,
    normalizeTimersOverlayConfig,
    timersOffsetsForAlign
} from '@/features/tools/timers/lib/timersOverlayUrl';

export type TimersOverlaySectionProps = {
    config: TimersOverlayUrlConfig;
    aT: Translations['tools']['timers'];
    onUpdate: (patch: Partial<TimersOverlayUrlConfig>) => void;
};

function ColorRow({
    label,
    value,
    autoLabel,
    onChange,
    onAuto,
    fallback
}: {
    label: string;
    value: string;
    autoLabel: string;
    onChange: (hex: string) => void;
    onAuto: () => void;
    fallback: string;
}) {
    return (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-border-subtle bg-bg-secondary px-2.5 py-1.5">
            <span className="text-[0.7rem] text-text-muted">{label}</span>
            <div className="flex items-center gap-2">
                <ColorPicker
                    value={value === 'auto' ? fallback : value}
                    onChange={onChange}
                    aria-label={label}
                    size="sm"
                />
                <button
                    type="button"
                    className="text-[0.65rem] font-medium text-brand-text hover:underline"
                    onClick={onAuto}
                >
                    {autoLabel}
                </button>
            </div>
        </div>
    );
}

function RangeRow({
    label,
    hint,
    value,
    min,
    max,
    step = 1,
    suffix = '',
    onChange
}: {
    label: string;
    hint?: string;
    value: number;
    min: number;
    max: number;
    step?: number;
    suffix?: string;
    onChange: (n: number) => void;
}) {
    return (
        <label className="block text-[0.7rem] text-text-muted">
            <span className="flex items-center justify-between gap-2">
                <span>{label}</span>
                <span className="font-mono tabular-nums text-text-main">
                    {value}
                    {suffix}
                </span>
            </span>
            <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={value}
                onChange={(e) => onChange(Number(e.target.value))}
                className="mt-1.5 w-full accent-primary"
                aria-label={label}
            />
            {hint ? (
                <span className="mt-1 block text-[0.65rem] leading-snug text-text-muted">{hint}</span>
            ) : null}
        </label>
    );
}

export function TimersOverlayTextSection({ config, aT, onUpdate }: TimersOverlaySectionProps) {
    const text = normalizeTimersOverlayColor(config.textColor);
    const accent = normalizeTimersOverlayColor(config.accentColor);
    return (
        <div className="space-y-3">
            <ColorRow
                label={aT.textColor}
                value={text}
                autoLabel={aT.colorAuto}
                fallback="#ffffff"
                onChange={(hex) => onUpdate({ textColor: hex as `#${string}` })}
                onAuto={() => onUpdate({ textColor: 'auto' })}
            />
            <ColorRow
                label={aT.accentColor}
                value={accent}
                autoLabel={aT.colorAuto}
                fallback="#9146ff"
                onChange={(hex) => onUpdate({ accentColor: hex as `#${string}` })}
                onAuto={() => onUpdate({ accentColor: 'auto' })}
            />
            <label className="block text-[0.7rem] text-text-muted">
                {aT.fontSize}
                <div className="mt-1">
                    <SelectField
                        value={config.fontSize}
                        onChange={(e) =>
                            onUpdate({
                                fontSize: normalizeBitsFontSize(e.target.value) as BitsFontSize
                            })
                        }
                        aria-label={aT.fontSize}
                        className="!w-full !max-w-none min-w-0"
                        options={BITS_FONT_SIZES.map((size) => ({
                            value: size,
                            label: aT.fontSizes[size]
                        }))}
                    />
                </div>
            </label>
            <label className="block text-[0.7rem] text-text-muted">
                {aT.fontFamily}
                <div className="mt-1">
                    <SelectField
                        value={config.fontFamily}
                        onChange={(e) =>
                            onUpdate({
                                fontFamily: normalizeBitsFontFamily(
                                    e.target.value
                                ) as BitsFontFamily
                            })
                        }
                        aria-label={aT.fontFamily}
                        className="!w-full !max-w-none min-w-0"
                        options={BITS_FONT_FAMILIES.map((family) => ({
                            value: family,
                            label: aT.fontFamilies[family]
                        }))}
                    />
                </div>
            </label>
            <RangeRow
                label={aT.digitScale}
                hint={aT.digitScaleHint}
                value={config.digitScale}
                min={70}
                max={140}
                suffix="%"
                onChange={(digitScale) => onUpdate({ digitScale })}
            />
            <RangeRow
                label={aT.letterSpacing}
                hint={aT.letterSpacingHint}
                value={config.letterSpacing}
                min={-20}
                max={40}
                onChange={(letterSpacing) => onUpdate({ letterSpacing })}
            />
            <RangeRow
                label={aT.glowStrength}
                hint={aT.glowStrengthHint}
                value={config.glowStrength}
                min={0}
                max={100}
                onChange={(glowStrength) => onUpdate({ glowStrength })}
            />
            <RangeRow
                label={aT.digitOpacity}
                value={config.digitOpacity}
                min={0}
                max={100}
                suffix="%"
                onChange={(digitOpacity) => onUpdate({ digitOpacity })}
            />
            <RangeRow
                label={aT.lineHeight}
                value={config.lineHeight}
                min={80}
                max={160}
                suffix="%"
                onChange={(lineHeight) => onUpdate({ lineHeight })}
            />
            <ColorRow
                label={aT.shadowColor}
                value={normalizeTimersOverlayColor(config.shadowColor)}
                autoLabel={aT.colorAuto}
                fallback="#000000"
                onChange={(hex) => onUpdate({ shadowColor: hex as `#${string}` })}
                onAuto={() => onUpdate({ shadowColor: 'auto' })}
            />
            <RangeRow
                label={aT.shadowBlur}
                value={config.shadowBlur}
                min={0}
                max={40}
                suffix="px"
                onChange={(shadowBlur) => onUpdate({ shadowBlur })}
            />
            <ColorRow
                label={aT.outlineColor}
                value={normalizeTimersOverlayColor(config.outlineColor)}
                autoLabel={aT.colorAuto}
                fallback="#ffffff"
                onChange={(hex) => onUpdate({ outlineColor: hex as `#${string}` })}
                onAuto={() => onUpdate({ outlineColor: 'auto' })}
            />
            <RangeRow
                label={aT.outlineWidth}
                hint={aT.outlineWidthHint}
                value={config.outlineWidth}
                min={0}
                max={16}
                suffix="px"
                onChange={(outlineWidth) => onUpdate({ outlineWidth })}
            />
            <FlagToggle
                label={aT.textBold}
                checked={config.textBold}
                onChange={(textBold) => onUpdate({ textBold })}
                onLabel={aT.toggleOn}
                offLabel={aT.toggleOff}
            />
            <FlagToggle
                label={aT.textItalic}
                checked={config.textItalic}
                onChange={(textItalic) => onUpdate({ textItalic })}
                onLabel={aT.toggleOn}
                offLabel={aT.toggleOff}
            />
            <FlagToggle
                label={aT.textShadow}
                checked={config.textShadow}
                onChange={(textShadow) => onUpdate({ textShadow })}
                onLabel={aT.toggleOn}
                offLabel={aT.toggleOff}
            />
        </div>
    );
}

export function TimersOverlayStyleSection({ config, aT, onUpdate }: TimersOverlaySectionProps) {
    const bg = normalizeTimersOverlayColor(config.cardBg);
    const bg2 = normalizeTimersOverlayColor(config.cardBg2);
    const border = normalizeTimersOverlayColor(config.borderColor);
    const glow = normalizeTimersOverlayColor(config.glowColor);
    return (
        <div className="space-y-3">
            <div>
                <p className="mb-1.5 text-[0.7rem] text-text-muted">{aT.frameShape}</p>
                <SegmentToggle
                    value={config.frameShape}
                    aria-label={aT.frameShape}
                    buttonClassName="!px-1.5 !text-[0.65rem]"
                    onChange={(id) => onUpdate({ frameShape: normalizeTimersFrameShape(id) })}
                    options={TIMERS_FRAME_SHAPES.map((id) => ({
                        id,
                        label: aT.frameShapes[id]
                    }))}
                />
                <p className="mt-1.5 text-[0.65rem] leading-snug text-text-muted">
                    {aT.frameShapeHint}
                </p>
            </div>

            <div>
                <p className="mb-1.5 text-[0.7rem] text-text-muted">{aT.effects}</p>
                <div className="space-y-2">
                    <FlagToggle
                        label={aT.glassBlur}
                        hint={aT.glassBlurHint}
                        checked={config.glassBlur}
                        onChange={(glassBlur) =>
                            onUpdate(
                                glassBlur
                                    ? {
                                          glassBlur: true,
                                          blurPx: config.blurPx > 0 ? config.blurPx : 18,
                                          ...(config.frameShape === 'none'
                                              ? { frameShape: 'card' as const }
                                              : {})
                                      }
                                    : { glassBlur: false, blurPx: 0 }
                            )
                        }
                        onLabel={aT.toggleOn}
                        offLabel={aT.toggleOff}
                    />
                    <FlagToggle
                        label={aT.hardShadow}
                        hint={aT.hardShadowHint}
                        checked={config.hardShadow}
                        onChange={(hardShadow) => onUpdate({ hardShadow })}
                        onLabel={aT.toggleOn}
                        offLabel={aT.toggleOff}
                    />
                    <FlagToggle
                        label={aT.scanlines}
                        hint={aT.scanlinesHint}
                        checked={config.scanlines}
                        onChange={(scanlines) => onUpdate({ scanlines })}
                        onLabel={aT.toggleOn}
                        offLabel={aT.toggleOff}
                    />
                    <FlagToggle
                        label={aT.showDecor}
                        hint={aT.showDecorHint}
                        checked={config.showDecor}
                        onChange={(showDecor) => onUpdate({ showDecor })}
                        onLabel={aT.toggleOn}
                        offLabel={aT.toggleOff}
                    />
                    <FlagToggle
                        label={aT.useGradient}
                        hint={aT.useGradientHint}
                        checked={config.useGradient}
                        onChange={(useGradient) => onUpdate({ useGradient })}
                        onLabel={aT.toggleOn}
                        offLabel={aT.toggleOff}
                    />
                </div>
            </div>
            <ColorRow
                label={aT.glowColor}
                value={glow}
                autoLabel={aT.colorAuto}
                fallback="#ffffff"
                onChange={(hex) => onUpdate({ glowColor: hex as `#${string}` })}
                onAuto={() => onUpdate({ glowColor: 'auto' })}
            />

            <ColorRow
                label={aT.cardBg}
                value={bg}
                autoLabel={aT.colorAuto}
                fallback="#1a1a24"
                onChange={(hex) => onUpdate({ cardBg: hex as `#${string}` })}
                onAuto={() => onUpdate({ cardBg: 'auto' })}
            />
            <ColorRow
                label={aT.cardBg2}
                value={bg2}
                autoLabel={aT.colorAuto}
                fallback="#312e81"
                onChange={(hex) => onUpdate({ cardBg2: hex as `#${string}` })}
                onAuto={() => onUpdate({ cardBg2: 'auto' })}
            />
            <ColorRow
                label={aT.borderColor}
                value={border}
                autoLabel={aT.colorAuto}
                fallback="#ffffff"
                onChange={(hex) => onUpdate({ borderColor: hex as `#${string}` })}
                onAuto={() => onUpdate({ borderColor: 'auto' })}
            />
            <RangeRow
                label={aT.frameOpacity}
                hint={aT.frameOpacityHint}
                value={config.frameOpacity}
                min={0}
                max={100}
                suffix="%"
                onChange={(frameOpacity) => onUpdate({ frameOpacity })}
            />
            <RangeRow
                label={aT.borderWidth}
                value={config.borderWidth}
                min={0}
                max={12}
                suffix="px"
                onChange={(borderWidth) => onUpdate({ borderWidth })}
            />
            <div>
                <p className="mb-1.5 text-[0.7rem] text-text-muted">{aT.borderStyle}</p>
                <SegmentToggle
                    value={config.borderStyle}
                    aria-label={aT.borderStyle}
                    buttonClassName="!px-1.5 !text-[0.65rem]"
                    onChange={(id) => onUpdate({ borderStyle: normalizeTimersBorderStyle(id) })}
                    options={TIMERS_BORDER_STYLES.map((id) => ({
                        id,
                        label: aT.borderStyles[id]
                    }))}
                />
            </div>
            <RangeRow
                label={aT.radiusPx}
                hint={aT.radiusPxHint}
                value={config.radiusPx}
                min={0}
                max={999}
                suffix="px"
                onChange={(radiusPx) => onUpdate({ radiusPx })}
            />
            <RangeRow
                label={aT.padX}
                value={config.padX}
                min={0}
                max={64}
                suffix="px"
                onChange={(padX) => onUpdate({ padX })}
            />
            <RangeRow
                label={aT.padY}
                value={config.padY}
                min={0}
                max={64}
                suffix="px"
                onChange={(padY) => onUpdate({ padY })}
            />
            <RangeRow
                label={aT.gradientAngle}
                value={config.gradientAngle}
                min={0}
                max={360}
                suffix="°"
                onChange={(gradientAngle) => onUpdate({ gradientAngle })}
            />
            <RangeRow
                label={aT.blurPx}
                value={config.blurPx}
                min={0}
                max={40}
                suffix="px"
                onChange={(blurPx) =>
                    onUpdate({
                        blurPx,
                        glassBlur: blurPx > 0,
                        ...(blurPx > 0 && config.frameShape === 'none'
                            ? { frameShape: 'card' as const }
                            : {})
                    })
                }
            />
            <ColorRow
                label={aT.boxShadowColor}
                value={normalizeTimersOverlayColor(config.boxShadowColor)}
                autoLabel={aT.colorAuto}
                fallback="#000000"
                onChange={(hex) => onUpdate({ boxShadowColor: hex as `#${string}` })}
                onAuto={() => onUpdate({ boxShadowColor: 'auto' })}
            />
            <RangeRow
                label={aT.boxShadowX}
                value={config.boxShadowX}
                min={-24}
                max={24}
                suffix="px"
                onChange={(boxShadowX) => onUpdate({ boxShadowX })}
            />
            <RangeRow
                label={aT.boxShadowY}
                value={config.boxShadowY}
                min={-24}
                max={24}
                suffix="px"
                onChange={(boxShadowY) => onUpdate({ boxShadowY })}
            />
            <RangeRow
                label={aT.boxShadowBlur}
                value={config.boxShadowBlur}
                min={0}
                max={40}
                suffix="px"
                onChange={(boxShadowBlur) => onUpdate({ boxShadowBlur })}
            />
            <RangeRow
                label={aT.scanlineStrength}
                value={config.scanlineStrength}
                min={0}
                max={100}
                suffix="%"
                onChange={(scanlineStrength) => onUpdate({ scanlineStrength })}
            />
            <div>
                <p className="mb-1.5 text-[0.7rem] text-text-muted">{aT.framePadding}</p>
                <SegmentToggle
                    value={config.framePadding}
                    aria-label={aT.framePadding}
                    buttonClassName="!px-1.5 !text-[0.7rem]"
                    onChange={(id) => onUpdate({ framePadding: normalizeTimersFramePadding(id) })}
                    options={TIMERS_FRAME_PADDINGS.map((id) => ({
                        id,
                        label: aT.framePaddings[id]
                    }))}
                />
            </div>

            <details className="rounded-lg border border-border-subtle px-2.5 py-2">
                <summary className="cursor-pointer text-[0.75rem] font-semibold text-text-main">
                    {aT.seedsTitle}
                </summary>
                <p className="mt-1.5 text-[0.65rem] leading-snug text-text-muted">{aT.seedsHint}</p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                    {TIMERS_SEED_IDS.map((id) => {
                        const sample = normalizeTimersOverlayConfig(getTimersThemePreset(id));
                        return (
                            <button
                                key={id}
                                type="button"
                                onClick={() => onUpdate(getTimersThemePreset(id))}
                                className="overflow-hidden rounded-lg border border-border-subtle text-left transition hover:border-border-strong"
                            >
                                <span className="flex h-[4.75rem] items-center justify-center bg-[#07080c]">
                                    <span
                                        className="origin-center scale-[0.55]"
                                        style={{
                                            ...timersStackStyle(sample),
                                            ...timersFrameStyle(sample)
                                        }}
                                    >
                                        <span
                                            className="tabular-nums"
                                            style={timersClockStyle(sample, {
                                                preview: true,
                                                primaryFallback: 'var(--primary, #f4f4f5)'
                                            })}
                                        >
                                            12:00
                                        </span>
                                    </span>
                                </span>
                                <span className="block bg-bg-secondary px-2 py-1.5 text-[0.7rem] font-medium text-text-main">
                                    {aT.seeds[id]}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </details>
        </div>
    );
}

export function TimersOverlayLayoutSection({ config, aT, onUpdate }: TimersOverlaySectionProps) {
    return (
        <div className="space-y-3">
            <div>
                <p className="mb-1.5 text-[0.7rem] text-text-muted">{aT.layoutAlign}</p>
                <SegmentToggle
                    value={config.layoutAlign}
                    aria-label={aT.layoutAlign}
                    buttonClassName="!px-1.5 !text-[0.7rem]"
                    onChange={(align) => onUpdate(timersOffsetsForAlign(align))}
                    options={BITS_LAYOUT_ALIGNS.map((align) => ({
                        id: align,
                        label: aT.layoutAligns[align]
                    }))}
                />
                <p className="mt-1.5 text-[0.65rem] leading-snug text-text-muted">
                    {aT.layoutAlignHint}
                </p>
            </div>
            <button
                type="button"
                onClick={() => onUpdate(timersOffsetsForAlign(config.layoutAlign))}
                className="inline-flex h-8 w-full items-center justify-center rounded-md border border-border-subtle px-3 text-[0.75rem] font-medium text-text-main transition hover:bg-white/5"
            >
                {aT.resetOffset}
            </button>
        </div>
    );
}

export function TimersOverlayContentSection({ config, aT, onUpdate }: TimersOverlaySectionProps) {
    return (
        <div className="space-y-3">
            <FlagToggle
                label={aT.showLabel}
                checked={config.showLabel}
                onChange={(showLabel) => onUpdate({ showLabel })}
                onLabel={aT.toggleOn}
                offLabel={aT.toggleOff}
            />
            <ColorRow
                        label={aT.labelColor}
                        value={normalizeTimersOverlayColor(config.labelColor)}
                        autoLabel={aT.colorAuto}
                        fallback="#ffffff"
                        onChange={(hex) => onUpdate({ labelColor: hex as `#${string}` })}
                        onAuto={() => onUpdate({ labelColor: 'auto' })}
                    />
                    <div>
                        <p className="mb-1.5 text-[0.7rem] text-text-muted">{aT.labelPosition}</p>
                        <SegmentToggle
                            value={config.labelPosition}
                            aria-label={aT.labelPosition}
                            buttonClassName="!px-1.5 !text-[0.7rem]"
                            onChange={(id) =>
                                onUpdate({ labelPosition: normalizeTimersLabelPosition(id) })
                            }
                            options={TIMERS_LABEL_POSITIONS.map((id) => ({
                                id,
                                label: aT.labelPositions[id]
                            }))}
                        />
                    </div>
                    <label className="block text-[0.7rem] text-text-muted">
                        {aT.labelText}
                        <input
                            type="text"
                            value={config.labelText}
                            maxLength={40}
                            onChange={(e) =>
                                onUpdate({ labelText: draftTimersLabelText(e.target.value) })
                            }
                            placeholder={aT.labelTextPlaceholder}
                            aria-label={aT.labelText}
                            className={`${toolConfigInput} mt-1 w-full`}
                        />
                        <span className="mt-1 block text-[0.65rem] leading-snug text-text-muted">
                            {aT.labelTextHint}
                        </span>
                    </label>
                    <div>
                        <p className="mb-1.5 text-[0.7rem] text-text-muted">{aT.labelAlign}</p>
                        <SegmentToggle
                            value={config.labelAlign}
                            aria-label={aT.labelAlign}
                            buttonClassName="!px-1.5 !text-[0.7rem]"
                            onChange={(id) => onUpdate({ labelAlign: normalizeTimersLabelAlign(id) })}
                            options={TIMERS_LABEL_ALIGNS.map((id) => ({
                                id,
                                label: aT.labelAligns[id]
                            }))}
                        />
                    </div>
                    <FlagToggle
                        label={aT.labelBold}
                        checked={config.labelBold}
                        onChange={(labelBold) => onUpdate({ labelBold })}
                        onLabel={aT.toggleOn}
                        offLabel={aT.toggleOff}
                    />
                    <FlagToggle
                        label={aT.labelItalic}
                        checked={config.labelItalic}
                        onChange={(labelItalic) => onUpdate({ labelItalic })}
                        onLabel={aT.toggleOn}
                        offLabel={aT.toggleOff}
                    />
                    <FlagToggle
                        label={aT.labelUppercase}
                        checked={config.labelUppercase}
                        onChange={(labelUppercase) => onUpdate({ labelUppercase })}
                        onLabel={aT.toggleOn}
                        offLabel={aT.toggleOff}
                    />
                    <RangeRow
                        label={aT.labelOpacity}
                        value={config.labelOpacity}
                        min={0}
                        max={100}
                        suffix="%"
                        onChange={(labelOpacity) => onUpdate({ labelOpacity })}
                    />
                    <RangeRow
                        label={aT.labelTracking}
                        value={config.labelTracking}
                        min={-10}
                        max={40}
                        onChange={(labelTracking) => onUpdate({ labelTracking })}
                    />
                    <RangeRow
                        label={aT.stackGap}
                        value={config.stackGap}
                        min={0}
                        max={32}
                        suffix="px"
                        onChange={(stackGap) => onUpdate({ stackGap })}
                    />
                    <div>
                        <p className="mb-1.5 text-[0.7rem] text-text-muted">{aT.labelSize}</p>
                        <SegmentToggle
                            value={config.labelSize}
                            aria-label={aT.labelSize}
                            buttonClassName="!px-1.5 !text-[0.7rem]"
                            onChange={(id) =>
                                onUpdate({ labelSize: normalizeTimersLabelSize(id) })
                            }
                            options={TIMERS_LABEL_SIZES.map((id) => ({
                                id,
                                label: aT.labelSizes[id]
                            }))}
                        />
                    </div>
            <ColorRow
                label={aT.accentBarColor}
                value={normalizeTimersOverlayColor(config.accentBarColor)}
                autoLabel={aT.colorAuto}
                fallback="#ffffff"
                onChange={(hex) => onUpdate({ accentBarColor: hex as `#${string}` })}
                onAuto={() => onUpdate({ accentBarColor: 'auto' })}
            />
            <RangeRow
                label={aT.accentBarHeight}
                value={config.accentBarHeight}
                min={0}
                max={16}
                suffix="px"
                onChange={(accentBarHeight) => onUpdate({ accentBarHeight })}
            />
            <RangeRow
                label={aT.accentBarWidth}
                value={config.accentBarWidth}
                min={0}
                max={100}
                suffix="%"
                onChange={(accentBarWidth) => onUpdate({ accentBarWidth })}
            />
            <RangeRow
                label={aT.accentBarRadius}
                value={config.accentBarRadius}
                min={0}
                max={20}
                suffix="px"
                onChange={(accentBarRadius) => onUpdate({ accentBarRadius })}
            />
            <RangeRow
                label={aT.accentBarGap}
                value={config.accentBarGap}
                min={0}
                max={32}
                suffix="px"
                onChange={(accentBarGap) => onUpdate({ accentBarGap })}
            />
            <ColorRow
                label={aT.badgeBg}
                value={normalizeTimersOverlayColor(config.badgeBg)}
                autoLabel={aT.colorAuto}
                fallback="#064e3b"
                onChange={(hex) => onUpdate({ badgeBg: hex as `#${string}` })}
                onAuto={() => onUpdate({ badgeBg: 'auto' })}
            />
            <ColorRow
                label={aT.badgeText}
                value={normalizeTimersOverlayColor(config.badgeText)}
                autoLabel={aT.colorAuto}
                fallback="#a7f3d0"
                onChange={(hex) => onUpdate({ badgeText: hex as `#${string}` })}
                onAuto={() => onUpdate({ badgeText: 'auto' })}
            />
            <RangeRow
                label={aT.badgeRadius}
                value={config.badgeRadius}
                min={0}
                max={24}
                suffix="px"
                onChange={(badgeRadius) => onUpdate({ badgeRadius })}
            />
            <RangeRow
                label={aT.pulseScale}
                value={config.pulseScale}
                min={100}
                max={140}
                suffix="%"
                onChange={(pulseScale) => onUpdate({ pulseScale })}
            />
            <FlagToggle
                label={aT.showAccentBar}
                hint={aT.showAccentBarHint}
                checked={config.showAccentBar}
                onChange={(showAccentBar) => onUpdate({ showAccentBar })}
                onLabel={aT.toggleOn}
                offLabel={aT.toggleOff}
            />
            <FlagToggle
                label={aT.showLastExtension}
                hint={aT.showLastExtensionHint}
                checked={config.showLastExtension}
                onChange={(showLastExtension) => onUpdate({ showLastExtension })}
                onLabel={aT.toggleOn}
                offLabel={aT.toggleOff}
            />
            <FlagToggle
                label={aT.pulseOnExtend}
                hint={aT.pulseOnExtendHint}
                checked={config.pulseOnExtend}
                onChange={(pulseOnExtend) => onUpdate({ pulseOnExtend })}
                onLabel={aT.toggleOn}
                offLabel={aT.toggleOff}
            />
        </div>
    );
}
