import { kv } from './redisClient';
import { disableKvWrites, isKvWriteAvailable } from './cacheKvAvailability';
import { KV_KEY_PREFIX } from './cacheKvOps';

export type SensitiveGetResult<T> =
    | { status: 'ok'; value: T | null }
    | { status: 'unavailable'; value: null };

export const getSensitive = async <T = unknown>(key: string): Promise<SensitiveGetResult<T>> => {
    if (!isKvWriteAvailable()) {
        return { status: 'unavailable', value: null };
    }
    try {
        const value = await kv.get<T>(`${KV_KEY_PREFIX}${key}`);
        return { status: 'ok', value: value ?? null };
    } catch (error) {
        if (process.env.NODE_ENV !== 'production') {
            disableKvWrites('KV sensitive get falló');
        }
        console.error('[Cache] Error KV sensitive get:', { key, error });
        return { status: 'unavailable', value: null };
    }
};

export const setSensitive = async <T = unknown>(
    key: string,
    value: T,
    ttlSeconds: number
): Promise<void> => {
    try {
        await kv.set(`${KV_KEY_PREFIX}${key}`, value, { ex: ttlSeconds });
    } catch (error) {
        console.error('[Cache] Error KV sensitive set:', { key, error });
        throw error;
    }
};