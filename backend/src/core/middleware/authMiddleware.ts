import { Response, NextFunction } from 'express';
import { AuthenticatedRequest, StoredUser } from '../../types/twitch';
import { isOAuthCallbackRoute, isApiRoute, isJsonApiRoute } from '../utils/routeHelpers';
import { logger } from '../utils/logger';
import { respondSessionUnavailable, respondAuthServiceUnavailable } from './authMiddleware.helpers';
import { continueWithPrecheckedApiUser } from './authMiddleware.apiKey';
import { attachCachedUserToLocals, invalidateAuthCache, unrevokeAuthSession } from './authMiddleware.cache';
import { rejectIfInactiveUser } from './authMiddleware.role';
import { tryResolveCookieSession } from './authMiddleware.session';
import { recordAuthActivity } from './authMiddleware.throttle';
import {
    extractRequestToken,
    handleMissingToken,
    isTokenForThisTwitchApp,
    validateBearerTokenIdentity
} from './authMiddleware.token';

export { invalidateAuthCache, unrevokeAuthSession, isTokenForThisTwitchApp };

const checkToken = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
        if (res.locals.apiUser) {
            const result = await continueWithPrecheckedApiUser(req, res, next);
            if (result !== undefined) return result;
            return;
        }

        const requestPath = req.originalUrl?.split('?')[0] || req.path;
        if (isOAuthCallbackRoute(requestPath)) {
            return next();
        }

        const cookieResult = await tryResolveCookieSession(req, res);
        if (cookieResult.status === 'ok') {
            const inactive = rejectIfInactiveUser(cookieResult.user, res, req.path);
            if (inactive) return inactive;
            recordAuthActivity(cookieResult.user.userId, res.locals.authSource as string | undefined);
            return next();
        }
        if (cookieResult.status === 'transient') {
            return respondSessionUnavailable(res, req);
        }

        const token = extractRequestToken(req);

        if (!token) {
            const missing = await handleMissingToken(req, res);
            if (missing === 'continue') {
                return next();
            }
            return;
        }

        const validation = await validateBearerTokenIdentity(req, res, token);
        if (validation !== 'ok') {
            return;
        }

        if (req.userId && !res.locals.apiUser) {
            await attachCachedUserToLocals(req.userId, res);
        }

        const apiUser = res.locals.apiUser as StoredUser | undefined;
        const inactive = rejectIfInactiveUser(apiUser, res, req.path);
        if (inactive) return inactive;

        // Siempre propagar la timezone del usuario autenticado al request,
        // para que trackRequest la pase a recordUserRequest y evite el fallback a UTC en cold starts.
        if (apiUser?.timezone && !req.userTimezone) {
            req.userTimezone = apiUser.timezone;
        }

        if (req.userId) {
            recordAuthActivity(req.userId, res.locals.authSource as string | undefined);
        }

        req.twitchToken = token;
        if (!res.locals.authSource) {
            res.locals.authSource = 'bearer';
        }
        next();
    } catch (e) {
        logger.error('Error Middleware Auth:', e);
        if (isJsonApiRoute(req.path)) {
            return respondAuthServiceUnavailable(res, req.path);
        }
        if (isApiRoute(req.path)) {
            res.setHeader('Content-Type', 'text/plain');
            return res
                .status(503)
                .send('Servicio de autenticación no disponible. Intenta de nuevo.');
        }
        return respondAuthServiceUnavailable(res, req.path);
    }
};

export default checkToken;