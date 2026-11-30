import { Request, Response } from 'express';
import { kv } from '../database/redisClient';
import { isKvWriteAvailable, reportKvFailure } from '../database/cacheService';
import { logger } from '../utils/logger';

export function applyRateLimitHeaders(res: Response, limit: number, count: number): void {
    res.setHeader('X-RateLimit-Limit', limit);
    res.setHeader('X-RateLimit-Remaining', Math.max(0, limit - count));
}

export function getSafeIp(req: Request): string {
    return (req.ip || 'anon').replace(/[^a-zA-Z0-9.:]/g, '').slice(0, 45);
}

export const INCREMENT_WITH_WINDOW_SCRIPT = `
local count = redis.call('INCR', KEYS[1])
if count == 1 then
  redis.call('EXPIRE', KEYS[1], ARGV[1])
end
return count
`;

/**
 * Helper centralizado: incremento y TTL atómicos, sin renovar la ventana.
 * Fail-open en dev/test si KV no está disponible.
 */
export async function kvIncrWithWindow(key: string, windowSeconds: number): Promise<number> {
    if (!isKvWriteAvailable()) {
        return 0; // Fail-open en dev
    }
    const windowSlot = Math.floor(Date.now() / (windowSeconds * 1000));
    const redisKey = `twitch_api:${key}:${windowSlot}`;
    try {
        return Number(
            await kv.eval<string[], number>(
                INCREMENT_WITH_WINDOW_SCRIPT,
                [redisKey],
                [String(windowSeconds)]
            )
        );
    } catch (error) {
        if (process.env.NODE_ENV !== 'production') {
            reportKvFailure('KV counter falló');
            logger.debug(`KV counter failed for ${key}, fail-open en dev/test`, { error });
            return 0;
        }
        throw error;
    }
}

export async function incrementPerMinuteCounter(key: string): Promise<number> {
    return kvIncrWithWindow(key, 60);
}