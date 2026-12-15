import { useMemo } from 'react';
import { useTheme } from '@/core/theme/useTheme';
import {
    resolveWheelPalette,
    type WheelPalette
} from '@/features/tools/roulette/lib/wheelUtils';

/** Paleta del preview de overlay; se actualiza al cambiar tema o color. */
export function useOverlayPreviewPalette(color = 'auto'): WheelPalette {
    const { theme } = useTheme();
    return useMemo(() => resolveWheelPalette(color), [color, theme]);
}
