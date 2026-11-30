import { supabase } from './supabaseClient';
import { StoredUser } from '../../types/twitch';
import * as cacheService from './cacheService';
import { CACHE_TTL_MATRIX } from '../config/cacheTtl';
import { logger } from '../utils/logger';
import {
    apiKeyLookupHash,
    apiKeyLookupHashes,
    normalizeApiKey
} from '../security/apiKeySecurity';
import { fromRow } from './userRowMapper';
import {
    invalidateUserMemoryCache,
    pendingGetUser,
    rememberUserCaches,
    userMemoryCache
} from './userMemoryCache';
import {
    decryptAndMigrateIfNeeded,
    ensurePlaintextUser,
    secureUserForL2
} from './userService.secrets';

export const getUser = async (
    userId: string,
    options?: { bypassCache?: boolean }
): Promise<StoredUser | null> => {
    if (!options?.bypassCache) {
        const memoryHit = userMemoryCache.get(userId);
        if (memoryHit && memoryHit.expiry > Date.now()) {
            const plain = await ensurePlaintextUser(memoryHit.user, `memoria ${userId}`);
            if (!plain) return null;
            if (plain !== memoryHit.user) rememberUserCaches(plain);
            return plain;
        }
        if (memoryHit) userMemoryCache.delete(userId);

        const inFlight = pendingGetUser.get(userId);
        if (inFlight) return inFlight;
    } else {
        invalidateUserMemoryCache(userId);
        await cacheService.del(`cache:user:id:${userId}`).catch(() => {});
    }

    const fetchPromise = (async (): Promise<StoredUser | null> => {
        if (!options?.bypassCache) {
            const cacheKey = `cache:user:id:${userId}`;
            const cached = await cacheService.get<StoredUser>(cacheKey);
            if (cached) {
                const plain = await ensurePlaintextUser(cached, `caché ${userId}`);
                if (!plain) return null;
                rememberUserCaches(plain);
                await cacheService
                    .set(cacheKey, secureUserForL2(plain), CACHE_TTL_MATRIX.API_USER.default)
                    .catch((e) => logger.error('Error reescribiendo caché de usuario:', e));
                return plain;
            }
        }

        const { data, error } = await supabase.from('users').select('*').eq('user_id', userId).single();

        if (error || !data) return null;

        const user = fromRow(data as Record<string, unknown>);
        const result = await decryptAndMigrateIfNeeded(user, `usuario ${userId}`);
        if (!result) return null;

        rememberUserCaches(result);

        await cacheService.set(
            `cache:user:id:${userId}`,
            secureUserForL2(result),
            CACHE_TTL_MATRIX.API_USER.default
        );
        return result;
    })();

    if (!options?.bypassCache) {
        pendingGetUser.set(userId, fetchPromise);
    }
    try {
        return await fetchPromise;
    } finally {
        if (!options?.bypassCache) {
            pendingGetUser.delete(userId);
        }
    }
};

export const getUserByLogin = async (login: string): Promise<StoredUser | null> => {
    const normalizedLogin = login.toLowerCase();
    const cacheKey = `cache:user:login:${normalizedLogin}`;

    const cached = await cacheService.get<StoredUser>(cacheKey);
    if (cached) {
        const plain = await ensurePlaintextUser(cached, `caché login ${login}`);
        if (!plain) return null;
        rememberUserCaches(plain);
        await cacheService
            .set(cacheKey, secureUserForL2(plain), CACHE_TTL_MATRIX.USER_BY_LOGIN.default)
            .catch((e) => logger.error('Error reescribiendo caché login:', e));
        return plain;
    }

    const { data } = await supabase.from('users').select('*').eq('login', normalizedLogin).single();
    if (!data) return null;

    const user = fromRow(data as Record<string, unknown>);
    const result = await decryptAndMigrateIfNeeded(user, `login ${login}`);
    if (!result) return null;

    rememberUserCaches(result);

    await cacheService.set(
        cacheKey,
        secureUserForL2(result),
        CACHE_TTL_MATRIX.USER_BY_LOGIN.default
    );
    return result;
};

const ACCOUNT_ID_RE =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/** Lookup por UUID interno (`users.id`). Prep para grants/managers. */
export const getUserByAccountId = async (accountId: string): Promise<StoredUser | null> => {
    const id = accountId.trim();
    if (!ACCOUNT_ID_RE.test(id)) return null;

    const cacheKey = `cache:user:account:${id.toLowerCase()}`;
    const cached = await cacheService.get<StoredUser>(cacheKey);
    if (cached) {
        const plain = await ensurePlaintextUser(cached, `caché account ${id}`);
        if (!plain) return null;
        rememberUserCaches(plain);
        await cacheService
            .set(cacheKey, secureUserForL2(plain), CACHE_TTL_MATRIX.API_USER.default)
            .catch((e) => logger.error('Error reescribiendo caché accountId:', e));
        return plain;
    }

    const { data, error } = await supabase.from('users').select('*').eq('id', id).maybeSingle();
    if (error || !data) return null;

    const user = fromRow(data as Record<string, unknown>);
    const result = await decryptAndMigrateIfNeeded(user, `accountId ${id}`);
    if (!result) return null;

    rememberUserCaches(result);
    await cacheService.set(cacheKey, secureUserForL2(result), CACHE_TTL_MATRIX.API_USER.default);
    return result;
};

export const getUserByApiKey = async (apiKey: string): Promise<StoredUser | null> => {
    const normalizedKey = normalizeApiKey(apiKey);
    const hashes = apiKeyLookupHashes(normalizedKey);

    const { data, error } = await supabase
        .from('users')
        .select('*')
        .in('api_key_hash', hashes)
        .limit(1)
        .maybeSingle();

    if (error || !data) return null;

    const user = fromRow(data as Record<string, unknown>);

    if (user.isActive === false) {
        logger.warn(`🛑 Blocked user attempted access: ${user.login}`);
        return null;
    }

    const result = await decryptAndMigrateIfNeeded(user, `api_key hash ${apiKeyLookupHash(apiKey)}`);
    if (!result) return null;

    rememberUserCaches(result);

    return result;
};