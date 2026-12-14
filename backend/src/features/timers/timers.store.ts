import { get as cacheGet, setPersistent } from '../../core/database/cacheService';
import { logger } from '../../core/utils/logger';
import {
    DEFAULT_TIMER_RATES,
    type TimerExtensionLogEntry,
    type TimersState
} from './timers.types';
import { clampMinutes, normalizeKeyword, normalizeTimerRates } from './timers.logic';

export function timersStateKey(userId: string): string {
    return `timers:state:${userId}`;
}

export function defaultTimersState(userId: string): TimersState {
    return {
        userId,
        enabled: false,
        running: false,
        endsAt: null,
        pausedRemainingMs: null,
        initialMinutes: 60,
        maxMinutes: 24 * 60,
        rates: { ...DEFAULT_TIMER_RATES },
        addKeyword: 'addtime',
        removeKeyword: 'removetime',
        eventsubIds: [],
        recent: [],
        updatedAt: new Date().toISOString()
    };
}

function normalizeRecent(raw: unknown): TimerExtensionLogEntry[] {
    if (!Array.isArray(raw)) return [];
    const out: TimerExtensionLogEntry[] = [];
    for (const row of raw) {
        if (!row || typeof row !== 'object') continue;
        const r = row as Partial<TimerExtensionLogEntry>;
        if (typeof r.id !== 'string' || typeof r.at !== 'number') continue;
        out.push({
            id: r.id,
            source: (r.source as TimerExtensionLogEntry['source']) || 'manual',
            userName: typeof r.userName === 'string' ? r.userName.slice(0, 25) : undefined,
            secondsAdded: Math.floor(Number(r.secondsAdded)) || 0,
            at: r.at,
            meta: typeof r.meta === 'string' ? r.meta.slice(0, 40) : undefined
        });
        if (out.length >= 30) break;
    }
    return out;
}

export function normalizeTimersState(
    userId: string,
    raw: Partial<TimersState> | null | undefined
): TimersState {
    const base = defaultTimersState(userId);
    if (!raw) return base;
    const eventsubIds = Array.isArray(raw.eventsubIds)
        ? raw.eventsubIds.filter((id): id is string => typeof id === 'string' && id.length > 0)
        : [];
    return {
        userId,
        enabled: raw.enabled === true,
        running: raw.running === true,
        endsAt: typeof raw.endsAt === 'number' && Number.isFinite(raw.endsAt) ? raw.endsAt : null,
        pausedRemainingMs:
            typeof raw.pausedRemainingMs === 'number' && Number.isFinite(raw.pausedRemainingMs)
                ? Math.max(0, raw.pausedRemainingMs)
                : null,
        initialMinutes: clampMinutes(raw.initialMinutes, base.initialMinutes, 7 * 24 * 60),
        maxMinutes: clampMinutes(raw.maxMinutes, base.maxMinutes, 7 * 24 * 60),
        rates: normalizeTimerRates(raw.rates),
        addKeyword: normalizeKeyword(raw.addKeyword, base.addKeyword),
        removeKeyword: normalizeKeyword(raw.removeKeyword, base.removeKeyword),
        eventsubIds,
        recent: normalizeRecent(raw.recent),
        updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : base.updatedAt
    };
}

export async function getTimersState(userId: string): Promise<TimersState> {
    try {
        const raw = await cacheGet(timersStateKey(userId));
        if (!raw || typeof raw !== 'object') return defaultTimersState(userId);
        return normalizeTimersState(userId, raw as Partial<TimersState>);
    } catch (err) {
        logger.error('timers get:', err);
        return defaultTimersState(userId);
    }
}

export async function saveTimersState(
    userId: string,
    patch: Partial<TimersState>
): Promise<TimersState> {
    const current = await getTimersState(userId);
    const next = normalizeTimersState(userId, {
        ...current,
        ...patch,
        userId,
        rates: patch.rates ? { ...current.rates, ...patch.rates } : current.rates,
        recent: patch.recent !== undefined ? patch.recent : current.recent,
        eventsubIds: patch.eventsubIds !== undefined ? patch.eventsubIds : current.eventsubIds,
        updatedAt: new Date().toISOString()
    });
    await setPersistent(timersStateKey(userId), next);
    return next;
}
