import type { RealtimeChannel } from '@supabase/supabase-js';
import type { ActivityLogItem } from '../logs/activityLogDisplay';
import type { RealtimeStatsUpdate } from '../data/dashboardStats';
import type { ServerNotification } from '@/features/reports/reportsApi';

import type { RawActivityLog } from './types';
import { formatActivityLog } from './formatters';
import { dailyStatsPatchFromRow, userStatsPatchFromRow } from './statsMessageHandlers';

export interface DashboardChannelDispatchers {
    dispatchStats: (stats: RealtimeStatsUpdate) => void;
    dispatchActivity: (log: ActivityLogItem) => void;
    dispatchNotification: (n: ServerNotification) => void;
}

export function registerDashboardChannelListeners(
    channel: RealtimeChannel,
    userFilter: string,
    timezone: string,
    dispatchers: DashboardChannelDispatchers
): void {
    const statsHandler = (payload: { new: Record<string, unknown> }) => {
        const patch = userStatsPatchFromRow(payload.new, timezone);
        if (patch) dispatchers.dispatchStats(patch);
    };

    const dailyStatsHandler = (payload: { new: Record<string, unknown> }) => {
        const patch = dailyStatsPatchFromRow(payload.new);
        if (patch) dispatchers.dispatchStats(patch as RealtimeStatsUpdate);
    };

    channel
        .on(
            'postgres_changes',
            {
                event: 'INSERT',
                schema: 'public',
                table: 'activity_logs',
                filter: userFilter
            },
            (payload) => {
                dispatchers.dispatchActivity(formatActivityLog(payload.new as RawActivityLog));
            }
        )
        .on(
            'postgres_changes',
            {
                event: 'UPDATE',
                schema: 'public',
                table: 'user_stats',
                filter: userFilter
            },
            statsHandler
        )
        .on(
            'postgres_changes',
            {
                event: 'INSERT',
                schema: 'public',
                table: 'user_stats',
                filter: userFilter
            },
            statsHandler
        )
        .on(
            'postgres_changes',
            {
                event: 'UPDATE',
                schema: 'public',
                table: 'user_daily_stats',
                filter: userFilter
            },
            dailyStatsHandler
        )
        .on(
            'postgres_changes',
            {
                event: 'INSERT',
                schema: 'public',
                table: 'user_notifications',
                filter: userFilter
            },
            (payload) => {
                const row = payload.new as ServerNotification;
                if (row?.id) dispatchers.dispatchNotification(row);
            }
        )
        .on(
            'postgres_changes',
            {
                event: 'INSERT',
                schema: 'public',
                table: 'user_daily_stats',
                filter: userFilter
            },
            dailyStatsHandler
        );
}