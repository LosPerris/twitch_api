import { kv } from './redisClient';
import { l1Del, l1Get, l1Set } from './cacheL1';
import { disableKvWrites, isKvWriteAvailable } from './cacheKvAvailability';

export const KV_KEY_PREFIX = 'twitch_api:';

export const get = async <T = unknown>(key: string): Promise<T | null> => {
    const cached = l1Get<T>(key);
    if (cached !== undefined) return cached;
    if (!isKvWriteAvailable()) return null;

    try {
        const value = await kv.get<T>(`${KV_KEY_PREFIX}${key}`);
        if (value !== null && value !== undefined) {
            l1Set(key, value, 30);
        }
        return value;
    } catch (error) {
        if (process.env.NODE_ENV !== 'production') {
            disableKvWrites('KV get falló');
            return null;
        }
        console.error('[Cache] Error KV get:', { key, error });
        return null; // Fail-soft: devolver null para que el sistema consulte la DB original
    }
};

export const set = async <T = unknown>(
    key: string,
    value: T,
    ttlSeconds: number = 60
): Promise<void> => {
    l1Set(key, value, ttlSeconds);
    if (!isKvWriteAvailable()) return;
    try {
        await kv.set(`${KV_KEY_PREFIX}${key}`, value, { ex: ttlSeconds });
    } catch (error) {
        if (process.env.NODE_ENV !== 'production') {
            disableKvWrites('KV no permite escritura');
            return;
        }
        console.error('[Cache] Error KV set:', { key, error });
    }
};

/** Escritura sin caducidad. En producción falla si Redis no confirma. */
export const setPersistent = async <T = unknown>(key: string, value: T): Promise<void> => {
    if (!isKvWriteAvailable()) {
        if (process.env.NODE_ENV === 'production') throw new Error('KV_UNAVAILABLE');
        l1Set(key, value, 120);
        return;
    }
    try {
        await kv.set(`${KV_KEY_PREFIX}${key}`, value);
        l1Set(key, value, 120);
    } catch (error) {
        if (process.env.NODE_ENV !== 'production') {
            disableKvWrites('KV no permite escritura');
            l1Set(key, value, 120);
            return;
        }
        console.error('[Cache] Error KV setPersistent:', { key, error });
        throw new Error('KV_UNAVAILABLE');
    }
};

/** Igual que set, pero en producción un fallo de Redis se propaga. */
export const setStrict = async <T = unknown>(
    key: string,
    value: T,
    ttlSeconds: number
): Promise<void> => {
    if (!isKvWriteAvailable()) {
        if (process.env.NODE_ENV === 'production') throw new Error('KV_UNAVAILABLE');
        l1Set(key, value, ttlSeconds);
        return;
    }
    try {
        await kv.set(`${KV_KEY_PREFIX}${key}`, value, { ex: ttlSeconds });
        l1Set(key, value, ttlSeconds);
    } catch (error) {
        if (process.env.NODE_ENV !== 'production') {
            disableKvWrites('KV no permite escritura');
            l1Set(key, value, ttlSeconds);
            return;
        }
        console.error('[Cache] Error KV setStrict:', { key, error });
        throw new Error('KV_UNAVAILABLE');
    }
};

/**
 * SET NX — resultado del intento de escritura atómica.
 * - acquired: esta instancia ganó el write
 * - exists: la clave ya existía (replay / otro worker)
 * - unavailable: KV no escribible o error transitorio
 */
export type SetIfAbsentResult = 'acquired' | 'exists' | 'unavailable';

export const setIfAbsent = async <T = unknown>(
    key: string,
    value: T,
    ttlSeconds: number = 60
): Promise<SetIfAbsentResult> => {
    if (!isKvWriteAvailable()) {
        return 'unavailable';
    }

    try {
        const result = await kv.set(`${KV_KEY_PREFIX}${key}`, value, {
            nx: true,
            ex: ttlSeconds
        });
        if (result === null || result === undefined) {
            return 'exists';
        }
        l1Set(key, value, ttlSeconds);
        return 'acquired';
    } catch (error) {
        if (process.env.NODE_ENV !== 'production') {
            disableKvWrites('KV no permite escritura');
            return 'unavailable';
        }
        console.error('[Cache] Error KV setIfAbsent:', { key, error });
        return 'unavailable';
    }
};

export const del = async (key: string): Promise<void> => {
    l1Del(key);
    if (!isKvWriteAvailable()) return;
    try {
        await kv.del(`${KV_KEY_PREFIX}${key}`);
    } catch (error) {
        if (process.env.NODE_ENV !== 'production') {
            disableKvWrites('KV no permite escritura');
            return;
        }
        console.error('[Cache] Error KV del:', { key, error });
    }
};

/**
 * Borra claves KV que coinciden con un glob Redis (sin prefijo twitch_api:).
 * Best-effort: si SCAN no está disponible, no falla la petición.
 */
export const delByMatch = async (match: string, maxKeys = 200): Promise<void> => {
    if (!match || !isKvWriteAvailable()) return;
    try {
        let cursor: number | string = 0;
        let deleted = 0;
        do {
            const result = (await kv.scan(cursor, {
                match: `${KV_KEY_PREFIX}${match}`,
                count: 50
            })) as [string | number, string[]];
            const next = result[0];
            const keys = Array.isArray(result[1]) ? result[1] : [];
            for (const fullKey of keys) {
                if (deleted >= maxKeys) break;
                const logical = fullKey.startsWith(KV_KEY_PREFIX)
                    ? fullKey.slice(KV_KEY_PREFIX.length)
                    : fullKey;
                l1Del(logical);
                await kv.del(fullKey);
                deleted += 1;
            }
            cursor = next;
            if (deleted >= maxKeys) break;
        } while (String(cursor) !== '0');
    } catch (error) {
        if (process.env.NODE_ENV !== 'production') {
            disableKvWrites('KV scan/delByMatch falló');
            return;
        }
        console.error('[Cache] Error KV delByMatch:', { match, error });
    }
};