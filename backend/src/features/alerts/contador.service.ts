import { broadcastOverlayState } from '../../core/overlay/overlayRealtime';
import { logger } from '../../core/utils/logger';
import { CONTADOR_TOOL } from './contador.types';
import {
    getContadorConfig,
    getContadorRuntime,
    saveContadorConfig,
    saveContadorRuntime
} from './contador.store';

function minutesToMs(minutes: number): number {
    return Math.max(0, minutes) * 60_000;
}

export function minutesFromBits(
    bits: number,
    bitsPerChunk: number,
    minutesPerChunk: number
): number {
    if (!Number.isFinite(bits) || bits <= 0) return 0;
    const chunk = Math.max(1, bitsPerChunk);
    const per = Math.max(0, minutesPerChunk);
    return (bits / chunk) * per;
}

async function persistAndBroadcast(
    userId: string,
    state: Awaited<ReturnType<typeof saveContadorRuntime>>
) {
    await broadcastOverlayState(userId, CONTADOR_TOOL, { ...state });
    return state;
}

export async function getContadorState(userId: string) {
    const [config, runtime] = await Promise.all([
        getContadorConfig(userId),
        getContadorRuntime(userId)
    ]);
    return { config, runtime };
}

export async function updateContadorConfig(
    userId: string,
    patch: Parameters<typeof saveContadorConfig>[1]
) {
    return saveContadorConfig(userId, patch);
}

/** Arranca o reanuda: si no hay endsAt, usa baseMinutes desde ahora. */
export async function startContador(userId: string, baseMinutes?: number) {
    const current = await getContadorRuntime(userId);
    const now = Date.now();
    let endsAt = current.endsAt;
    if (!endsAt || endsAt < now) {
        const mins = Math.max(1, Number(baseMinutes) || 60);
        endsAt = now + minutesToMs(mins);
    }
    return persistAndBroadcast(
        userId,
        await saveContadorRuntime(userId, { running: true, endsAt, updatedAt: now })
    );
}

export async function pauseContador(userId: string) {
    const current = await getContadorRuntime(userId);
    if (!current.running || !current.endsAt) {
        return persistAndBroadcast(
            userId,
            await saveContadorRuntime(userId, {
                running: false,
                endsAt: current.endsAt,
                updatedAt: Date.now()
            })
        );
    }
    const remaining = Math.max(0, current.endsAt - Date.now());
    return persistAndBroadcast(
        userId,
        await saveContadorRuntime(userId, {
            running: false,
            endsAt: Date.now() + remaining,
            updatedAt: Date.now()
        })
    );
}

export async function resetContador(userId: string, baseMinutes = 60) {
    const mins = Math.max(0, Number(baseMinutes) || 0);
    const now = Date.now();
    return persistAndBroadcast(
        userId,
        await saveContadorRuntime(userId, {
            running: false,
            endsAt: mins > 0 ? now + minutesToMs(mins) : null,
            updatedAt: now
        })
    );
}

export async function addContadorMinutes(userId: string, minutes: number) {
    const delta = minutesToMs(minutes);
    if (delta === 0) return getContadorRuntime(userId);
    const current = await getContadorRuntime(userId);
    const now = Date.now();
    const base =
        current.endsAt && current.endsAt > now
            ? current.endsAt
            : current.running
              ? now
              : current.endsAt && current.endsAt > 0
                ? Math.max(current.endsAt, now)
                : now;
    const endsAt = base + delta;
    return persistAndBroadcast(
        userId,
        await saveContadorRuntime(userId, {
            running: current.running || true,
            endsAt,
            updatedAt: now
        })
    );
}

export async function removeContadorMinutes(userId: string, minutes: number) {
    const delta = minutesToMs(Math.abs(minutes));
    if (delta === 0) return getContadorRuntime(userId);
    const current = await getContadorRuntime(userId);
    const now = Date.now();
    if (!current.endsAt) {
        return persistAndBroadcast(
            userId,
            await saveContadorRuntime(userId, { ...current, updatedAt: now })
        );
    }
    const endsAt = Math.max(now, current.endsAt - delta);
    return persistAndBroadcast(
        userId,
        await saveContadorRuntime(userId, {
            running: current.running && endsAt > now,
            endsAt,
            updatedAt: now
        })
    );
}

/** Cheer → suma tiempo si cheerEnabled. No crea EventSub propio: reutiliza channel.cheer. */
export async function handleContadorCheer(payload: {
    broadcasterUserId: string;
    bits: number;
}): Promise<'added' | 'disabled' | 'skipped'> {
    try {
        const config = await getContadorConfig(payload.broadcasterUserId);
        if (!config.cheerEnabled) return 'disabled';
        const minutes = minutesFromBits(
            payload.bits,
            config.bitsPerChunk,
            config.minutesPerChunk
        );
        if (minutes <= 0) return 'skipped';
        await addContadorMinutes(payload.broadcasterUserId, minutes);
        return 'added';
    } catch (err) {
        logger.error('contador cheer handler', err);
        throw err;
    }
}
