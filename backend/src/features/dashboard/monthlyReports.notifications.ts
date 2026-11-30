import { supabase } from '../../core/database/supabaseClient';
import { logger } from '../../core/utils/logger';
import { isMissingRelationError } from './monthlyReports.errors';
import type { UserNotificationRow } from './monthlyReports.types';

export async function listUserNotifications(
    userId: string,
    limit = 30
): Promise<UserNotificationRow[]> {
    const safeLimit = Math.max(1, Math.min(Math.floor(limit), 50));
    const { data, error } = await supabase
        .from('user_notifications')
        .select('id, user_id, type, title, body, payload, read_at, created_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(safeLimit);

    if (error) {
        if (isMissingRelationError(error)) {
            logger.warn('list user_notifications omitido (migración pendiente):', error.message);
            return [];
        }
        logger.error('Error listando notificaciones:', error.message);
        throw error;
    }

    return (data as UserNotificationRow[]) ?? [];
}

export async function markNotificationRead(
    userId: string,
    notificationId: string
): Promise<boolean> {
    const { data, error } = await supabase
        .from('user_notifications')
        .update({ read_at: new Date().toISOString() })
        .eq('user_id', userId)
        .eq('id', notificationId)
        .is('read_at', null)
        .select('id')
        .maybeSingle();

    if (error) {
        if (isMissingRelationError(error)) {
            logger.warn('mark notification omitido (migración pendiente):', error.message);
            return false;
        }
        logger.error('Error marcando notificación leída:', error.message);
        throw error;
    }

    if (data?.id) return true;

    // Ya leída o inexistente / ajena → comprobar existencia propia
    const { data: own } = await supabase
        .from('user_notifications')
        .select('id')
        .eq('user_id', userId)
        .eq('id', notificationId)
        .maybeSingle();

    return Boolean(own?.id);
}

export async function markAllNotificationsRead(userId: string): Promise<number> {
    const { data, error } = await supabase
        .from('user_notifications')
        .update({ read_at: new Date().toISOString() })
        .eq('user_id', userId)
        .is('read_at', null)
        .select('id');

    if (error) {
        if (isMissingRelationError(error)) {
            logger.warn('mark all notifications omitido (migración pendiente):', error.message);
            return 0;
        }
        logger.error('Error marcando todas las notificaciones:', error.message);
        throw error;
    }

    return data?.length ?? 0;
}