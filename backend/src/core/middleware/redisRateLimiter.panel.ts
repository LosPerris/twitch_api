import { Request, Response, NextFunction } from 'express';
import { RATE_LIMITS } from '../config/limits';
import { logger } from '../utils/logger';
import { rateLimitPagePath } from '../utils/frontendPaths';
import { getSafeIp, kvIncrWithWindow } from './redisRateLimiter.helpers';

/**
 * Limitador para revelar API Key en el panel (auditoría / abuso).
 */
export const revealKeyRateLimiter = async (req: Request, res: Response, next: NextFunction) => {
    const apiUser = res.locals?.apiUser as { userId?: string } | undefined;
    const userId = apiUser?.userId;
    if (!userId) return next();

    const key = `rl:reveal-key:${userId}`;
    const limit = RATE_LIMITS.REVEAL_API_KEY;

    try {
        const count = await kvIncrWithWindow(key, 60);

        if (count > limit) {
            return res.status(429).json({
                error: 'Too Many Requests',
                message: 'Demasiados intentos de revelar la API Key. Espera un momento.'
            });
        }
        return next();
    } catch (error) {
        if (process.env.NODE_ENV !== 'production') {
            logger.debug('KV reveal-key rate limit omitido en desarrollo', { error });
            return next();
        }

        logger.error('Error in Reveal Key Rate Limiter:', error);
        return res.status(503).json({
            error: 'Service Unavailable',
            message: 'Servicio temporalmente no disponible'
        });
    }
};

/** Guardar / test-spin de Ruleta por bits (panel). */
export const bitsRouletteConfigRateLimiter = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const apiUser = res.locals?.apiUser as { userId?: string } | undefined;
    const userId = apiUser?.userId;
    if (!userId) return next();

    const key = `rl:bits-roulette:cfg:${userId}`;
    const limit = RATE_LIMITS.BITS_ROULETTE_CFG;

    try {
        const count = await kvIncrWithWindow(key, 60);
        if (count > limit) {
            return res.status(429).json({
                error: 'Too Many Requests',
                message: 'Demasiados cambios en la alerta de bits. Espera un momento.'
            });
        }
        return next();
    } catch (error) {
        if (process.env.NODE_ENV !== 'production') {
            logger.debug('KV bits-roulette cfg rate limit omitido en desarrollo', { error });
            return next();
        }
        logger.error('Error in Bits Roulette Config Rate Limiter:', error);
        return res.status(503).json({
            error: 'Service Unavailable',
            message: 'Servicio temporalmente no disponible'
        });
    }
};

/** Webhook EventSub por IP (anti-abuso; Twitch reintenta con backoff). */
export const eventSubIpRateLimiter = async (req: Request, res: Response, next: NextFunction) => {
    const safeIp = (req.ip || 'anon').replace(/[^a-zA-Z0-9.:]/g, '').slice(0, 45);
    const key = `rl:eventsub:ip:${safeIp}`;
    const limit = RATE_LIMITS.EVENTSUB_IP;

    try {
        const count = await kvIncrWithWindow(key, 60);
        if (count > limit) {
            return res.status(429).send('Too Many Requests');
        }
        return next();
    } catch (error) {
        if (process.env.NODE_ENV !== 'production') return next();
        logger.error('Error in EventSub IP Rate Limiter:', error);
        return res.status(503).send('Service Unavailable');
    }
};

export const authRateLimiter = async (req: Request, res: Response, next: NextFunction) => {
    const safeIp = (req.ip || 'anon').replace(/[^a-zA-Z0-9.:]/g, '').slice(0, 45);
    const key = `rl:auth:${safeIp}`;
    const limit = RATE_LIMITS.LOGIN;
    const windowSeconds = 5 * 60; // ventana de 5 minutos

    try {
        const count = await kvIncrWithWindow(key, windowSeconds);

        if (count > limit) {
            if (
                typeof req.headers.accept === 'string' &&
                req.headers.accept.includes('text/html')
            ) {
                return res.redirect(302, rateLimitPagePath(windowSeconds * 1000));
            }
            return res.status(429).json({
                error: 'Too Many Requests',
                message: 'Demasiados intentos de inicio de sesión. Intenta de nuevo en 5 minutos.'
            });
        }
        next();
    } catch (error) {
        if (process.env.NODE_ENV !== 'production') {
            logger.debug('KV auth rate limit omitido en desarrollo', { error });
            return next();
        }

        logger.error('Error in Auth Rate Limiter:', error);
        return res.status(503).json({
            error: 'Service Unavailable',
            message: 'Servicio de autenticación no disponible por alta carga global.'
        });
    }
};

/** Feedback Discord — evita spam del webhook (5 / 15 min por usuario+IP). */
export const feedbackRateLimiter = async (req: Request, res: Response, next: NextFunction) => {
    const apiUser = res.locals?.apiUser as { userId?: string } | undefined;
    const userId = apiUser?.userId || 'anon';
    const safeIp = getSafeIp(req);
    const key = `rl:feedback:${userId}:${safeIp}`;
    const windowSeconds = 15 * 60;
    const limit = RATE_LIMITS.FEEDBACK;

    try {
        const count = await kvIncrWithWindow(key, windowSeconds);
        if (count > limit) {
            return res.status(429).json({
                error: 'Too Many Requests',
                message: 'Demasiados feedbacks. Espera unos minutos e inténtalo de nuevo.'
            });
        }
        return next();
    } catch (error) {
        if (process.env.NODE_ENV !== 'production') {
            logger.debug('KV feedback rate limit omitido en desarrollo', { error });
            return next();
        }
        logger.error('Error in Feedback Rate Limiter:', error);
        return res.status(503).json({
            error: 'Service Unavailable',
            message: 'Servicio temporalmente no disponible'
        });
    }
};

/** Borrar cuenta — cuota estricta (3 / 15 min por usuario). */
export const destructiveAccountRateLimiter = async (req: Request, res: Response, next: NextFunction) => {
    const apiUser = res.locals?.apiUser as { userId?: string } | undefined;
    const userId = apiUser?.userId;
    if (!userId) return next();

    const key = `rl:destructive-account:${userId}`;
    const windowSeconds = 15 * 60;
    const limit = RATE_LIMITS.DESTRUCTIVE_ACCOUNT;

    try {
        const count = await kvIncrWithWindow(key, windowSeconds);
        if (count > limit) {
            return res.status(429).json({
                error: 'Too Many Requests',
                message: 'Demasiados intentos de eliminar la cuenta. Espera unos minutos.'
            });
        }
        return next();
    } catch (error) {
        if (process.env.NODE_ENV !== 'production') {
            logger.debug('KV destructive-account rate limit omitido en desarrollo', { error });
            return next();
        }
        logger.error('Error in Destructive Account Rate Limiter:', error);
        return res.status(503).json({
            error: 'Service Unavailable',
            message: 'Servicio temporalmente no disponible'
        });
    }
};