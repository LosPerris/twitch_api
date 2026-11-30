import { supabase } from './supabaseClient';
import * as cacheService from './cacheService';
import { logger } from '../utils/logger';
import { invalidateAllUserCaches } from './cacheInvalidation';
import { userMemoryCache } from './userMemoryCache';
import { setUserTimezone } from './userTimezoneCache';
import { getUser } from './userService.read';

export const updateLastActive = async (userId: string): Promise<void> => {
    try {
        const { error } = await supabase
            .from('users')
            .update({ last_active: new Date().toISOString() })
            .eq('user_id', userId);

        if (error) logger.error('Error actualizando last_active:', error.message);
    } catch (e) {
        logger.error('Error updating last active:', e);
    }
};

/** Solo tráfico autenticado con API key (bots). Throttle en el caller. */
export const updateApiKeyLastUsed = async (userId: string): Promise<void> => {
    try {
        const { error } = await supabase
            .from('users')
            .update({ api_key_last_used_at: new Date().toISOString() })
            .eq('user_id', userId);

        if (error) logger.error('Error actualizando api_key_last_used_at:', error.message);
    } catch (e) {
        logger.error('Error updating api key last used:', e);
    }
};

export const deleteUser = async (userId: string): Promise<void> => {
    try {
        const user = await getUser(userId);
        if (!user) return;

        logger.info(`🚮 Eliminando datos de usuario: ${user.login} (${userId})`);

        const { error: questionsError } = await supabase
            .from('streamer_questions')
            .delete()
            .eq('user_id', userId);
        if (questionsError) {
            logger.warn(
                `streamer_questions wipe skipped for ${userId}:`,
                questionsError.message
            );
        }

        const { error } = await supabase.from('users').delete().eq('user_id', userId);

        if (error) {
            logger.error(`Error eliminando users para ${userId}:`, error.message);
            throw error;
        }

        await Promise.all([
            cacheService.del(`cache:user:id:${userId}`),
            cacheService.del(`cache:user:login:${user.login.toLowerCase()}`)
        ]).catch(() => {});

        await invalidateAllUserCaches(userId, {
            apiKey: user.apiKey,
            login: user.login,
            revokeApiKey: true
        });

        logger.info(`🗑️ Usuario eliminado por completo: ${user.login} (${userId})`);
    } catch (e) {
        logger.error('Error deleting user:', e);
        throw e;
    }
};

export const updateUserTimezone = async (userId: string, timezone: string): Promise<void> => {
    const { error } = await supabase.from('users').update({ timezone }).eq('user_id', userId);

    if (error) {
        throw new Error('Error updating timezone');
    }

    const memUser = userMemoryCache.get(userId)?.user;
    setUserTimezone(userId, timezone);
    await invalidateAllUserCaches(userId, { login: memUser?.login });
};