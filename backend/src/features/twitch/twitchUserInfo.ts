import { TwitchUser } from '../../types/twitch';
import * as cacheService from '../../core/database/cacheService';
import { TwitchApiError } from '../../core/errors/AppError';
import {
    apiClient,
    checkCircuit,
    recordSuccess,
    handleTwitchError,
    getHeaders
} from './twitchClient';
import { getCachedUserInfo, setCachedUserInfo } from './twitchUserInfoCache';

export { invalidateUserInfoCache } from './twitchUserInfoCache';

export const getUserId = async (
    username: string,
    token: string,
    options?: { skipCache?: boolean }
): Promise<string> => {
    try {
        if (!options?.skipCache) {
            const cachedId = await cacheService.getCachedUserId(username);
            if (cachedId) return cachedId;
        }

        const user = await getUserInfo(username, token);
        await cacheService.setCachedUserId(username, user.id);
        return user.id;
    } catch (error) {
        if (error instanceof TwitchApiError) throw error;
        return handleTwitchError(error, `getUserId(${username})`);
    }
};

export const getUserInfo = async (username: string, token: string): Promise<TwitchUser> => {
    const cached = getCachedUserInfo(username);
    if (cached) return cached;

    await checkCircuit();
    const headers = getHeaders(token);

    try {
        const response = await apiClient.get(
            `https://api.twitch.tv/helix/users?login=${encodeURIComponent(username)}`,
            {
                headers
            }
        );

        if (response.data.data.length === 0) {
            throw new TwitchApiError(`El usuario/canal ${username} no existe.`, 404);
        }

        recordSuccess();
        const user = response.data.data[0];

        setCachedUserInfo(username, user);

        return user;
    } catch (error) {
        if (error instanceof TwitchApiError) throw error;
        return handleTwitchError(error, `getUserInfo(${username})`);
    }
};