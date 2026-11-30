import { supabase } from './supabaseClient';
import { logger } from '../utils/logger';
import * as cacheService from './cacheService';
import { STATS_CACHE } from './statsService.cache';
import {
    DEFAULT_STAT_FIELDS,
    USER_STATS_SELECT,
    STATS_TTL,
    MAX_STATS_CACHE_SIZE,
    getDateFormatter,
    ensureUserTimezone,
    localDateDaysAgo,
    ensureStatsRow,
    addToExistsCache
} from './statsService.helpers';

export const getUserStats = async (userId: string): Promise<Record<string, number>> => {
    try {
        const now = Date.now();
        const cached = STATS_CACHE.get(userId);

        const remoteRev = await cacheService.getStatsRevision(userId);
        if (cached && remoteRev >= 0 && cached.rev === remoteRev) {
            STATS_CACHE.set(userId, { ...cached, expiry: now + STATS_TTL });
            return cached.data;
        }

        const cachedTz = cached?.tz || null;

        const [totalsResult, userResult] = await Promise.all([
            supabase.from('user_stats').select(USER_STATS_SELECT).eq('user_id', userId).single(),
            cachedTz
                ? Promise.resolve(null)
                : supabase.from('users').select('timezone').eq('user_id', userId).single()
        ]);

        const totals = totalsResult.data as Record<string, number | string | null> | null;

        if (!totals) {
            await ensureStatsRow(userId);
        } else {
            addToExistsCache(userId);
        }

        const numericStats: Record<string, number> = {};
        for (const field of DEFAULT_STAT_FIELDS) {
            numericStats[field] = 0;
        }

        if (totals) {
            for (const field of DEFAULT_STAT_FIELDS) {
                numericStats[field] = ((totals as Record<string, unknown>)[field] as number) ?? 0;
            }
        }

        const userRow = (userResult as { data?: { timezone?: string } | null } | null);
        const tz = cachedTz || userRow?.data?.timezone || 'UTC';
        const todayStr = getDateFormatter(tz).format(new Date());

        const lastStatsDate = totals?.last_stats_date as string | undefined;
        const isOutdated = lastStatsDate && lastStatsDate < todayStr;

        const effectiveTodayReqs = isOutdated ? 0 : Number(totals?.today_requests ?? 0);
        const effectiveTodayErrs = isOutdated ? 0 : Number(totals?.today_errors ?? 0);
        const effectiveTodayLat = isOutdated ? 0 : Number(totals?.today_latency ?? 0);

        numericStats[`d:${todayStr}`] = effectiveTodayReqs;
        numericStats[`e:${todayStr}`] = effectiveTodayErrs;
        numericStats[`l:${todayStr}`] = effectiveTodayLat;

        numericStats['today_req_raw'] = effectiveTodayReqs;
        numericStats['today_err_raw'] = effectiveTodayErrs;
        numericStats['today_lat_raw'] = effectiveTodayLat;

        const { data: dailyStats } = await supabase
            .from('user_daily_stats')
            .select('command_name, requests_count')
            .eq('user_id', userId)
            .eq('date', todayStr);

        if (dailyStats) {
            for (const row of dailyStats) {
                numericStats[row.command_name] = row.requests_count;
            }
        }

        if (STATS_CACHE.size >= MAX_STATS_CACHE_SIZE) {
            const iterator = STATS_CACHE.keys();
            for (let i = 0; i < 125; i++) {
                const k = iterator.next().value;
                if (k) STATS_CACHE.delete(k);
            }
        }
        if (remoteRev >= 0) {
            STATS_CACHE.set(userId, { data: numericStats, expiry: now + STATS_TTL, tz, rev: remoteRev });
        }
        return numericStats;
    } catch (e) {
        logger.error('Error obteniendo estadísticas:', e);
        throw e;
    }
};

export const getDailyStats = async (userId: string, days: number = 7) => {
    try {
        const tz = await ensureUserTimezone(userId);
        const safeDays = Math.max(1, Math.floor(days));
        const dateLimit = localDateDaysAgo(tz, safeDays - 1);
        const { data, error } = await supabase
            .from('user_daily_stats')
            .select('*')
            .eq('user_id', userId)
            .gte('date', dateLimit)
            .order('date', { ascending: true });

        if (error) {
            logger.error('Error obteniendo daily stats:', error.message);
            return [];
        }
        return data || [];
    } catch (e) {
        logger.error('Error obteniendo daily stats:', e);
        return [];
    }
};

/** Filas de `user_daily_stats` en un rango inclusivo `YYYY-MM-DD` (TZ ya aplicada en date). */
export const getDailyStatsByDateRange = async (
    userId: string,
    startDate: string,
    endDate: string
) => {
    try {
        const { data, error } = await supabase
            .from('user_daily_stats')
            .select('*')
            .eq('user_id', userId)
            .gte('date', startDate)
            .lte('date', endDate)
            .order('date', { ascending: true });

        if (error) {
            logger.error('Error obteniendo daily stats por rango:', error.message);
            throw error;
        }
        return data || [];
    } catch (e) {
        logger.error('Error obteniendo daily stats por rango:', e);
        throw e;
    }
};