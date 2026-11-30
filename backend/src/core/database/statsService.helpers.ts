import { supabase } from './supabaseClient';
import { logger } from '../utils/logger';
import { getUserTimezone, setUserTimezone, hasUserTimezone } from './userTimezoneCache';
import * as cacheService from './cacheService';
import { EXISTS_CACHE, STATS_CACHE, revisionBumpTimers } from './statsService.cache';

export const DEFAULT_STAT_FIELDS = [
    'total_requests',
    'total_latency',
    'total_errors',
    'today_requests',
    'today_errors',
    'today_latency'
];

export const USER_STATS_SELECT = [...DEFAULT_STAT_FIELDS, 'last_stats_date'].join(',');

export const STATS_TTL = 60 * 1000;
export const MAX_STATS_CACHE_SIZE = 500;
const REVISION_BUMP_DEBOUNCE_MS = 5000;

const dateFormatterCache = new Map<string, Intl.DateTimeFormat>();

export const getDateFormatter = (tz: string): Intl.DateTimeFormat => {
    let formatter = dateFormatterCache.get(tz);
    if (!formatter) {
        if (dateFormatterCache.size >= 100) {
            const first = dateFormatterCache.keys().next().value;
            if (first) dateFormatterCache.delete(first);
        }
        formatter = new Intl.DateTimeFormat('en-CA', {
            timeZone: tz,
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        });
        dateFormatterCache.set(tz, formatter);
    }
    return formatter;
};

export function resolveLocalDateForUser(userId: string, timeZone?: string): string {
    const tz = timeZone || getUserTimezone(userId);
    return getDateFormatter(tz).format(new Date());
}

export async function ensureUserTimezone(userId: string, explicitTz?: string): Promise<string> {
    if (explicitTz) {
        setUserTimezone(userId, explicitTz);
        return explicitTz;
    }
    if (hasUserTimezone(userId)) {
        return getUserTimezone(userId);
    }
    const { data } = await supabase.from('users').select('timezone').eq('user_id', userId).single();
    const tz = (data?.timezone as string | undefined) || 'UTC';
    setUserTimezone(userId, tz);
    return tz;
}

export function localDateDaysAgo(timeZone: string, days: number): string {
    return getDateFormatter(timeZone).format(new Date(Date.now() - days * 86_400_000));
}

export const addToExistsCache = (userId: string) => {
    if (EXISTS_CACHE.size >= 1000) {
        const iterator = EXISTS_CACHE.keys();
        for (let i = 0; i < 250; i++) {
            const val = iterator.next().value;
            if (val) EXISTS_CACHE.delete(val);
        }
    }
    EXISTS_CACHE.add(userId);
};

export async function notifyStatsMutated(userId: string, options?: { invalidateAnalytics?: boolean }): Promise<void> {
    STATS_CACHE.delete(userId);
    if (options?.invalidateAnalytics) {
        await cacheService.invalidateDashboardAnalytics(userId).catch((e) =>
            logger.warn('Error invalidando analytics KV:', e)
        );
    }
    if (revisionBumpTimers.has(userId)) {
        return;
    }
    const timer = setTimeout(() => {
        revisionBumpTimers.delete(userId);
        void cacheService.bumpStatsRevision(userId).catch((e) =>
            logger.warn('Error bump stats revision:', e)
        );
    }, REVISION_BUMP_DEBOUNCE_MS);
    revisionBumpTimers.set(userId, timer);
}

export async function ensureStatsRow(userId: string): Promise<void> {
    if (EXISTS_CACHE.has(userId)) return;

    const defaultRow = DEFAULT_STAT_FIELDS.reduce(
        (acc, f) => {
            acc[f] = 0;
            return acc;
        },
        {} as Record<string, number>
    );

    const { error } = await supabase
        .from('user_stats')
        .upsert(
            { user_id: userId, ...defaultRow },
            { onConflict: 'user_id', ignoreDuplicates: true }
        );

    if (!error) addToExistsCache(userId);
}