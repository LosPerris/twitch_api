import { Response } from 'express';
import { AuthenticatedRequest } from '../../types/twitch';
import * as dbService from '../database/dbService';
import { logger } from '../utils/logger';
import { readSessionClaims, clearSessionCookie } from '../session/sessionCookie';
import { validateSessionState } from '../session/sessionState';
import { getValidTokenForUser, usableAccessToken } from '../../features/auth/auth.service';
import {
    type CookieResolveResult,
    isAuthCookieError,
    isTransientCookieError
} from './authMiddleware.helpers';

export async function tryResolveCookieSession(
    req: AuthenticatedRequest,
    res: Response
): Promise<CookieResolveResult> {
    const claims = readSessionClaims(req);
    if (!claims) return { status: 'missing' };
    const cookieUserId = claims.userId;

    const sessionState = await validateSessionState(claims);
    if (sessionState === 'unavailable') {
        return { status: 'transient' };
    }
    if (sessionState === 'revoked') {
        clearSessionCookie(res);
        return { status: 'missing' };
    }

    try {
        const user = await dbService.getUser(cookieUserId);
        if (!user || user.isActive === false) {
            clearSessionCookie(res);
            return { status: 'missing' };
        }

        // Panel cookie ≠ Twitch OAuth. Si el access token (~4h) no se puede renovar,
        // el usuario sigue autenticado en el panel; Helix fallará en endpoints concretos.
        // Nunca adjuntar un access token ya vencido a la request.
        let accessToken: string | undefined = usableAccessToken(user);
        try {
            const refreshed = await getValidTokenForUser(user);
            accessToken = refreshed.accessToken;
            user.accessToken = accessToken;
            if (refreshed.tokenExpiresAt) {
                user.tokenExpiresAt = refreshed.tokenExpiresAt;
            }
        } catch (tokenError) {
            accessToken = usableAccessToken(user);
            if (isTransientCookieError(tokenError)) {
                logger.warn(
                    '[Auth] Twitch token refresh transient for cookie session; keeping panel session:',
                    (tokenError as Error).message
                );
            } else if (isAuthCookieError(tokenError)) {
                logger.warn(
                    '[Auth] Twitch OAuth expired/unrefreshable for cookie session; keeping panel session:',
                    (tokenError as Error).message
                );
            } else {
                logger.warn(
                    '[Auth] Twitch token refresh unexpected error; keeping panel session:',
                    (tokenError as Error).message
                );
            }
        }

        res.locals.apiUser = user;
        res.locals.isCookieSession = true;
        res.locals.authSource = 'cookie';
        req.userId = user.userId;
        req.login = user.login;
        req.displayName = user.displayName;
        req.userTimezone = user.timezone ?? 'UTC';
        req.twitchToken = accessToken;
        return { status: 'ok', user };
    } catch (error) {
        logger.warn('[Auth] Cookie session error:', (error as Error).message);
        // Solo errores de DB/red al cargar el usuario — nunca borrar cookie por Twitch OAuth.
        return { status: 'transient' };
    }
}