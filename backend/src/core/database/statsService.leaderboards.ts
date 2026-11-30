import { supabase } from './supabaseClient';
import { logger } from '../utils/logger';
import { VIEWER_ACTIVITY_TYPES } from '../schemas/commandCatalog';
import {
    getDateFormatter,
    ensureUserTimezone,
    localDateDaysAgo
} from './statsService.helpers';

export const getViewerLeaderboardForRange = async (
    userId: string,
    fromDate: string,
    toDate: string,
    limit: number = 10
): Promise<Array<{ user_name: string; total: number; last_seen: string }>> => {
    try {
        const tz = await ensureUserTimezone(userId);
        const safeLimit = Math.max(1, Math.min(Math.floor(limit), 25));
        const { data, error } = await supabase.rpc('get_viewer_leaderboard', {
            p_user_id: userId,
            p_from_date: fromDate,
            p_to_date: toDate,
            p_timezone: tz,
            p_limit: safeLimit
        });
        if (error) {
            logger.warn('RPC get_viewer_leaderboard rango falló:', error.message);
            return [];
        }
        return ((data as Array<{ user_name: string; total: number; last_seen: string }> | null) ?? []).map(
            (row) => ({ ...row, total: Number(row.total) })
        );
    } catch (e) {
        logger.error('Error leaderboard por rango:', e);
        return [];
    }
};

export const getViewerLeaderboards = async (userId: string, limit: number = 10) => {
    const empty = {
        leaderboardToday: [] as Array<{ user_name: string; total: number; last_seen: string }>,
        leaderboardWeekly: [] as Array<{ user_name: string; total: number; last_seen: string }>,
        leaderboard30d: [] as Array<{ user_name: string; total: number; last_seen: string }>
    };

    try {
        const tz = await ensureUserTimezone(userId);
        const now = new Date();
        const todayStr = getDateFormatter(tz).format(now);
        const weekStart = localDateDaysAgo(tz, 6);
        const monthStart = localDateDaysAgo(tz, 29);
        const safeLimit = Math.max(1, Math.min(Math.floor(limit), 25));

        const mapRpc = (rows: unknown) =>
            ((rows as Array<{ user_name: string; total: number; last_seen: string }> | null) ?? []).map(
                (row) => ({ ...row, total: Number(row.total) })
            );

        const [todayRpc, weekRpc, monthRpc] = await Promise.all([
            supabase.rpc('get_viewer_leaderboard', {
                p_user_id: userId,
                p_from_date: todayStr,
                p_to_date: todayStr,
                p_timezone: tz,
                p_limit: safeLimit
            }),
            supabase.rpc('get_viewer_leaderboard', {
                p_user_id: userId,
                p_from_date: weekStart,
                p_to_date: todayStr,
                p_timezone: tz,
                p_limit: safeLimit
            }),
            supabase.rpc('get_viewer_leaderboard', {
                p_user_id: userId,
                p_from_date: monthStart,
                p_to_date: todayStr,
                p_timezone: tz,
                p_limit: safeLimit
            })
        ]);

        if (!todayRpc.error && !weekRpc.error && !monthRpc.error) {
            return {
                leaderboardToday: mapRpc(todayRpc.data),
                leaderboardWeekly: mapRpc(weekRpc.data),
                leaderboard30d: mapRpc(monthRpc.data)
            };
        }

        const { data, error } = await supabase
            .from('activity_logs')
            .select('user_name, created_at')
            .eq('user_id', userId)
            .gte('created_at', new Date(now.getTime() - 31 * 86_400_000).toISOString())
            .in('activity_type', [...VIEWER_ACTIVITY_TYPES])
            .neq('user_name', 'Anónimo')
            .neq('user_name', 'Streamer')
            .neq('user_name', 'Canal')
            .order('created_at', { ascending: false });

        if (error) {
            logger.error('Error obteniendo leaderboard de viewers:', error.message);
            return empty;
        }

        const weeklyMap = new Map<string, { total: number; last_seen: string; display_name: string }>();
        const monthMap = new Map<string, { total: number; last_seen: string; display_name: string }>();
        const todayMap = new Map<string, { total: number; last_seen: string; display_name: string }>();

        for (const row of data ?? []) {
            const rawName = (row.user_name as string | null)?.trim() ?? '';
            if (!rawName) continue;

            const key = rawName.toLowerCase();
            const createdAt = new Date(row.created_at as string);
            const rowDateStr = getDateFormatter(tz).format(createdAt);
            if (rowDateStr < monthStart || rowDateStr > todayStr) continue;

            const bump = (
                map: Map<string, { total: number; last_seen: string; display_name: string }>
            ) => {
                const existing = map.get(key);
                if (existing) {
                    existing.total += 1;
                } else {
                    map.set(key, {
                        total: 1,
                        last_seen: row.created_at as string,
                        display_name: rawName
                    });
                }
            };

            bump(monthMap);
            if (rowDateStr >= weekStart) bump(weeklyMap);
            if (rowDateStr === todayStr) bump(todayMap);
        }

        const toArray = (map: Map<string, { total: number; last_seen: string; display_name: string }>) =>
            Array.from(map.values())
                .map(({ display_name, total, last_seen }) => ({
                    user_name: display_name,
                    total,
                    last_seen
                }))
                .sort((a, b) => b.total - a.total)
                .slice(0, safeLimit);

        return {
            leaderboardToday: toArray(todayMap),
            leaderboardWeekly: toArray(weeklyMap),
            leaderboard30d: toArray(monthMap)
        };
    } catch (e) {
        logger.error('Error fatal en getViewerLeaderboards:', e);
        return empty;
    }
};