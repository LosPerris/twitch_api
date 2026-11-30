import { supabase } from '../../core/database/supabaseClient';
import { logger } from '../../core/utils/logger';
import { getPreviousYearMonth } from '../../core/utils/yearMonth';
import { buildMonthSummary, loadUserTimezone } from './monthlyReports.build';
import { isMissingRelationError } from './monthlyReports.errors';
import { fetchExistingReport } from './monthlyReports.queries';
import type { MonthlyReportRow } from './monthlyReports.types';

async function insertNotificationForReport(
    userId: string,
    report: MonthlyReportRow
): Promise<void> {
    const { data: existingRows, error: existingError } = await supabase
        .from('user_notifications')
        .select('id')
        .eq('user_id', userId)
        .eq('type', 'monthly_report')
        .contains('payload', { yearMonth: report.year_month })
        .limit(1);

    if (existingError) {
        if (isMissingRelationError(existingError)) {
            logger.warn(
                'user_notifications no disponible (¿migración pendiente?):',
                existingError.message
            );
            return;
        }
        logger.error('Error buscando notificación de reporte:', existingError.message);
        throw existingError;
    }

    if ((existingRows ?? []).length > 0) return;

    const { error } = await supabase.from('user_notifications').insert({
        user_id: userId,
        type: 'monthly_report',
        title: 'Reporte mensual listo',
        body: `Tu resumen de ${report.year_month} ya está disponible.`,
        payload: {
            reportId: report.id,
            yearMonth: report.year_month
        }
    });

    if (error) {
        if (isMissingRelationError(error)) {
            logger.warn('user_notifications insert omitido (migración pendiente):', error.message);
            return;
        }
        // Carrera / índice único: ya existe para ese mes
        if (error.code === '23505') return;
        logger.error('Error insertando notificación de reporte:', error.message);
        throw error;
    }
}

/**
 * Crea el reporte del mes calendario anterior si falta y hay datos.
 * Idempotente: no duplica reporte ni notificación.
 */
export async function ensurePreviousMonthlyReport(userId: string): Promise<{
    created: boolean;
    report: MonthlyReportRow | null;
}> {
    const timezone = await loadUserTimezone(userId);
    const yearMonth = getPreviousYearMonth(timezone);

    const existing = await fetchExistingReport(userId, yearMonth);
    if (existing) {
        await insertNotificationForReport(userId, existing).catch(() => undefined);
        return { created: false, report: existing };
    }

    const summary = await buildMonthSummary(userId, timezone, yearMonth, true);
    if (!summary) {
        return { created: false, report: null };
    }

    const { data, error } = await supabase
        .from('monthly_reports')
        .upsert(
            {
                user_id: userId,
                year_month: yearMonth,
                summary
            },
            { onConflict: 'user_id,year_month', ignoreDuplicates: true }
        )
        .select('id, user_id, year_month, summary, created_at')
        .maybeSingle();

    if (error) {
        if (isMissingRelationError(error)) {
            logger.warn('monthly_reports upsert omitido (migración pendiente):', error.message);
            return { created: false, report: null };
        }
        // Carrera: otro ensure ya lo creó
        const raced = await fetchExistingReport(userId, yearMonth);
        if (raced) {
            await insertNotificationForReport(userId, raced).catch(() => undefined);
            return { created: false, report: raced };
        }
        logger.error('Error guardando monthly_report:', error.message);
        throw error;
    }

    // ignoreDuplicates: conflicto no devuelve fila → reutilizar la existente
    const report = (data as MonthlyReportRow | null) ?? (await fetchExistingReport(userId, yearMonth));
    if (!report) {
        return { created: false, report: null };
    }

    const created = Boolean(data);
    await insertNotificationForReport(userId, report);
    return { created, report };
}