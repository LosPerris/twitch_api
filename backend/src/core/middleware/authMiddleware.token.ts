import crypto from 'crypto';
import { Response } from 'express';
import { AuthenticatedRequest } from '../../types/twitch';
import * as apiService from '../../features/twitch/twitch.service';
import * as cacheService from '../database/cacheService';
import { CONFIG } from '../config/env';
import { MESSAGES } from '../config/messages';
import { logger } from '../utils/logger';
import { isPublicRoute, isApiRoute, isJsonApiRoute } from '../utils/routeHelpers';
import { safeString } from '../utils/validationHelpers';
import { NegativeCache } from '../utils/boundedCache';
import { jsonError } from '../utils/jsonResponse';
import { rejectUnauthorized, respondAuthServiceUnavailable } from './authMiddleware.helpers';

export const TOKEN_VALIDATION_TTL = 10 * 60 * 1000;

const invalidTokensCache = new NegativeCache<string>(30 * 1000);

/** Fingerprint del bearer — nunca guardar el token en claro en Redis. v2: solo tras bind de client_id. */
export function tokenValidationCacheKey(token: string): string {
    const hash = crypto.createHash('sha256').update(token, 'utf8').digest('hex');
    return `cache:tokenValidation:v2:${hash}`;
}

/** Tokens Helix/OAuth deben pertenecer a esta app Twitch (no a otra client_id). */
export function isTokenForThisTwitchApp(clientId: unknown): boolean {
    return typeof clientId === 'string' && clientId.length > 0 && clientId === CONFIG.TWITCH_CLIENT_ID;
}

export function extractRequestToken(req: AuthenticatedRequest): string {
    const queryToken = safeString(req.query.token) || safeString(req.body?.token);
    let token = '';

    if (req.headers.authorization?.startsWith('Bearer ')) {
        token = req.headers.authorization.split(' ')[1];
    }

    if (queryToken && !token) {
        const ip = req.headers['x-forwarded-for'] ?? req.socket?.remoteAddress ?? 'unknown';
        if (process.env.NODE_ENV === 'production') {
            logger.warn('[Security] Token en query/body rechazado en producción', {
                ip,
                path: req.path
            });
        } else {
            logger.warn('[Security] Token recibido en query/body (deprecado) — usar Authorization: Bearer', {
                ip,
                path: req.path
            });
            token = queryToken;
        }
    }

    return token;
}

export type MissingTokenResult = 'continue' | 'blocked';

export async function handleMissingToken(
    req: AuthenticatedRequest,
    res: Response
): Promise<MissingTokenResult> {
    if (isPublicRoute(req.path, req.method)) {
        return 'continue';
    }

    if (isJsonApiRoute(req.path)) {
        await rejectUnauthorized(req, res, () => jsonError(res, 401, MESSAGES.AUTH.MISSING_TOKEN_URL));
        return 'blocked';
    }

    if (isApiRoute(req.path)) {
        await rejectUnauthorized(req, res, () => {
            res.setHeader('Content-Type', 'text/plain');
            return res.status(401).send(MESSAGES.AUTH.MISSING_TOKEN_URL);
        });
        return 'blocked';
    }
    await rejectUnauthorized(req, res, () => jsonError(res, 401, MESSAGES.AUTH.MISSING_TOKEN_URL));
    return 'blocked';
}

export type TokenValidationOutcome = 'ok' | 'invalid' | 'transient';

export async function validateBearerTokenIdentity(
    req: AuthenticatedRequest,
    res: Response,
    token: string
): Promise<TokenValidationOutcome> {
    if (invalidTokensCache.has(token)) {
        await rejectUnauthorized(req, res, () => jsonError(res, 401, MESSAGES.AUTH.INVALID_TOKEN));
        return 'invalid';
    }

    if (!req.userId || !req.login) {
        const cacheKey = tokenValidationCacheKey(token);
        const cachedValidation = await cacheService.get<{ user_id: string; login: string }>(cacheKey);

        if (cachedValidation) {
            const revoked = await cacheService.get<boolean>(
                `auth:revoke:user:${cachedValidation.user_id}`
            );
            if (revoked) {
                await cacheService.del(cacheKey);
            } else {
                req.userId = cachedValidation.user_id;
                req.login = cachedValidation.login;
            }
        }

        if (!req.userId || !req.login) {
            try {
                const validation = await apiService.validateToken(token);
                if (validation && isTokenForThisTwitchApp(validation.client_id)) {
                    if (validation.user_id) req.userId = validation.user_id;
                    if (validation.login) req.login = validation.login;
                    invalidTokensCache.delete(token);

                    await cacheService.set(
                        cacheKey,
                        { user_id: validation.user_id, login: validation.login },
                        TOKEN_VALIDATION_TTL / 1000
                    );
                } else {
                    invalidTokensCache.set(token);
                    await rejectUnauthorized(req, res, () =>
                        jsonError(res, 401, MESSAGES.AUTH.INVALID_TOKEN)
                    );
                    return 'invalid';
                }
            } catch (e) {
                logger.warn(
                    'Error Middleware Auth: fallo transitorio validando token contra Twitch',
                    (e as Error).message
                );
                if (isJsonApiRoute(req.path)) {
                    respondAuthServiceUnavailable(res, req.path);
                } else if (isApiRoute(req.path)) {
                    res.setHeader('Content-Type', 'text/plain');
                    res.status(503).send('Servicio de autenticación no disponible. Intenta de nuevo.');
                } else {
                    respondAuthServiceUnavailable(res, req.path);
                }
                return 'transient';
            }
        }
    }

    return 'ok';
}