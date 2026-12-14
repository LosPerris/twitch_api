import { get as cacheGet, setStrict } from '../../core/database/cacheService';
import { CACHE_TTL_MATRIX } from '../../core/config/cacheTtl';
import { CONFIG } from '../../core/config/env';
import { logger } from '../../core/utils/logger';
import { overlayStateKey } from '../../core/overlay/keys';
import {
    createCheerSubscription,
    deleteEventSubSubscription
} from '../alerts/bitsRoulette.service';
import { getBitsAlertSubscription } from '../alerts/bitsRoulette.store';
import { getEventAlertSubscription } from '../alerts/eventAlert.store';
import { enableEventAlert } from '../alerts/eventAlert.service';
import {
    applySecondsToClock,
    remainingMsNow,
    secondsFromBits,
    secondsFromGifts,
    secondsFromSubTier
} from './timers.logic';
import { getTimersState, saveTimersState } from './timers.store';
import {
    TIMERS_TOOL,
    type TimerExtensionLogEntry,
    type TimerExtensionSource,
    type TimersState
} from './timers.types';

export interface TimersOverlayState {
    running: boolean;
    endsAt: number | null;
    remainingMs: number;
    timerEnded: boolean;
    sessionActive: boolean;
    lastExtension: TimerExtensionLogEntry | null;
    updatedAt: number;
}

function pushRecent(
    recent: TimerExtensionLogEntry[],
    entry: TimerExtensionLogEntry
): TimerExtensionLogEntry[] {
    return [entry, ...recent].slice(0, 30);
}

export async function syncTimersOverlay(userId: string, state: TimersState): Promise<void> {
    const remainingMs = remainingMsNow(state);
    const sessionActive = state.running || remainingMs > 0;
    const payload: TimersOverlayState = {
        running: state.running && remainingMs > 0,
        endsAt: state.running ? state.endsAt : null,
        remainingMs,
        timerEnded: !sessionActive,
        sessionActive,
        lastExtension: state.recent[0] || null,
        updatedAt: Date.now()
    };
    let prev: Record<string, unknown> = {};
    try {
        const existing = await cacheGet(overlayStateKey(userId, TIMERS_TOOL));
        if (existing && typeof existing === 'object') prev = existing as Record<string, unknown>;
    } catch {
        /* ignore */
    }
    await setStrict(
        overlayStateKey(userId, TIMERS_TOOL),
        { ...prev, ...payload },
        CACHE_TTL_MATRIX.OVERLAY_STATE.default
    );
}

async function deleteOwnedSubs(ids: string[]): Promise<void> {
    for (const id of ids) {
        await deleteEventSubSubscription(id);
    }
}

/**
 * Asegura EventSub cheer (+ subs si faltan).
 * Reutiliza Bit/Sub existentes; solo guarda ids creados por Timers.
 */
export async function ensureTimersEventSubs(userId: string): Promise<{
    eventsubIds: string[];
    localOnly: boolean;
}> {
    const owned: string[] = [];
    let localOnly = false;

    const bits = await getBitsAlertSubscription(userId);
    if (!bits.eventsubId) {
        const cheerId = await createCheerSubscription(userId);
        if (cheerId) owned.push(cheerId);
        else if (CONFIG.NODE_ENV !== 'production') localOnly = true;
    }

    const subAlert = await getEventAlertSubscription(userId, 'subscribe');
    if (subAlert.eventsubIds.length === 0) {
        try {
            // Crea EventSub de sub; los ids quedan en el store de Subs (no borrar al apagar Timers).
            const { localOnly: lo } = await enableEventAlert(userId, 'subscribe');
            if (lo) localOnly = true;
        } catch (err) {
            logger.warn('timers: no se pudo asegurar EventSub sub', err);
            if (CONFIG.NODE_ENV !== 'production') localOnly = true;
        }
    }

    return { eventsubIds: owned, localOnly };
}

export async function setTimersEnabled(
    userId: string,
    enabled: boolean
): Promise<{ state: TimersState; localOnly: boolean }> {
    if (!enabled) {
        const current = await getTimersState(userId);
        await deleteOwnedSubs(current.eventsubIds);
        const rem = remainingMsNow(current);
        const state = await saveTimersState(userId, {
            enabled: false,
            eventsubIds: [],
            running: false,
            endsAt: null,
            pausedRemainingMs: rem > 0 ? rem : current.pausedRemainingMs
        });
        await syncTimersOverlay(userId, state);
        return { state, localOnly: false };
    }

    const { eventsubIds, localOnly } = await ensureTimersEventSubs(userId);
    const state = await saveTimersState(userId, { enabled: true, eventsubIds });
    await syncTimersOverlay(userId, state);
    return { state, localOnly };
}

