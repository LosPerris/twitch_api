import { supabase } from '../../core/database/supabaseClient';
import { logger } from '../../core/utils/logger';
import { isValidYearMonth } from '../../core/utils/yearMonth';
import { isMissingRelationError } from './monthlyReports.errors';
import { fetchExistingReport } from './monthlyReports.queries';
import type { MonthlyReportRow, MonthlyReportSummary } from './monthlyReports.types';

export async function listMonthlyReports(userId: string): Promise<
    Array<{ id: string; yearMonth: string; createdAt: string; totalRequests: number; successRate: number }>
> {
    const { data, error } = await supabase
        .from('monthly_reports')
        .select('id, year_month, created_at, summary')
        .eq('user_id', userId)
        .order('year_month', { ascending: false })
        .limit(36);

    if (error) {
        if (isMissingRelationError(error)) {
            logger.warn('list monthly_reports omitido (migración pendiente):', error.message);
            return [];
        }
        logger.error('Error listando monthly_reports:', error.message);
        throw error;
    }

    return (data ?? []).map((row) => {
        const summary = (row.summary ?? {}) as Partial<MonthlyReportSummary>;
        return {
            id: row.id as string,
            yearMonth: row.year_month as string,
            createdAt: row.created_at as string,
            totalRequests: Number(summary.totalRequests ?? 0),
            successRate: Number(summary.successRate ?? 0)
        };
    });
}

export async function getMonthlyReport(
    userId: string,
    yearMonth: string
): Promise<MonthlyReportRow | null> {
    if (!isValidYearMonth(yearMonth)) return null;
    return fetchExistingReport(userId, yearMonth);
}