import { Response, NextFunction } from 'express';
import { AuthenticatedRequest, StoredUser } from '../../types/twitch';
import { MESSAGES } from '../config/messages';
import { logger } from '../utils/logger';
import { jsonError } from '../utils/jsonResponse';
import { getValidTokenForUser, usableAccessToken } from '../../features/auth/auth.service';
import {
    isAuthCookieError,
    isTransientCookieError,
    rejectUnauthorized,
    respondSessionUnavailable
} from './authMiddleware.helpers';
import { rejectIfInactiveUser } from './authMiddleware.role';
import { recordAuthActivity } from './authMiddleware.throttle';

export function resolvePrecheckAuthSource(res: Response): void {
    if (!res.locals.authSource) {
        res.locals.authSource = res.locals.isApiKeyRequest
            ? 'apiKey'
            : res.locals.isCookieSession
              ? 'cookie'
              : 'bearer';
    }
}

export async function continueWithPrecheckedApiUser(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
): Promise<Response | void> {
    const user = res.locals.apiUser as StoredUser;
    resolvePrecheckAuthSource(res);

    const inactive = rejectIfInactiveUser(user, res, req.path);
    if (inactive) return inactive;

    req.userId = user.userId;
    req.login = user.login;
    req.displayName = user.displayName;

    if (res.locals.isOverlayReadRequest) {
        return next();
    }

    try {
        const { accessToken, tokenExpiresAt } = await getValidTokenForUser(user);
        user.accessToken = accessToken;
        if (tokenExpiresAt) user.tokenExpiresAt = tokenExpiresAt;
        req.twitchToken = accessToken;
    } catch (error) {
        const stored = usableAccessToken(user);
        if (isTransientCookieError(error)) {
            // Cookie panel: no tumbar la sesión por Twitch caído.
            if (res.locals.isCookieSession) {
                req.twitchToken = stored;
            } else {
                return respondSessionUnavailable(res, req);
            }
        } else if (isAuthCookieError(error)) {
            // API key / bearer: 401. Cookie panel: mantener sesión (Twitch OAuth ≠ logout).
            if (res.locals.isCookieSession) {
                logger.warn(
                    '[Auth] Twitch OAuth unusable on cookie request; panel session kept:',
                    (error as Error).message
                );
                req.twitchToken = stored;
            } else {
                return await rejectUnauthorized(req, res, () =>
                    jsonError(res, 401, MESSAGES.AUTH.INVALID_TOKEN)
                );
            }
        } else {
            req.twitchToken = stored;
        }
    }

    recordAuthActivity(user.userId, res.locals.authSource as string | undefined);
    return next();
}