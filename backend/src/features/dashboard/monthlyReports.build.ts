import * as dbService from '../../core/database/dbService';
import { resolveUserHeavyLimit, resolveUserRateLimit } from '../../core/config/userRoles';
import { getYearMonthBounds, shiftYearMonth } from '../../core/utils/yearMonth';
import { fetchExistingReport } from './monthlyReports.queries';
import type {
    DailyRow,
    MonthlyReportSummary,
    MonthlyReportViewer
} from './monthlyReports.types';

export function buildSummaryFromDaily(
    yearMonth: string,
    timezone: string,
    rows: DailyRow[],
    topViewers: MonthlyReportViewer[],
    previous: MonthlyReportSummary['previous']
): MonthlyReportSummary {
    const commandMap = new Map<string, { requests: number; errors: number; latency: number }>();
    const dailyMap = new Map<string, { requests: number; errors: number }>();

    let totalRequests = 0;
    let totalErrors = 0;
    let totalLatency = 0;

    for (const row of rows) {
        const date = String(row.date ?? '');
        const name = String(row.command_name ?? 'other');
        const requests = Number(row.requests_count ?? 0);
        const errors = Number(row.errors_count ?? 0);
        const latency = Number(row.latency_sum ?? 0);

        totalRequests += requests;
        totalErrors += errors;
        totalLatency += latency;

        if (date) {
            const day = dailyMap.get(date) ?? { requests: 0, errors: 0 };
            day.requests += requests;
            day.errors += errors;
            dailyMap.set(date, day);
        }

        const cmd = commandMap.get(name) ?? { requests: 0, errors: 0, latency: 0 };
        cmd.requests += requests;
        cmd.errors += errors;
        cmd.latency += latency;
        commandMap.set(name, cmd);
    }

    const commands = Array.from(commandMap.entries())
        .map(([name, s]) => ({
            name,
            requests: s.requests,
            errors: s.errors,
            avgLatencyMs: s.requests > 0 ? Math.round(s.latency / s.requests) : 0
        }))
        .sort((a, b) => b.requests - a.requests);

    const daily = Array.from(dailyMap.entries())
        .map(([date, s]) => ({ date, requests: s.requests, errors: s.errors }))
        .sort((a, b) => a.date.localeCompare(b.date));

    return {
        yearMonth,
        timezone,
        totalRequests,
        totalErrors,
        successRate:
            totalRequests > 0
                ? Math.round(((1 - totalErrors / totalRequests) * 1000)) / 10
                : 0,
        avgLatencyMs: totalRequests > 0 ? Math.round(totalLatency / totalRequests) : 0,
        uniqueCommands: commands.length,
        commands,
        daily,
        topViewers,
        previous
    };
}

export async function loadUserTimezone(userId: string): Promise<string> {
    const user = await dbService.getUser(userId);
    return user?.timezone || 'UTC';
}

export async function buildMonthSummary(
    userId: string,
    timezone: string,
    yearMonth: string,
    includePrevious: boolean
): Promise<MonthlyReportSummary | null> {
    const { start, end } = getYearMonthBounds(yearMonth);
    const [rows, topViewers] = await Promise.all([
        dbService.getDailyStatsByDateRange(userId, start, end),
        dbService.getViewerLeaderboardForRange(userId, start, end, 10)
    ]);

    if (!rows.length) return null;

    let previous: MonthlyReportSummary['previous'] = null;
    if (includePrevious) {
        const prevMonth = shiftYearMonth(yearMonth, -1);
        const existingPrev = await fetchExistingReport(userId, prevMonth);
        if (existingPrev?.summary) {
            const s = existingPrev.summary;
            previous = {
                yearMonth: prevMonth,
                totalRequests: s.totalRequests,
                successRate: s.successRate,
                avgLatencyMs: s.avgLatencyMs,
                requestsDelta: 0 // filled below
            };
        } else {
            const prevBounds = getYearMonthBounds(prevMonth);
            const prevRows = await dbService.getDailyStatsByDateRange(
                userId,
                prevBounds.start,
                prevBounds.end
            );
            if (prevRows.length) {
                const prevSummary = buildSummaryFromDaily(
                    prevMonth,
                    timezone,
                    prevRows as DailyRow[],
                    [],
                    null
                );
                previous = {
                    yearMonth: prevMonth,
                    totalRequests: prevSummary.totalRequests,
                    successRate: prevSummary.successRate,
                    avgLatencyMs: prevSummary.avgLatencyMs,
                    requestsDelta: 0
                };
            }
        }
    }

    const summary = buildSummaryFromDaily(
        yearMonth,
        timezone,
        rows as DailyRow[],
        topViewers,
        previous
            ? {
                  ...previous,
                  requestsDelta: 0
              }
            : null
    );

    if (summary.previous) {
        summary.previous.requestsDelta =
            summary.totalRequests - summary.previous.totalRequests;
    }

    const user = await dbService.getUser(userId);
    if (user) {
        summary.rateLimit = resolveUserRateLimit(user);
        summary.heavyLimit = resolveUserHeavyLimit(user);
    }

    return summary;
}