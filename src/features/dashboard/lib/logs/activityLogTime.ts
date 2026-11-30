import type { Translations } from '@/core/i18n/locales/es';
import { getBcp47, type Locale } from '@/core/i18n/I18nContext';

function activityDateLabel(date: Date, timeZone: string | undefined, locale: Locale): string {
    const tz = timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
    const bcp47 = getBcp47(locale);
    return new Intl.DateTimeFormat(bcp47, {
        timeZone: tz,
        day: 'numeric',
        month: 'long'
    }).format(date);
}

export function formatActivityDate(ts: string, timeZone: string | undefined, locale: Locale, t: Translations): string {
    const d = new Date(ts);
    if (Number.isNaN(d.getTime())) return '';

    const tz = timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
    const today = activityDateLabel(new Date(), tz, locale);
    const yesterday = activityDateLabel(new Date(Date.now() - 86_400_000), tz, locale);
    const label = activityDateLabel(d, tz, locale);
    if (label === today) return t.home.activityLog.date.today;
    if (label === yesterday) return t.home.activityLog.date.yesterday;
    return label;
}

export function formatActivityTime(ts: string, timeZone?: string, locale: Locale = 'en'): string {
    const date = new Date(ts);
    if (Number.isNaN(date.getTime())) return '';

    const bcp47 = getBcp47(locale);

    const parts = new Intl.DateTimeFormat(bcp47, {
        timeZone: timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone,
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
    }).formatToParts(date);

    const hour = parts.find((p) => p.type === 'hour')?.value ?? '12';
    const minute = parts.find((p) => p.type === 'minute')?.value ?? '00';
    const rawPeriod = (parts.find((p) => p.type === 'dayPeriod')?.value ?? 'am').toLowerCase();
    const period = rawPeriod.includes('p') ? 'pm' : 'am';

    return `${hour}:${minute} ${period}`;
}

export function formatActivityRelativeTime(ts: string, t: Translations): string {
    const diffMs = Date.now() - new Date(ts).getTime();
    if (Number.isNaN(diffMs) || diffMs < 0) return '';
    if (diffMs < 60_000) return t.home.activityLog.relativeTime.now;
    if (diffMs < 3_600_000) {
        const mins = Math.floor(diffMs / 60_000);
        return t.home.activityLog.relativeTime.minutes(mins);
    }
    if (diffMs < 86_400_000) {
        const hours = Math.floor(diffMs / 3_600_000);
        return t.home.activityLog.relativeTime.hours(hours);
    }
    return '';
}