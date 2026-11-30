import * as cacheService from '../../core/database/cacheService';
import { resolveCache } from '../../core/config/cacheTtl';
import { TwitchApiError } from '../../core/errors/AppError';
import { logger } from '../../core/utils/logger';
import { apiClient, handleTwitchError, getHeaders } from './twitchClient';

export const getFollowersCount = async (broadcasterId: string, token: string): Promise<number> => {
    try {
        const headers = getHeaders(token);
        const response = await apiClient.get('https://api.twitch.tv/helix/channels/followers', {
            headers,
            params: { broadcaster_id: broadcasterId }
        });
        return response.data.total || 0;
    } catch (error) {
        logger.error('Error in getFollowersCount:', error);
        if (error instanceof TwitchApiError) throw error;
        return handleTwitchError(error, `getFollowersCount(${broadcasterId})`);
    }
};

export const isStreamLive = async (
    userId: string,
    token: string,
    role?: string | null
): Promise<boolean> => {
    const cacheKey = `cache:stream:live:${userId}`;
    try {
        const cached = await cacheService.get<boolean>(cacheKey);
        if (cached !== null && cached !== undefined) return cached;

        const headers = getHeaders(token);
        const response = await apiClient.get('https://api.twitch.tv/helix/streams', {
            headers,
            params: { user_id: userId }
        });
        const live = response.data.data.length > 0;
        await cacheService.set(cacheKey, live, resolveCache('STREAM_LIVE', role));
        return live;
    } catch (error) {
        logger.error('Error in isStreamLive:', error);
        if (error instanceof TwitchApiError) throw error;
        return handleTwitchError(error, `isStreamLive(${userId})`);
    }
};

/**
 * Variantes "best-effort" para el perfil del panel: seguidores y estado en vivo
 * son datos SECUNDARIOS. Si Twitch falla (p. ej. el token carece del scope
 * `moderator:read:followers`), devolvemos `undefined` (dato no disponible) en
 * lugar de romper todo el endpoint con 401 o mentir con 0/offline.
 */
export const getFollowersCountSafe = async (
    broadcasterId: string,
    token: string
): Promise<number | undefined> => {
    try {
        return await getFollowersCount(broadcasterId, token);
    } catch (error) {
        logger.warn('getFollowersCountSafe degradado (dato no disponible):', {
            broadcasterId,
            error: error instanceof Error ? error.message : String(error)
        });
        return undefined;
    }
};

export const isStreamLiveSafe = async (
    userId: string,
    token: string,
    role?: string | null
): Promise<boolean | undefined> => {
    try {
        return await isStreamLive(userId, token, role);
    } catch (error) {
        logger.warn('isStreamLiveSafe degradado (dato no disponible):', {
            userId,
            error: error instanceof Error ? error.message : String(error)
        });
        return undefined;
    }
};