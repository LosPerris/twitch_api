import type { Response } from 'express';
import { z } from 'zod';
import type { AuthenticatedRequest } from '../../types/twitch';
import { jsonError } from '../../core/utils/jsonResponse';
import { MESSAGES } from '../../core/config/messages';
import {
    isPublicHttpsImageUrl,
    normalizePublicHttpsImageUrl
} from '../../core/utils/validationHelpers';
import { EVENT_ALERT_KINDS } from './eventAlert.types';
import {
    announceFollowMessage,
    announceRaidMessage,
    announceSubscribeMessage,
    disableEventAlert,
    enableEventAlert,
    getEventAlertSubscription,
    publishTestFollow,
    publishTestRaid,
    publishTestSubscribe,
    saveEventAlertConfig
} from './eventAlert.service';

const kindParam = z.enum(EVENT_ALERT_KINDS);

export const eventAlertPutSchema = z.object({
    body: z.object({
        enabled: z.boolean().optional(),
        reactionMode: z.enum(['message', 'image']).optional(),
        messageTemplate: z.string().trim().max(500).optional(),
        imageUrl: z
            .string()
            .trim()
            .max(500)
            .optional()
            .refine((v) => v === undefined || v === '' || isPublicHttpsImageUrl(v), {
                message: 'imageUrl must be a public https URL'
            })
    })
});

function parseKind(raw: string): z.infer<typeof kindParam> | null {
    const parsed = kindParam.safeParse(raw);
    return parsed.success ? parsed.data : null;
}

export const getEventAlertHandler = async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.userId;
    if (!userId) return jsonError(res, 401, MESSAGES.SYSTEM.USER_NOT_FOUND);
    const kind = parseKind(String(req.params.kind || ''));
    if (!kind) return jsonError(res, 400, 'Tipo de alerta no válido.');
    const subscription = await getEventAlertSubscription(userId, kind);
    return res.json({ subscription });
};

export const putEventAlertHandler = async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.userId;
    if (!userId) return jsonError(res, 401, MESSAGES.SYSTEM.USER_NOT_FOUND);
    const kind = parseKind(String(req.params.kind || ''));
    if (!kind) return jsonError(res, 400, 'Tipo de alerta no válido.');

    const body = req.body as {
        enabled?: boolean;
        reactionMode?: 'message' | 'image';
        messageTemplate?: string;
        imageUrl?: string;
    };

    try {
        if (
            body.reactionMode !== undefined ||
            body.messageTemplate !== undefined ||
            body.imageUrl !== undefined
        ) {
            await saveEventAlertConfig(userId, kind, {
                reactionMode: body.reactionMode,
                messageTemplate: body.messageTemplate,
                imageUrl:
                    body.imageUrl !== undefined
                        ? normalizePublicHttpsImageUrl(body.imageUrl)
                        : undefined
            });
        }

        if (body.enabled === true) {
            const { subscription, localOnly } = await enableEventAlert(userId, kind);
            return res.json({
                subscription,
                localOnly,
                message: localOnly
                    ? 'Activado en modo local: EventSub solo funciona con la API pública en HTTPS.'
                    : undefined
            });
        }
        if (body.enabled === false) {
            const subscription = await disableEventAlert(userId, kind);
            return res.json({ subscription, localOnly: false });
        }

        const subscription = await getEventAlertSubscription(userId, kind);
        return res.json({ subscription, localOnly: false });
    } catch (err) {
        const msg = err instanceof Error ? err.message : 'CONFIG_ERROR';
        if (msg === 'EVENTSUB_CREATE_FAILED') {
            return jsonError(
                res,
                403,
                'No se pudo crear la suscripción EventSub. Revisa permisos de Twitch y el callback HTTPS.'
            );
        }
        if (msg === 'KV_UNAVAILABLE') {
            return jsonError(res, 503, 'Almacenamiento temporalmente no disponible.');
        }
        return jsonError(res, 500, 'No se pudo actualizar la alerta.');
    }
};

export const followAlertAnnounceSchema = z.object({
    body: z.object({
        followId: z.string().trim().min(1).max(128),
        message: z.string().trim().min(1).max(500)
    })
});

export const followAlertTestSchema = z.object({
    body: z
        .object({
            userName: z.string().trim().min(1).max(25).optional()
        })
        .optional()
});

export const announceFollowAlertHandler = async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.userId;
    if (!userId) return jsonError(res, 401, MESSAGES.SYSTEM.USER_NOT_FOUND);
    const body = req.body as { followId: string; message: string };
    try {
        const result = await announceFollowMessage({
            userId,
            followId: body.followId,
            message: body.message
        });
        if (result === 'stale') {
            return jsonError(res, 409, 'El follow ya no está disponible para anunciar.');
        }
        if (result === 'rejected') {
            return jsonError(res, 403, 'Mensaje de anuncio no permitido.', {
                code: 'FOLLOW_ANNOUNCE_REJECTED'
            });
        }
        return res.json({ ok: true, result });
    } catch (err) {
        const msg = err instanceof Error ? err.message : 'ANNOUNCE_ERROR';
        if (msg === 'KV_UNAVAILABLE') {
            return jsonError(res, 503, 'Almacenamiento temporalmente no disponible.');
        }
        return jsonError(res, 500, 'No se pudo anunciar el follow en el chat.');
    }
};

