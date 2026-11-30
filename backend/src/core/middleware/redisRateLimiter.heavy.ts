import { Request, Response, NextFunction } from 'express';
import { isKvWriteAvailable } from '../database/cacheService';
import { resolveUserHeavyLimit, type UserLimitsSource } from '../config/userRoles';
import { AuthenticatedRequest } from '../../types/twitch';
import { logger } from '../utils/logger';
import { applyRateLimitHeaders, kvIncrWithWindow } from './redisRateLimiter.helpers';

/**
 * Limitador específico para endpoints pesados (clips, chatters, summary).
 * Aplica a API key y a sesión cookie (cuotas separadas por clave).
 * La cuota de API key depende del rol: Default 5 → Partner 40 req/min.
 */
export const heavyRateLimiter = async (req: Request, res: Response, next: NextFunction) => {
    const apiUser = res.locals?.apiUser as
        | ({ userId?: string } & UserLimitsSource)
        | undefined;
    const sessionUserId = (req as { userId?: string }).userId;
    const userId = apiUser?.userId || sessionUserId;
    if (!userId) return next();

    const isApiKey = Boolean(res.locals?.isApiKeyRequest);
    const key = isApiKey ? `rl:heavy:${userId}` : `rl:heavy:sess:${userId}`;
    const limit = resolveUserHeavyLimit(apiUser);

    try {
        const count = await kvIncrWithWindow(key, 60);
        applyRateLimitHeaders(res, limit, count);

        if (count > limit) {
            res.setHeader('Content-Type', 'text/plain');
            return res
                .status(429)
                .send(`Límite de peticiones pesadas excedido (max ${limit}/min para tu rol).`);
        }
        next();
    } catch (error) {
        if (process.env.NODE_ENV !== 'production') {
            logger.debug('KV heavy rate limit omitido en desarrollo', { error });
            return next();
        }

        logger.error('Error in Heavy Rate Limiter:', error);
        res.setHeader('Content-Type', 'text/plain');
        return res.status(503).send('Service Unavailable');
    }
};

/**
 * Tope aparte para ruleta rusa en hardcore (timeouts de Helix).
 * No comparte la cuota "heavy" de clips/chatters: un chat activo no debe
 * gastar el presupuesto de clips, pero un script no puede silenciar a medio chat.
 */
const RUSSIAN_HARDCORE_PER_MINUTE = 8;

export const russianHardcoreRateLimiter = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    if (req.query.hardcore !== 'true') return next();

    const apiUser = res.locals?.apiUser as { userId?: string } | undefined;
    const userId = apiUser?.userId || (req as AuthenticatedRequest).userId;
    if (!userId) return next();

    if (!isKvWriteAvailable()) {
        if (process.env.NODE_ENV !== 'production') return next();
        res.setHeader('Content-Type', 'text/plain');
        return res.status(503).send('Service Unavailable');
    }

    try {
        const count = await kvIncrWithWindow(`rl:russian-hardcore:${userId}`, 60);
        if (count > RUSSIAN_HARDCORE_PER_MINUTE) {
            res.setHeader('Content-Type', 'text/plain');
            return res
                .status(429)
                .send(
                    `Límite de ruleta hardcore excedido (max ${RUSSIAN_HARDCORE_PER_MINUTE}/min). Espera un momento.`
                );
        }
        next();
    } catch (error) {
        if (process.env.NODE_ENV !== 'production') {
            logger.debug('KV russian hardcore rate limit omitido en desarrollo', { error });
            return next();
        }
        logger.error('Error in Russian Hardcore Rate Limiter:', error);
        res.setHeader('Content-Type', 'text/plain');
        return res.status(503).send('Service Unavailable');
    }
};

/**
 * Cuota por usuario (sesión cookie o API key) para Get Clips Download.
 * Helix limita ~100 req/min por app; no se puede dejar el panel sin tope.
 */
export const clipDownloadRateLimiter = async (req: Request, res: Response, next: NextFunction) => {
    const apiUser = res.locals?.apiUser as { userId?: string; role?: string } | undefined;
    const userId = apiUser?.userId || (req as AuthenticatedRequest).userId;
    if (!userId) return next();

    const key = `rl:clipdl:${userId}`;
    const limit = resolveUserHeavyLimit(apiUser);

    try {
        const count = await kvIncrWithWindow(key, 60);
        applyRateLimitHeaders(res, limit, count);

        if (count > limit) {
            return res.status(429).json({
                error: 'Too Many Requests',
                message: `Demasiadas descargas de clips (max ${limit}/min).`
            });
        }
        return next();
    } catch (error) {
        if (process.env.NODE_ENV !== 'production') {
            logger.debug('KV clip-download rate limit omitido en desarrollo', { error });
            return next();
        }

        logger.error('Error in Clip Download Rate Limiter:', error);
        return res.status(503).json({
            error: 'Service Unavailable',
            message: 'Servicio temporalmente no disponible'
        });
    }
};