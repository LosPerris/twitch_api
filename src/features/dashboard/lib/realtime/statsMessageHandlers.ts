import {
    parseDashboardStatsFromRow,
    getStatsLocalDateString,
    type DashboardLiveStats,
    type DailyStatsRealtimePatch,
    type RealtimeStatsUpdate
} from '../data/dashboardStats';

export const DAILY_STATS_COMMAND_KEY_MAP: Record<string, keyof DashboardLiveStats> = {
    clips: 'clips',
    followage: 'followage',
    watchtime: 'watchtime',
    so: 'so',
    message: 'message',
    stalker: 'stalker',
    trends: 'trends',
    roulette: 'roulette',
    russian: 'russian',
    magic8: 'magic8',
    duel: 'duel',
    slots: 'slots'
};

export function userStatsPatchFromRow(
    raw: Record<string, unknown>,
    timezone: string
): DashboardLiveStats | null {
    const patch = parseDashboardStatsFromRow(raw, {
        isPartialUpdate: true,
        todayLocal: getStatsLocalDateString(timezone)
    });
    if (Object.keys(patch).length === 0) return null;
    return patch as DashboardLiveStats;
}

export function dailyStatsPatchFromRow(
    row: Record<string, unknown>
): Partial<RealtimeStatsUpdate> | null {
    if (typeof row.command_name !== 'string' || typeof row.requests_count !== 'number') {
        return null;
    }

    const patch: Partial<RealtimeStatsUpdate> = {};
    const stateKey = DAILY_STATS_COMMAND_KEY_MAP[row.command_name];
    if (stateKey) {
        (patch as Record<string, unknown>)[stateKey] = row.requests_count as number;
    }

    if (typeof row.date === 'string') {
        patch.__dailyStatsPatch = {
            date: row.date,
            command_name: row.command_name,
            requests_count: Number(row.requests_count),
            errors_count: Number(row.errors_count ?? 0),
            latency_sum: Number(row.latency_sum ?? 0)
        } satisfies DailyStatsRealtimePatch;
    }

    if (Object.keys(patch).length === 0) return null;
    return patch;
}