import { supabase } from './supabaseClient';
import { logger } from '../utils/logger';
import * as cacheService from './cacheService';
import { EXISTS_CACHE, STATS_CACHE, revisionBumpTimers } from './statsService.cache';

export function invalidateStatsCache(userId: string): void {
    STATS_CACHE.delete(userId);
    EXISTS_CACHE.delete(userId);
    const pending = revisionBumpTimers.get(userId);
    if (pending) {
        clearTimeout(pending);
        revisionBumpTimers.delete(userId);
    }
}

export const clearUserStats = async (userId: string): Promise<void> => {
    try {
        const results = await Promise.all([
            supabase.from('user_stats').delete().eq('user_id', userId),
            supabase.from('user_daily_stats').delete().eq('user_id', userId)
        ]);
        const failed = results.find((result) => result.error);
        if (failed?.error) {
            throw new Error(`Limpieza incompleta de estadísticas: ${failed.error.message}`);
        }

        STATS_CACHE.delete(userId);
        EXISTS_CACHE.delete(userId);
        await cacheService.bumpStatsRevision(userId);
        logger.info(`🧹 Stats eliminados para: ${userId}`);
    } catch (e) {
        logger.error('Error clearing user stats:', e);
        throw e;
    }
};

export const clearUserActivityLogs = async (userId: string): Promise<void> => {
    try {
        const { error } = await supabase.from('activity_logs').delete().eq('user_id', userId);
        if (error) {
            throw new Error(`Limpieza incompleta de actividad: ${error.message}`);
        }
        await cacheService.bumpStatsRevision(userId);
        logger.info(`🧹 Activity logs eliminados para: ${userId}`);
    } catch (e) {
        logger.error('Error clearing user activity logs:', e);
        throw e;
    }
};

export const clearUserStatsAndLogs = async (userId: string): Promise<void> => {
    try {
        const rpcResult = await supabase.rpc('clear_user_stats_and_logs', {
            p_user_id: userId
        });
        const rpcMissing =
            rpcResult.error?.code === 'PGRST202' ||
            rpcResult.error?.code === '42883' ||
            rpcResult.error?.message?.includes('Could not find the function');

        if (rpcResult.error && !rpcMissing) {
            throw new Error(`No se pudieron limpiar los datos: ${rpcResult.error.message}`);
        }

        if (rpcMissing) {
            await clearUserStats(userId);
            await clearUserActivityLogs(userId);
            return;
        }

        STATS_CACHE.delete(userId);
        EXISTS_CACHE.delete(userId);
        await cacheService.bumpStatsRevision(userId);
        logger.info(`🧹 Stats y actividad eliminados para: ${userId}`);
    } catch (e) {
        logger.error('Error clearing user stats and logs:', e);
        throw e;
    }
};