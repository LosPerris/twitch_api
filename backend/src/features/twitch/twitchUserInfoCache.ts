import { TwitchUser } from '../../types/twitch';

const userInfoCache = new Map<string, { data: TwitchUser; expiry: number }>();
const MAX_USER_INFO_CACHE = 200;
const USER_INFO_TTL = 30_000;

export function getCachedUserInfo(login: string): TwitchUser | undefined {
    const cached = userInfoCache.get(login.toLowerCase());
    if (cached && cached.expiry > Date.now()) return cached.data;
    return undefined;
}

export function setCachedUserInfo(login: string, user: TwitchUser): void {
    if (userInfoCache.size >= MAX_USER_INFO_CACHE) {
        const first = userInfoCache.keys().next().value;
        if (first) userInfoCache.delete(first);
    }
    userInfoCache.set(login.toLowerCase(), { data: user, expiry: Date.now() + USER_INFO_TTL });
}

export function invalidateUserInfoCache(login?: string, userId?: string): void {
    if (login) {
        userInfoCache.delete(login.toLowerCase());
    }
    if (userId) {
        for (const key of [...userInfoCache.keys()]) {
            const entry = userInfoCache.get(key);
            if (entry?.data.id === userId) {
                userInfoCache.delete(key);
            }
        }
    }
}