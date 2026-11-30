import { kv } from './redisClient';
import { ownerScopedCacheKey } from '../config/cacheTtl';
import { apiKeyLookupHash } from '../security/apiKeySecurity';
import { l1Del } from './cacheL1';
import { disableKvWrites, isKvWriteAvailable } from './cacheKvAvailability';
import { del, KV_KEY_PREFIX } from './cacheKvOps';
import { getSensitive, setSensitive } from './cacheSensitiveOps';

export const statsRevisionKey = (userId: string): string => `cache:stats:rev:${userId}`;

export const bumpStatsRevision = async (userId: string): Promise<void> => {
    l1Del(statsRevisionKey(userId));
    if (!isKvWriteAvailable()) return;
    await kv.incr(`${KV_KEY_PREFIX}${statsRevisionKey(userId)}`);
};

export const getStatsRevision = async (userId: string): Promise<number> => {
    if (!isKvWriteAvailable()) return -1;
    try {
        const value = await kv.get<number>(`${KV_KEY_PREFIX}${statsRevisionKey(userId)}`);
        return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : -1;
    } catch {
        if (process.env.NODE_ENV !== 'production') {
            disableKvWrites('KV stats revision get falló');
        }
        return -1;
    }
};

export const invalidateDashboardCache = async (
    userId: string,
    login?: string
): Promise<void> => {
    const keys = [
        `cache:dashboard:profile:${userId}`,
        `cache:dashboard:analytics:${userId}`,
        `cache:analytics:${userId}`,
        `cache:activity:${userId}`
    ];

    if (login) {
        keys.push(
            ownerScopedCacheKey(userId, `cache:cmd:getUserInfo:login:${login.toLowerCase()}`)
        );
    }

    await Promise.all(keys.map((key) => del(key))).catch(() => {});
};

export const invalidateDashboardAnalytics = async (userId: string): Promise<void> => {
    await Promise.all([
        del(`cache:dashboard:analytics:${userId}`),
        del(`cache:analytics:${userId}`)
    ]).catch(() => {});
};

/** Match session/overlay revoke horizon so deleted/rotated keys stay dead. */
const API_KEY_REVOCATION_TTL_SECONDS = 30 * 24 * 60 * 60;

export const revokeApiKeyGlobally = async (apiKey: string): Promise<void> => {
    if (!apiKey.trim()) return;
    await setSensitive(
        `cache:apikey:revoked:${apiKeyLookupHash(apiKey)}`,
        1,
        API_KEY_REVOCATION_TTL_SECONDS
    );
};

export const isApiKeyRevoked = async (apiKey: string): Promise<boolean> => {
    if (!apiKey.trim()) return false;
    // Dev/test sin KV: no hay store de revocación; no bloquear ni esperar timeouts de Upstash.
    if (!isKvWriteAvailable() && process.env.NODE_ENV !== 'production') {
        return false;
    }
    const result = await getSensitive<number>(
        `cache:apikey:revoked:${apiKeyLookupHash(apiKey)}`
    );
    if (result.status === 'unavailable') {
        throw new Error('API_KEY_REVOCATION_STORE_UNAVAILABLE');
    }
    return result.value !== null;
};

export const clearApiKeyRevocation = async (apiKey: string): Promise<void> => {
    if (!apiKey.trim()) return;
    if (!isKvWriteAvailable()) return;
    try {
        await kv.del(`${KV_KEY_PREFIX}cache:apikey:revoked:${apiKeyLookupHash(apiKey)}`);
    } catch { /* ignore */ }
};

export const invalidateApiKeyCache = async (apiKey: string): Promise<void> => {
    return invalidateApiKeyCacheByHash(apiKeyLookupHash(apiKey));
};

export const invalidateApiKeyCacheByHash = async (hash: string): Promise<void> => {
    l1Del(`cache:apiuser:${hash}`);
    if (!isKvWriteAvailable()) return;
    try {
        await kv.del(`${KV_KEY_PREFIX}cache:apiuser:${hash}`);
    } catch (error) {
        if (process.env.NODE_ENV !== 'production') {
            disableKvWrites('KV no permite escritura');
            return;
        }
        console.error('[Cache] Error KV del apiuser:', { hash, error });
    }
};