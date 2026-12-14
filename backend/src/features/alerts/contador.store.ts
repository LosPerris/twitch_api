import { get as cacheGet, setPersistent, setStrict } from '../../core/database/cacheService';
import { CACHE_TTL_MATRIX } from '../../core/config/cacheTtl';
import { logger } from '../../core/utils/logger';
import { overlayStateKey } from '../../core/overlay/keys';
import {
    CONTADOR_TOOL,
    DEFAULT_CONTADOR_CONFIG,
    type ContadorConfig,
    type ContadorRuntimeState
} from './contador.types';

export function contadorConfigKey(userId: string): string {
    return `alerts:contador-config:${userId}`;
}

export function defaultContadorRuntime(): ContadorRuntimeState {
    return { running: false, endsAt: null, updatedAt: Date.now() };
}

export async function getContadorConfig(userId: string): Promise<ContadorConfig> {
    try {
        const raw = await cacheGet(contadorConfigKey(userId));
        if (!raw || typeof raw !== 'object') return DEFAULT_CONTADOR_CONFIG(userId);
        const row = raw as Partial<ContadorConfig>;
        return {
            userId,
            cheerEnabled: Boolean(row.cheerEnabled),
            bitsPerChunk: Math.min(
                100_000,
                Math.max(1, Math.floor(Number(row.bitsPerChunk)) || 100)
            ),
            minutesPerChunk: Math.min(
                1440,
                Math.max(0.1, Number(row.minutesPerChunk) || 1)
            ),
            updatedAt: typeof row.updatedAt === 'string' ? row.updatedAt : undefined
        };
    } catch (err) {
        logger.error('contador config get:', err);
        return DEFAULT_CONTADOR_CONFIG(userId);
    }
}

export async function saveContadorConfig(
    userId: string,
    patch: Partial<Pick<ContadorConfig, 'cheerEnabled' | 'bitsPerChunk' | 'minutesPerChunk'>>
): Promise<ContadorConfig> {
    const current = await getContadorConfig(userId);
    const next: ContadorConfig = {
        ...current,
        cheerEnabled: patch.cheerEnabled ?? current.cheerEnabled,
        bitsPerChunk:
            patch.bitsPerChunk !== undefined
                ? Math.min(100_000, Math.max(1, Math.floor(Number(patch.bitsPerChunk)) || 1))
                : current.bitsPerChunk,
        minutesPerChunk:
            patch.minutesPerChunk !== undefined
                ? Math.min(1440, Math.max(0.1, Number(patch.minutesPerChunk) || 0.1))
                : current.minutesPerChunk,
        updatedAt: new Date().toISOString()
    };
    await setPersistent(contadorConfigKey(userId), next);
    return next;
}

export async function getContadorRuntime(userId: string): Promise<ContadorRuntimeState> {
    try {
        const key = overlayStateKey(userId, CONTADOR_TOOL);
        const raw = await cacheGet(key);
        if (!raw || typeof raw !== 'object') return defaultContadorRuntime();
        const row = raw as Partial<ContadorRuntimeState>;
        return {
            running: Boolean(row.running),
            endsAt:
                typeof row.endsAt === 'number' && Number.isFinite(row.endsAt) ? row.endsAt : null,
            updatedAt:
                typeof row.updatedAt === 'number' && Number.isFinite(row.updatedAt)
                    ? row.updatedAt
                    : Date.now()
        };
    } catch (err) {
        logger.error('contador runtime get:', err);
        return defaultContadorRuntime();
    }
}

export async function saveContadorRuntime(
    userId: string,
    state: ContadorRuntimeState
): Promise<ContadorRuntimeState> {
    const next: ContadorRuntimeState = {
        running: Boolean(state.running),
        endsAt:
            typeof state.endsAt === 'number' && Number.isFinite(state.endsAt) ? state.endsAt : null,
        updatedAt: Date.now()
    };
    await setStrict(
        overlayStateKey(userId, CONTADOR_TOOL),
        next,
        CACHE_TTL_MATRIX.OVERLAY_STATE.default
    );
    return next;
}
