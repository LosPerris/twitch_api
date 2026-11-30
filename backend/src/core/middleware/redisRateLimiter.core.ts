import { Request, Response, NextFunction } from 'express';
import { isKvWriteAvailable } from '../database/cacheService';
import { RATE_LIMITS } from '../config/limits';
import { resolveUserRateLimit } from '../config/userRoles';
import { isPublicRoute, isPublicHtmlRoute } from '../utils/routeHelpers';
import { AuthenticatedRequest } from '../../types/twitch';
import { logger } from '../utils/logger';
import {
    applyRateLimitHeaders,
    getSafeIp,
    incrementPerMinuteCounter,
    kvIncrWithWindow
} from './redisRateLimiter.helpers';
import { handleLimitExceeded } from './redisRateLimiter.responses';

/**
 * Anti-escaneo: cuenta 401/intentos sin credenciales válidas por IP.
 * Devuelve true si ya debe bloquearse con 429.
 */
export async function blockIfUnauthorizedScanExceeded(
    req: Request,
    res: Response,
    cleanPath: string
): Promise<boolean> {
    const count = await incrementPerMinuteCounter(`rl:unauth:${getSafeIp(req)}`);
    applyRateLimitHeaders(res, RATE_LIMITS.UNAUTHORIZED, count);

    if (count > RATE_LIMITS.UNAUTHORIZED) {
        logger.warn(`🛑 Unauthorized scan limit exceeded for rl:unauth:${getSafeIp(req)} on ${cleanPath}`);
        await handleLimitExceeded(req, res, cleanPath);
        return true;
    }

    return false;
}

/** Cortafuegos previo a auth; la cuota funcional se cobra después por usuario. */
export const preAuthRateLimiter = async (req: Request, res: Response, next: NextFunction) => {
    const cleanPath = req.originalUrl.split('?')[0];
    const publicHtml = isPublicHtmlRoute(cleanPath, req.method);

    if (isPublicRoute(cleanPath, req.method) && !publicHtml) return next();

    try {
        const limit = publicHtml ? RATE_LIMITS.PUBLIC_HTML : RATE_LIMITS.PRE_AUTH;
        const namespace = publicHtml ? 'rl:pubhtml' : 'rl:preauth';
        const key = `${namespace}:${getSafeIp(req)}`;
        const count = await incrementPerMinuteCounter(key);
        applyRateLimitHeaders(res, limit, count);

        if (count > limit) {
            logger.warn(`🛑 Pre-auth rate limit exceeded for ${key} on ${cleanPath}`);
            return handleLimitExceeded(req, res, cleanPath);
        }
        return next();
    } catch (error) {
        if (process.env.NODE_ENV !== 'production') {
            logger.debug('KV pre-auth rate limit omitido en desarrollo', { error });
            return next();
        }
        logger.error('Error in pre-auth rate limiter:', error);
        return res.status(503).json({
            error: 'Service Unavailable',
            message: 'Servicio temporalmente no disponible'
        });
    }
};

/**
 * Cuota post-auth usando Vercel KV (Redis).
 * Dashboard OAuth (`rl:sess:`), bots/API key e IPs anónimas usan KV para
 * consistencia entre réplicas; L1 solo como fallback si KV no está disponible.
 */
export const globalRateLimiter = async (req: Request, res: Response, next: NextFunction) => {
    const cleanPath = req.originalUrl.split('?')[0];

    // Las rutas públicas ya fueron tratadas por el cortafuegos previo.
    if (isPublicRoute(cleanPath, req.method)) {
        return next();
    }

    try {
        const apiUser = res.locals?.apiUser;
        const userId = (req as AuthenticatedRequest).userId;
        const isApiKeyRequest = res.locals?.isApiKeyRequest;

        let key = '';
        let limit = 0;

        if (apiUser && isApiKeyRequest) {
            key = `rl:api:${apiUser.userId}`;
            limit = resolveUserRateLimit(apiUser);
        } else if (userId) {
            key = `rl:sess:${userId}`;
            limit = apiUser ? Math.max(RATE_LIMITS.DASHBOARD, resolveUserRateLimit(apiUser) * 10) : RATE_LIMITS.DASHBOARD;
        } else {
            const safeIp = getSafeIp(req);
            key = `rl:ip:${safeIp}`;
            limit = RATE_LIMITS.PUBLIC;
        }

        if (!isKvWriteAvailable()) {
            return next();
        }

        const count = await kvIncrWithWindow(key, 60);

        applyRateLimitHeaders(res, limit, count);

        if (count > limit) {
            logger.warn(`🛑 Rate limit exceeded for ${key} on ${cleanPath}`);
            return handleLimitExceeded(req, res, cleanPath);
        }

        next();
    } catch (error) {
        if (process.env.NODE_ENV !== 'production') {
            logger.debug('KV rate limit omitido en desarrollo', { error });
            return next();
        }

        logger.error('Error in KV Rate Limiter:', error);
        return res.status(503).json({ error: 'Service Unavailable', message: 'Servicio temporalmente no disponible' });
    }
};