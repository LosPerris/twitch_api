import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRequiredSession } from '@/core/session/useSession';
import { useTranslation, getBcp47 } from '@/core/i18n/I18nContext';
import type { DownloadFormat } from '@/shared/ui/SplitFormatDownload';
import {
    ensureMonthlyReport,
    fetchMonthlyReport,
    fetchMonthlyReports,
    type MonthlyReportDetail,
    type MonthlyReportListItem
} from './reportsApi';
import { formatMonthLabel, readMonthFromUrl } from './reportMonthFormat';

export function useReportsView(active: boolean) {
    const session = useRequiredSession();
    const { t, locale } = useTranslation();
    const bcp47 = getBcp47(locale);
    const rT = t.reports;
    const [list, setList] = useState<MonthlyReportListItem[]>([]);
    const [selected, setSelected] = useState<string | null>(null);
    const [detail, setDetail] = useState<MonthlyReportDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [detailLoading, setDetailLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [downloadFormat, setDownloadFormat] = useState<DownloadFormat>('html');
    const [howItWorksOpen, setHowItWorksOpen] = useState(false);

    // session cambia de identidad en validate/refresh; solo el userId debe disparar recargas.
    const sessionRef = useRef(session);
    sessionRef.current = session;
    const sessionKey = session.userId ?? '';
    const loadErrorRef = useRef(rT.loadError);
    loadErrorRef.current = rT.loadError;
    const listRef = useRef(list);
    listRef.current = list;
    const detailRef = useRef(detail);
    detailRef.current = detail;
    const loadedForUserRef = useRef<string | null>(null);

    const loadList = useCallback(async () => {
        const silent = listRef.current.length > 0;
        if (!silent) setLoading(true);
        setError(null);
        try {
            try {
                await ensureMonthlyReport(sessionRef.current);
            } catch {
                /* listar igual si ensure falla (429/red/migración) */
            }
            const reports = await fetchMonthlyReports(sessionRef.current);
            setList(reports);
            setSelected((prev) => {
                const fromUrl = readMonthFromUrl();
                if (fromUrl && reports.some((r) => r.yearMonth === fromUrl)) return fromUrl;
                if (prev && reports.some((r) => r.yearMonth === prev)) return prev;
                return reports[0]?.yearMonth ?? null;
            });
            loadedForUserRef.current = sessionKey;
        } catch (e) {
            setError(e instanceof Error ? e.message : loadErrorRef.current);
        } finally {
            setLoading(false);
        }
    }, [sessionKey]);

    useEffect(() => {
        if (!active) return;
        // Keep-alive: no volver a pedir la lista al reentrar al tab.
        if (loadedForUserRef.current === sessionKey) return;
        void loadList();
    }, [active, sessionKey, loadList]);

    useEffect(() => {
        if (!active || !selected) return;
        // Ya tenemos el detalle de este mes (p. ej. al volver al tab): no parpadear.
        if (detailRef.current?.yearMonth === selected) return;

        let cancelled = false;
        setDetailLoading(true);
        void fetchMonthlyReport(sessionRef.current, selected)
            .then((data) => {
                if (!cancelled) setDetail(data);
            })
            .catch((e) => {
                if (!cancelled) {
                    setDetail(null);
                    setError(e instanceof Error ? e.message : loadErrorRef.current);
                }
            })
            .finally(() => {
                if (!cancelled) setDetailLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, [active, selected, sessionKey]);

    const latestYearMonth = list[0]?.yearMonth ?? null;
    const isLatest = Boolean(selected && latestYearMonth && selected === latestYearMonth);

    const monthLabel = useMemo(
        () => (selected ? formatMonthLabel(selected, bcp47) : rT.title),
        [selected, bcp47, rT.title]
    );

    const selectMonth = (yearMonth: string) => {
        setSelected(yearMonth);
        const url = new URL(window.location.href);
        url.searchParams.set('month', yearMonth);
        history.replaceState({}, '', `${url.pathname}${url.search}`);
    };

    return {
        session,
        t,
        bcp47,
        rT,
        list,
        selected,
        detail,
        loading,
        detailLoading,
        error,
        loadList,
        selectMonth,
        isLatest,
        monthLabel,
        downloadFormat,
        setDownloadFormat,
        howItWorksOpen,
        setHowItWorksOpen
    };
}