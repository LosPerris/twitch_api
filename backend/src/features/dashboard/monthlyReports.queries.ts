import { supabase } from '../../core/database/supabaseClient';
import { logger } from '../../core/utils/logger';
import { isMissingRelationError } from './monthlyReports.errors';
import type { MonthlyReportRow } from './monthlyReports.types';

export async function fetchExistingReport(
    userId: string,
    yearMonth: string
): Promise<MonthlyReportRow | null> {
    const { data, error } = await supabase
        .from('monthly_reports')
        .select('id, user_id, year_month, summary, created_at')
        .eq('user_id', userId)
        .eq('year_month', yearMonth)
        .maybeSingle();

    if (error) {
        if (isMissingRelationError(error)) {
            logger.warn('monthly_reports no disponible (¿migración pendiente?):', error.message);
            return null;
        }
        logger.error('Error leyendo monthly_report:', error.message);
        throw error;
    }
    return (data as MonthlyReportRow | null) ?? null;
}