import type { OverlayPlatform } from '@/features/overlay/lib/overlaySetupGuide';
import type { OverlayTool } from '@/features/overlay/lib/types';

export const PLATFORMS: { id: OverlayPlatform; label: string }[] = [
    { id: 'obs', label: 'OBS' },
    { id: 'streamlabs', label: 'Streamlabs' }
];

export const OBS_ROULETTE_COLOR_PREF = 'roulette_obs_wheel_color';
export const OBS_OVERLAY_SCALE_PREF = 'overlay_obs_scale';

export function overlayColorPrefKey(tool: OverlayTool): string {
    return tool === 'roulette' || tool === 'bits-roulette'
        ? OBS_ROULETTE_COLOR_PREF
        : `overlay_obs_color_${tool}`;
}

export function overlayScalePrefKey(tool: OverlayTool): string {
    return `${OBS_OVERLAY_SCALE_PREF}_${tool}`;
}