import type { Response } from 'express';
import { z } from 'zod';
import type { AuthenticatedRequest } from '../../types/twitch';
import { jsonError } from '../../core/utils/jsonResponse';
import { MESSAGES } from '../../core/config/messages';
import type { TimerRates } from './timers.types';
import { normalizeTimerRates, remainingMsNow } from './timers.logic';
import { getTimersState } from './timers.store';
import { listTwitchEmotes } from './timers.emotes';
import {
    applyTimerExtension,
    pauseTimers,
    resetTimers,
    setTimersEnabled,
    startTimers,
    updateTimersConfig
} from './timers.service';

export const timersToggleSchema = z.object({
    body: z.object({
        enabled: z.boolean()
    })
});

export const timersConfigSchema = z.object({
    body: z.object({
        initialMinutes: z.number().int().min(1).max(10080).optional(),
        maxMinutes: z.number().int().min(1).max(10080).optional(),
        addKeyword: z.string().trim().min(1).max(32).optional(),
        removeKeyword: z.string().trim().min(1).max(32).optional(),
        rates: z
            .object({
                bitsPerReward: z.number().int().min(1).max(100_000).optional(),
                minutesPerBitsReward: z.number().int().min(1).max(1440).optional(),
                minutesPerSubTier1: z.number().int().min(1).max(1440).optional(),
                minutesPerSubTier2: z.number().int().min(1).max(1440).optional(),
                minutesPerSubTier3: z.number().int().min(1).max(1440).optional(),
                minutesPerGift: z.number().int().min(1).max(1440).optional()
            })
            .optional()
    })
});

export const timersAddTimeSchema = z.object({
    body: z.object({
        minutes: z.number().int().min(-1440).max(1440),
        source: z.enum(['chat', 'manual', 'test']).optional(),
        userName: z.string().trim().max(25).optional()
    })
});

function publicState(state: Awaited<ReturnType<typeof getTimersState>>) {
    return {
        ...state,
        remainingMs: remainingMsNow(state)
    };
}

export const getTimersHandler = async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.userId;
    if (!userId) return jsonError(res, 401, MESSAGES.SYSTEM.USER_NOT_FOUND);
    const state = await getTimersState(userId);
    return res.json({ state: publicState(state) });
};

export const getTimersEmotesHandler = async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.userId;
    const token = req.twitchToken;
    if (!userId || !token) return jsonError(res, 401, MESSAGES.SYSTEM.USER_NOT_FOUND);
    try {
        const { emotes, needsEmoteScope } = await listTwitchEmotes(token, userId);
        return res.json({ emotes, needsEmoteScope });
    } catch {
        return jsonError(res, 502, 'No se pudieron cargar los emotes de Twitch.');
    }
};

export const putTimersEnabledHandler = async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.userId;
    if (!userId) return jsonError(res, 401, MESSAGES.SYSTEM.USER_NOT_FOUND);
    const enabled = Boolean((req.body as { enabled?: boolean })?.enabled);
    try {
        const { state, localOnly } = await setTimersEnabled(userId, enabled);
        return res.json({
            state: publicState(state),
            localOnly,
            message: localOnly
                ? 'Activado en modo local. EventSub (bits/subs reales) requiere API pública.'
                : undefined
        });
    } catch {
        return jsonError(res, 500, 'No se pudo actualizar Timers.');
    }
};

export const putTimersConfigHandler = async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.userId;
    if (!userId) return jsonError(res, 401, MESSAGES.SYSTEM.USER_NOT_FOUND);
    const body = (req.body || {}) as {
        initialMinutes?: number;
        maxMinutes?: number;
        addKeyword?: string;
        removeKeyword?: string;
        rates?: Partial<TimerRates>;
    };
    try {
        const state = await updateTimersConfig(userId, {
            ...body,
            rates: body.rates ? normalizeTimerRates(body.rates) : undefined
        });
        return res.json({ state: publicState(state) });
    } catch {
        return jsonError(res, 500, 'No se pudo guardar la config de Timers.');
    }
};

export const postTimersStartHandler = async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.userId;
    if (!userId) return jsonError(res, 401, MESSAGES.SYSTEM.USER_NOT_FOUND);
    const state = await startTimers(userId);
    return res.json({ state: publicState(state) });
};

export const postTimersPauseHandler = async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.userId;
    if (!userId) return jsonError(res, 401, MESSAGES.SYSTEM.USER_NOT_FOUND);
    const state = await pauseTimers(userId);
    return res.json({ state: publicState(state) });
};

export const postTimersResetHandler = async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.userId;
    if (!userId) return jsonError(res, 401, MESSAGES.SYSTEM.USER_NOT_FOUND);
    const state = await resetTimers(userId);
    return res.json({ state: publicState(state) });
};

export const postTimersAddTimeHandler = async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.userId;
    if (!userId) return jsonError(res, 401, MESSAGES.SYSTEM.USER_NOT_FOUND);
    const body = (req.body || {}) as {
        minutes?: number;
        source?: 'chat' | 'manual' | 'test';
        userName?: string;
    };
    const minutes = Math.floor(Number(body.minutes)) || 0;
    if (minutes === 0) return jsonError(res, 400, 'minutes requerido');
    const result = await applyTimerExtension({
        userId,
        source: body.source || 'manual',
        deltaSeconds: minutes * 60,
        userName: body.userName,
        requireEnabled: true
    });
    if (!result) return jsonError(res, 400, 'Timers no activo');
    return res.json({ state: publicState(result.state), applied: result.applied });
};