export async function startTimers(userId: string): Promise<TimersState> {
    const current = await getTimersState(userId);
    const now = Date.now();
    let remaining =
        current.pausedRemainingMs != null && current.pausedRemainingMs > 0
            ? current.pausedRemainingMs
            : current.initialMinutes * 60_000;
    remaining = Math.min(current.maxMinutes * 60_000, Math.max(0, remaining));
    const state = await saveTimersState(userId, {
        running: remaining > 0,
        endsAt: remaining > 0 ? now + remaining : null,
        pausedRemainingMs: remaining > 0 ? null : 0
    });
    await syncTimersOverlay(userId, state);
    return state;
}

export async function pauseTimers(userId: string): Promise<TimersState> {
    const current = await getTimersState(userId);
    const rem = remainingMsNow(current);
    const state = await saveTimersState(userId, {
        running: false,
        endsAt: null,
        pausedRemainingMs: rem
    });
    await syncTimersOverlay(userId, state);
    return state;
}

export async function resetTimers(userId: string): Promise<TimersState> {
    const current = await getTimersState(userId);
    const state = await saveTimersState(userId, {
        running: false,
        endsAt: null,
        pausedRemainingMs: current.initialMinutes * 60_000,
        recent: []
    });
    await syncTimersOverlay(userId, state);
    return state;
}

export async function applyTimerExtension(input: {
    userId: string;
    source: TimerExtensionSource;
    deltaSeconds: number;
    userName?: string;
    meta?: string;
    requireEnabled?: boolean;
}): Promise<{ state: TimersState; applied: number } | null> {
    const current = await getTimersState(input.userId);
    if (input.requireEnabled !== false && !current.enabled) return null;

    if (input.source !== 'manual' && input.source !== 'chat' && input.source !== 'test') {
        if (!current.running && remainingMsNow(current) <= 0) return null;
    }

    const clock = applySecondsToClock({
        running: current.running,
        endsAt: current.endsAt,
        pausedRemainingMs: current.pausedRemainingMs,
        deltaSeconds: input.deltaSeconds,
        maxMinutes: current.maxMinutes
    });

    const entry: TimerExtensionLogEntry = {
        id: `${input.source}-${Date.now()}`,
        source: input.source,
        userName: input.userName?.trim().slice(0, 25),
        secondsAdded: clock.secondsApplied,
        at: Date.now(),
        meta: input.meta
    };
    const state = await saveTimersState(input.userId, {
        running: clock.running,
        endsAt: clock.endsAt,
        pausedRemainingMs: clock.pausedRemainingMs,
        recent: pushRecent(current.recent, entry)
    });
    await syncTimersOverlay(input.userId, state);
    return { state, applied: clock.secondsApplied };
}

export async function applyTimerFromCheer(payload: {
    broadcasterUserId: string;
    bits: number;
    userName?: string;
}): Promise<void> {
    const state = await getTimersState(payload.broadcasterUserId);
    if (!state.enabled) return;
    const seconds = secondsFromBits(payload.bits, state.rates);
    if (seconds <= 0) return;
    await applyTimerExtension({
        userId: payload.broadcasterUserId,
        source: 'bits',
        deltaSeconds: seconds,
        userName: payload.userName,
        meta: `${payload.bits} bits`
    });
}

export async function applyTimerFromSub(payload: {
    broadcasterUserId: string;
    tier?: string;
    userName?: string;
    kind: 'sub' | 'resub';
}): Promise<void> {
    const state = await getTimersState(payload.broadcasterUserId);
    if (!state.enabled) return;
    const seconds = secondsFromSubTier(payload.tier, state.rates);
    if (seconds <= 0) return;
    await applyTimerExtension({
        userId: payload.broadcasterUserId,
        source: payload.kind,
        deltaSeconds: seconds,
        userName: payload.userName,
        meta: `tier ${payload.tier || '1000'}`
    });
}

export async function applyTimerFromGift(payload: {
    broadcasterUserId: string;
    gifts: number;
    userName?: string;
}): Promise<void> {
    const state = await getTimersState(payload.broadcasterUserId);
    if (!state.enabled) return;
    const seconds = secondsFromGifts(payload.gifts, state.rates);
    if (seconds <= 0) return;
    await applyTimerExtension({
        userId: payload.broadcasterUserId,
        source: 'gift',
        deltaSeconds: seconds,
        userName: payload.userName,
        meta: `${payload.gifts} gifts`
    });
}

export async function updateTimersConfig(
    userId: string,
    patch: Partial<
        Pick<
            TimersState,
            'initialMinutes' | 'maxMinutes' | 'rates' | 'addKeyword' | 'removeKeyword'
        >
    >
): Promise<TimersState> {
    const state = await saveTimersState(userId, patch);
    await syncTimersOverlay(userId, state);
    return state;
}