export const testFollowAlertHandler = async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.userId;
    if (!userId) return jsonError(res, 401, MESSAGES.SYSTEM.USER_NOT_FOUND);
    const userName =
        (req.body as { userName?: string } | undefined)?.userName?.trim() || 'test';
    try {
        const subscription = await getEventAlertSubscription(userId, 'follow');
        if (!subscription.enabled) {
            return jsonError(res, 409, 'Activa la alerta de follows antes de probar.');
        }
        await publishTestFollow(userId, userName);
        return res.json({ ok: true });
    } catch {
        return jsonError(res, 500, 'No se pudo enviar la prueba de follow.');
    }
};

export const subscribeAlertAnnounceSchema = z.object({
    body: z.object({
        subscribeId: z.string().trim().min(1).max(128),
        message: z.string().trim().min(1).max(500)
    })
});

export const subscribeAlertTestSchema = z.object({
    body: z
        .object({
            userName: z.string().trim().min(1).max(25).optional(),
            subKind: z.enum(['new', 'resub', 'gift']).optional()
        })
        .optional()
});

export const announceSubscribeAlertHandler = async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.userId;
    if (!userId) return jsonError(res, 401, MESSAGES.SYSTEM.USER_NOT_FOUND);
    const body = req.body as { subscribeId: string; message: string };
    try {
        const result = await announceSubscribeMessage({
            userId,
            subscribeId: body.subscribeId,
            message: body.message
        });
        if (result === 'stale') {
            return jsonError(res, 409, 'La suscripción ya no está disponible para anunciar.');
        }
        if (result === 'rejected') {
            return jsonError(res, 403, 'Mensaje de anuncio no permitido.', {
                code: 'SUBSCRIBE_ANNOUNCE_REJECTED'
            });
        }
        return res.json({ ok: true, result });
    } catch (err) {
        const msg = err instanceof Error ? err.message : 'ANNOUNCE_ERROR';
        if (msg === 'KV_UNAVAILABLE') {
            return jsonError(res, 503, 'Almacenamiento temporalmente no disponible.');
        }
        return jsonError(res, 500, 'No se pudo anunciar la suscripción en el chat.');
    }
};

export const testSubscribeAlertHandler = async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.userId;
    if (!userId) return jsonError(res, 401, MESSAGES.SYSTEM.USER_NOT_FOUND);
    const body = (req.body || {}) as { userName?: string; subKind?: 'new' | 'resub' | 'gift' };
    const userName = body.userName?.trim() || 'test';
    const subKind = body.subKind || 'new';
    try {
        const subscription = await getEventAlertSubscription(userId, 'subscribe');
        if (!subscription.enabled) {
            return jsonError(res, 409, 'Activa la alerta de suscripciones antes de probar.');
        }
        await publishTestSubscribe(userId, userName, subKind);
        return res.json({ ok: true });
    } catch {
        return jsonError(res, 500, 'No se pudo enviar la prueba de suscripción.');
    }
};

export const raidAlertAnnounceSchema = z.object({
    body: z.object({
        raidId: z.string().trim().min(1).max(128),
        message: z.string().trim().min(1).max(500)
    })
});

export const raidAlertTestSchema = z.object({
    body: z
        .object({
            userName: z.string().trim().min(1).max(25).optional()
        })
        .optional()
});

export const announceRaidAlertHandler = async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.userId;
    if (!userId) return jsonError(res, 401, MESSAGES.SYSTEM.USER_NOT_FOUND);
    const body = req.body as { raidId: string; message: string };
    try {
        const result = await announceRaidMessage({
            userId,
            raidId: body.raidId,
            message: body.message
        });
        if (result === 'stale') {
            return jsonError(res, 409, 'El raid ya no está disponible para anunciar.');
        }
        if (result === 'rejected') {
            return jsonError(res, 403, 'Mensaje de anuncio no permitido.', {
                code: 'RAID_ANNOUNCE_REJECTED'
            });
        }
        return res.json({ ok: true, result });
    } catch (err) {
        const msg = err instanceof Error ? err.message : 'ANNOUNCE_ERROR';
        if (msg === 'KV_UNAVAILABLE') {
            return jsonError(res, 503, 'Almacenamiento temporalmente no disponible.');
        }
        return jsonError(res, 500, 'No se pudo anunciar el raid en el chat.');
    }
};

export const testRaidAlertHandler = async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.userId;
    if (!userId) return jsonError(res, 401, MESSAGES.SYSTEM.USER_NOT_FOUND);
    const userName =
        (req.body as { userName?: string } | undefined)?.userName?.trim() || 'test';
    try {
        const subscription = await getEventAlertSubscription(userId, 'raid');
        if (!subscription.enabled) {
            return jsonError(res, 409, 'Activa la alerta de raids antes de probar.');
        }
        await publishTestRaid(userId, userName);
        return res.json({ ok: true });
    } catch {
        return jsonError(res, 500, 'No se pudo enviar la prueba de raid.');
    }
};