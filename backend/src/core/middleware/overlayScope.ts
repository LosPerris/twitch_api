import { Request, Response, NextFunction } from 'express';
import { jsonError } from '../utils/jsonResponse';
import { OVERLAY_TOOLS, type OverlayReadPayload } from '../overlay/keys';
import type { StoredUser } from '../../types/twitch';

/** Sesión mínima para overlay — sin API key ni tokens OAuth. */
export function toOverlayApiUser(payload: OverlayReadPayload): StoredUser {
    return {
        userId: payload.userId,
        login: payload.login,
        displayName: payload.displayName,
        profileImageUrl: payload.profile_image_url,
        accessToken: '',
        refreshToken: '',
        expiresIn: 0,
        obtainedAt: 0,
        isActive: true
    };
}

function normalizePath(req: Request): string {
    const raw = req.originalUrl?.split('?')[0] || req.path;
    return raw.replace(/\/+/g, '/').replace(/\/$/, '') || '/';
}

/** Overlay autenticado: GET estado OBS, exchange, o anuncios de overlay (bits / follow). */
function isOverlayAllowedRoute(req: Request, res: Response): boolean {
    const path = normalizePath(req);
    if (
        req.method === 'POST' &&
        (path === '/api/alerts/bits-roulette/announce' || path === '/alerts/bits-roulette/announce')
    ) {
        return res.locals.overlayTool === 'bits-roulette';
    }
    if (
        req.method === 'POST' &&
        (path === '/api/alerts/event/follow/announce' || path === '/alerts/event/follow/announce')
    ) {
        return res.locals.overlayTool === 'follow-alert';
    }
    if (
        req.method === 'POST' &&
        (path === '/api/alerts/event/subscribe/announce' ||
            path === '/alerts/event/subscribe/announce')
    ) {
        return res.locals.overlayTool === 'subscribe-alert';
    }
    if (
        req.method === 'POST' &&
        (path === '/api/alerts/event/raid/announce' || path === '/alerts/event/raid/announce')
    ) {
        return res.locals.overlayTool === 'raid-alert';
    }
    if (req.method !== 'GET') return false;
    if (path === '/api/auth/overlay-exchange' || path === '/auth/overlay-exchange') {
        return true;
    }

    const tools = OVERLAY_TOOLS.join('|');
    return new RegExp(`^/(?:api/)?dashboard/overlay-state/(${tools})$`).test(path);
}

/**
 * Restringe tokens overlay (X-Overlay-Token) a rutas de solo lectura del mirror OBS.
 * Debe ejecutarse después de apiKeyValidator y checkToken.
 */
export const overlayScopeGuard = (req: Request, res: Response, next: NextFunction): void => {
    if (!res.locals.isOverlayReadRequest) {
        return next();
    }

    if (isOverlayAllowedRoute(req, res)) {
        return next();
    }

    if (normalizePath(req).includes('/system/')) {
        return void jsonError(res, 403, 'Los tokens de overlay no pueden acceder al sistema.', {
            code: 'OVERLAY_READ_ONLY'
        });
    }

    return void jsonError(res, 403, 'Los tokens de overlay solo pueden leer el estado del overlay.', {
        code: 'OVERLAY_READ_ONLY'
    });
};
