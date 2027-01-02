import { formatMonthLabel as formatMonthLabelBase } from '@/core/utils/formatYearMonth';

export function readMonthFromUrl(): string | null {
    if (typeof window === 'undefined') return null;
    const month = new URLSearchParams(window.location.search).get('month');
    return month && /^\d{4}-(0[1-9]|1[0-2])$/.test(month) ? month : null;
}

export function formatMonthLabel(yearMonth: string, locale: string): string {
    return formatMonthLabelBase(yearMonth, locale, { capitalize: true });
}

export function formatMonthAbbrev(yearMonth: string, locale: string): string {
    const [y, m] = yearMonth.split('-').map(Number);
    const raw = new Intl.DateTimeFormat(locale, { month: 'short', timeZone: 'UTC' })
        .format(new Date(Date.UTC(y, m - 1, 1)))
        .replace(/\./g, '');
    return raw.charAt(0).toLocaleUpperCase(locale) + raw.slice(1);
}

export function formatMonthName(yearMonth: string, locale: string): string {
    const [y, m] = yearMonth.split('-').map(Number);
    return new Intl.DateTimeFormat(locale, { month: 'long', timeZone: 'UTC' })
        .format(new Date(Date.UTC(y, m - 1, 1)))
        .toLocaleLowerCase(locale);
}

export function formatMonthShort(yearMonth: string, locale: string): string {
    const [y, m] = yearMonth.split('-').map(Number);
    const date = new Date(Date.UTC(y, m - 1, 1));
    const raw = new Intl.DateTimeFormat(locale, {
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC'
    }).format(date);
    return raw.charAt(0).toUpperCase() + raw.slice(1);
}