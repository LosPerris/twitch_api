import { StoredUser } from '../../types/twitch';
import { CACHE_TTL_MATRIX } from '../config/cacheTtl';
import { apiKeyLookupHash } from '../security/apiKeySecurity';
import { get, set } from './cacheKvOps';

/** Metadatos cacheables sin tokens OAuth (resolver con getUser en apiKeyValidator). */
export type CachedApiUserMeta = Pick<
    StoredUser,
    'userId' | 'login' | 'displayName' | 'isActive' | 'profileImageUrl' | 'customRateLimit' | 'customCacheTtl' | 'role'
>;

export const getCachedUserId = async (username: string): Promise<string | null> => {
    const key = `cache:userId:${username.toLowerCase()}`;
    return get<string>(key);
};

export const setCachedUserId = async (username: string, id: string): Promise<void> => {
    await set(`cache:userId:${username.toLowerCase()}`, id, CACHE_TTL_MATRIX.TWITCH_USER_ID.default);
};

export const getCachedApiUserMeta = async (apiKey: string): Promise<CachedApiUserMeta | null> => {
    const key = `cache:apiuser:${apiKeyLookupHash(apiKey)}`;
    return get<CachedApiUserMeta>(key);
};

export const setCachedApiUser = async (apiKey: string, user: StoredUser): Promise<void> => {
    const meta: CachedApiUserMeta = {
        userId: user.userId,
        login: user.login,
        displayName: user.displayName,
        isActive: user.isActive,
        profileImageUrl: user.profileImageUrl,
        customRateLimit: user.customRateLimit,
        customCacheTtl: user.customCacheTtl,
        role: user.role
    };
    await set(
        `cache:apiuser:${apiKeyLookupHash(apiKey)}`,
        meta,
        CACHE_TTL_MATRIX.API_USER.default
    );
};