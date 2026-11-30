import { supabase } from './supabaseClient';
import { logger } from '../utils/logger';
import { setUserTimezone } from './userTimezoneCache';
import { EXISTS_CACHE } from './statsService.cache';
import {
    resolveLocalDateForUser,
    ensureUserTimezone,
    ensureStatsRow,
    addToExistsCache,
    notifyStatsMutated
} from './statsService.helpers';

export const recordUserRequest = async (
    userId: string,
    latency: number,
    success: boolean,
    command: string | null = null,
    skip: boolean = false,
    userTimezone?: string
): Promise<void> => {
    try {
        if (skip) return;

        // Prioridad: timezone pasada explícitamente (evita el fallback a UTC en cold starts de Vercel)
        if (userTimezone) {
            setUserTimezone(userId, userTimezone);
        }

        const tz = await ensureUserTimezone(userId, userTimezone);
        const localDate = resolveLocalDateForUser(userId, tz);

        let { error } = await supabase.rpc('log_user_request', {
            p_user_id: userId,
            p_command: command,
            p_latency: Math.round(latency),
            p_success: success,
            p_local_date: localDate
        });

        if (error) {
            if (!EXISTS_CACHE.has(userId)) {
                await ensureStatsRow(userId);
                const retry = await supabase.rpc('log_user_request', {
                    p_user_id: userId,
                    p_command: command,
                    p_latency: Math.round(latency),
                    p_success: success,
                    p_local_date: localDate
                });
                error = retry.error;
            }
            if (error) {
                logger.error('Error en RPC log_user_request:', error.message);
                return;
            }
        }

        addToExistsCache(userId);
        await notifyStatsMutated(userId, { invalidateAnalytics: true });
    } catch (e) {
        logger.error('Error registrando estadísticas de petición:', e);
    }
};