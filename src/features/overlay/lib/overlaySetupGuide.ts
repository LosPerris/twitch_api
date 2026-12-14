import type { OverlayTool } from '@/features/overlay/lib/types';
import type { Translations } from '@/core/i18n/locales/es';
import type { BitsReactionMode } from '@/features/alerts/lib/bitsRouletteUrl';
import type { FollowReactionMode } from '@/features/alerts/lib/followAlertUrl';
import {
    OVERLAY_SCALE_VALUES,
    type OverlayScaleId
} from '@/features/overlay/lib/overlayAppearance';

export type OverlayPlatform = 'obs' | 'streamlabs';

export const OVERLAY_SETUP_VERSION = '1.7';

/** Tamaño base del Browser Source (scale `md` = 1×). */
export const OVERLAY_OBS_BASE_SIZE: Record<OverlayTool, { width: number; height: number }> = {
    trends: { width: 900, height: 580 },
    roulette: { width: 720, height: 720 },
    questions: { width: 800, height: 280 },
    'bits-roulette': { width: 720, height: 720 },
    shoutout: { width: 960, height: 540 },
    'follow-alert': { width: 920, height: 280 },
    'subscribe-alert': { width: 920, height: 280 },
    'raid-alert': { width: 920, height: 280 },
    timers: { width: 920, height: 280 }
};

/** Bits: el lienzo OBS cambia según la reacción del panel. */
export const BITS_OVERLAY_BASE_SIZE: Record<
    BitsReactionMode,
    { width: number; height: number }
> = {
    roulette: { width: 720, height: 720 },
    message: { width: 920, height: 280 },
    image: { width: 900, height: 640 }
};

/** Follow/Sub/Raid: mensaje vs imagen (misma familia que Bits). */
export const FOLLOW_OVERLAY_BASE_SIZE: Record<
    FollowReactionMode,
    { width: number; height: number }
> = {
    message: { width: 920, height: 280 },
    image: { width: 900, height: 640 }
};

export const EVENT_ALERT_OVERLAY_BASE_SIZE = FOLLOW_OVERLAY_BASE_SIZE;

export function resolveOverlayBrowserSize(
    tool: OverlayTool,
    scale: OverlayScaleId = 'md',
    bitsMode: BitsReactionMode = 'roulette',
    followMode: FollowReactionMode = 'message'
): { width: number; height: number } {
    const isEventAlert =
        tool === 'follow-alert' || tool === 'subscribe-alert' || tool === 'raid-alert';
    const base =
        tool === 'bits-roulette'
            ? BITS_OVERLAY_BASE_SIZE[bitsMode] || BITS_OVERLAY_BASE_SIZE.roulette
            : isEventAlert
              ? EVENT_ALERT_OVERLAY_BASE_SIZE[followMode] || EVENT_ALERT_OVERLAY_BASE_SIZE.message
              : OVERLAY_OBS_BASE_SIZE[tool];
    const factor = OVERLAY_SCALE_VALUES[scale];
    return {
        width: Math.round(base.width * factor),
        height: Math.round(base.height * factor)
    };
}

/** Muestra la URL sin token ni credenciales en query. */
export function maskOverlayUrlForDisplay(url: string): string {
    if (!url) return '';
    try {
        const parsed = new URL(url);
        parsed.searchParams.delete('overlayToken');
        parsed.searchParams.delete('apiKey');
        parsed.searchParams.delete('auth');
        const query = parsed.searchParams.toString();
        return query
            ? `${parsed.origin}${parsed.pathname}?${query}`
            : `${parsed.origin}${parsed.pathname}`;
    } catch {
        return url.replace(/([?&])(overlayToken|apiKey|auth)=[^&]*/gi, '$1$2=••••');
    }
}

export interface OverlayGuideStep {
    title: string;
    detail: string;
}

export interface OverlayPlatformGuide {
    title: string;
    /** Medidas Browser Source, p. ej. `720 × 720`. */
    sizeLabel: string;
    steps: OverlayGuideStep[];
    note: string;
}

export function getOverlayPlatformGuide(
    tool: OverlayTool,
    platform: OverlayPlatform,
    gT: Translations['overlay']['guide'],
    scale: OverlayScaleId = 'md',
    bitsMode: BitsReactionMode = 'roulette',
    followMode: FollowReactionMode = 'message'
): OverlayPlatformGuide {
    const { width, height } = resolveOverlayBrowserSize(tool, scale, bitsMode, followMode);
    const size = gT.sizes[tool](width, height);
    const sizeLabel = `${width} × ${height}`;

    if (platform === 'obs') {
        return {
            title: gT.obsTitle,
            sizeLabel,
            steps: [
                { title: gT.obsSteps.sourceTitle, detail: gT.obsSteps.sourceDetail },
                { title: gT.obsSteps.urlTitle, detail: gT.obsSteps.urlDetail },
                { title: gT.obsSteps.sizeTitle, detail: gT.obsSteps.sizeDetail(size) },
                {
                    title: gT.obsSteps.refreshTitle,
                    detail: gT.obsSteps.refreshDetail
                }
            ],
            note: gT.obsNote
        };
    }

    return {
        title: gT.slTitle,
        sizeLabel,
        steps: [
            { title: gT.slSteps.sourceTitle, detail: gT.slSteps.sourceDetail },
            { title: gT.slSteps.urlTitle, detail: gT.slSteps.urlDetail },
            { title: gT.slSteps.sizeTitle, detail: gT.slSteps.sizeDetail(size) },
            {
                title: gT.slSteps.refreshTitle,
                detail: gT.slSteps.refreshDetail
            }
        ],
        note: gT.slNote
    };
}
