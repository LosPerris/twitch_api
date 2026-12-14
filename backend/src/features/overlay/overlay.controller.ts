import { Response } from 'express';
import * as cacheService from '../../core/database/cacheService';
import { CACHE_TTL_MATRIX } from '../../core/config/cacheTtl';
import { MESSAGES } from '../../core/config/messages';
import { isPanelBrowserRequest } from '../../core/config/origins';
import { logger } from '../../core/utils/logger';
import { AuthenticatedRequest } from '../../types/twitch';
import { jsonError } from '../../core/utils/jsonResponse';
import { frontendPagePath } from '../../core/utils/frontendPaths';
import { signOverlayReadToken } from '../auth/auth.service';
import { resolveMaxBitsRouletteOptions } from '../../core/config/userRoles';
import { overlayPagePath, overlayStateKey } from '../../core/overlay/keys';
import {
    OVERLAY_REALTIME_EVENT,
    broadcastOverlayState,
    overlayRealtimeTopic
} from '../../core/overlay/overlayRealtime';
import { sanitizeShoutoutOverlaySettings } from '../commands/shoutoutOverlay.logic';
import { normalizePrizeOptions } from '../alerts/bitsRoulette.logic';

function overlayToolMismatch(res: Response, requestedTool: string): boolean {
    const tokenTool = res.locals?.overlayTool as string | undefined;
    if (!res.locals?.isOverlayReadRequest || !tokenTool) return false;
    if (tokenTool === requestedTool) return false;
    jsonError(res, 403, 'El token de overlay no corresponde a esta herramienta.', {
        code: 'FORBIDDEN'
    });
    return true;
}

export const getOverlayState = async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.userId;
    const tool = req.params.tool as string;

    if (!userId) return jsonError(res, 401, MESSAGES.SYSTEM.USER_NOT_FOUND);
    if (overlayToolMismatch(res, tool)) return;

    try {
        const [cached, topic] = await Promise.all([
            cacheService.get<Record<string, unknown>>(overlayStateKey(userId, tool)),
            overlayRealtimeTopic(userId, tool).catch(() => null)
        ]);
        res.setHeader('Cache-Control', 'no-store');
        return res.json({
            state: cached ?? null,
            ...(topic ? { realtime: { topic, event: OVERLAY_REALTIME_EVENT } } : {})
        });
    } catch (e) {
        logger.error('Error getting overlay state:', e);
        return jsonError(res, 500, 'Error al leer el estado del overlay.');
    }
};

export const putOverlayState = async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.userId;
    const tool = req.params.tool as string;
    const { state } = req.body as { state: Record<string, unknown> };

    if (!userId) return jsonError(res, 401, MESSAGES.SYSTEM.USER_NOT_FOUND);
    if (overlayToolMismatch(res, tool)) return;

    if (res.locals?.isOverlayReadRequest) {
        return jsonError(res, 403, 'Solo el panel puede publicar el estado del overlay.', {
            code: 'FORBIDDEN'
        });
    }

    // API key desde bots (sin Origin) no puede publicar; el panel sí (navegador con Origin válido).
    if (
        res.locals?.isApiKeyRequest &&
        !isPanelBrowserRequest(
            (req.headers?.origin as string) || '',
            (req.headers?.referer as string) || ''
        )
    ) {
        return jsonError(res, 403, 'Solo el panel puede publicar el estado del overlay.', {
            code: 'FORBIDDEN'
        });
    }

    try {
        const key = overlayStateKey(userId, tool);
        let payload: Record<string, unknown> = { ...state, updatedAt: Date.now() };

        // Shoutout: sanitizar settings; lastShoutout solo lo escribe el bot/servicio.
        if (tool === 'shoutout') {
            const prev = await cacheService.get<Record<string, unknown>>(key);
            const settings = sanitizeShoutoutOverlaySettings(state, prev);
            payload = {
                ...settings,
                lastShoutout: prev?.lastShoutout ?? null,
                updatedAt: Date.now()
            };
        }

        await cacheService.set(key, payload, CACHE_TTL_MATRIX.OVERLAY_STATE.default);
        await broadcastOverlayState(userId, tool, payload);
        return res.json({ success: true });
    } catch (e) {
        logger.error('Error saving overlay state:', e);
        return jsonError(res, 500, 'Error al guardar el estado del overlay.');
    }
};

export const createOverlayLink = async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.userId;
    const { tool, prizes: rawPrizes } = req.body as {
        tool:
            | 'roulette'
            | 'trends'
            | 'questions'
            | 'bits-roulette'
            | 'shoutout'
            | 'follow-alert'
            | 'subscribe-alert'
            | 'raid-alert';
        prizes?: string[];
    };

    if (!userId) return jsonError(res, 401, MESSAGES.SYSTEM.USER_NOT_FOUND);

    const apiUser = res.locals.apiUser as
        | { apiKey?: string; login?: string; displayName?: string; profileImageUrl?: string }
        | undefined;

    if (!apiUser?.apiKey) {
        return jsonError(res, 401, MESSAGES.SYSTEM.USER_NOT_FOUND);
    }

    try {
        const maxPrizes =
            tool === 'bits-roulette'
                ? resolveMaxBitsRouletteOptions(apiUser as { role?: string | null })
                : undefined;
        let prizes: string[] | undefined;
        if (tool === 'bits-roulette') {
            if (!Array.isArray(rawPrizes) || rawPrizes.length < 2) {
                return jsonError(
                    res,
                    400,
                    'Incluye al menos 2 premios al generar el enlace del overlay de bits.',
                    { code: 'BITS_PRIZES_REQUIRED' }
                );
            }
            prizes = normalizePrizeOptions(rawPrizes).slice(0, maxPrizes ?? 10);
        }

        const overlayToken = signOverlayReadToken({
            userId,
            tool,
            login: apiUser.login || req.login || '',
            displayName: apiUser.displayName || req.login || '',
            profile_image_url: apiUser.profileImageUrl,
            ...(tool === 'bits-roulette'
                ? {
                      maxPrizes,
                      prizes
                  }
                : {})
        });

        const url = frontendPagePath(
            overlayPagePath(tool),
            `overlayToken=${encodeURIComponent(overlayToken)}`
        );

        return res.json({ url });
    } catch (e) {
        logger.error('Error creating overlay link:', e);
        return jsonError(res, 500, 'Error al generar el enlace del overlay.');
    }
};
