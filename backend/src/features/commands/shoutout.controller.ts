import { Response } from 'express';

import * as apiService from '../twitch/twitch.service';
import { MESSAGES } from '../../core/config/messages';
import { AuthenticatedRequest } from '../../types/twitch';
import { safeString } from '../../core/utils/validationHelpers';
import { normalizeLanguage, type SupportedLanguage } from '../../core/utils/time';
import { withTwitchAuth } from '../auth/twitchAuthHelpers';
import { trackRequest } from '../../core/utils/tracking';
import { fillTemplate } from './commandTemplates';
import { timedCall, timedHandler } from '../../core/utils/timing';
import { logger } from '../../core/utils/logger';
import { jsonError } from '../../core/utils/jsonResponse';
import { keepAliveAfterResponse } from '../integrations/nightbotResponse';
import { publishShoutoutOverlay } from './shoutoutOverlay.service';

const SHOUTOUT_HEADLINES: Record<SupportedLanguage, string> = {
    es: MESSAGES.COMMANDS.SHOUTOUT_HEADLINE,
    en: 'Go follow {user}! They were playing {game}',
    pt: 'Vão seguir {user}! Estava jogando {game}'
};

const SHOUTOUT_FAIL: Record<SupportedLanguage, string> = {
    es: 'No se pudo generar el shoutout. Intenta de nuevo.',
    en: 'Could not generate the shoutout. Try again.',
    pt: 'Não foi possível gerar o shoutout. Tente de novo.'
};

export const getShoutout = async (req: AuthenticatedRequest, res: Response) => {
    await timedHandler('shoutout', req, async () => {
        const lang = normalizeLanguage(safeString(req.query.lang));
        const touser = safeString(req.query.touser);
        let sanitizedUser = safeString(req.query.user);
        if (sanitizedUser?.includes('$(') || sanitizedUser?.includes('${')) sanitizedUser = 'Anónimo';

        let overlayToken: string | null = null;
        let overlayGame = 'Just Chatting';
        let overlayGameId = '';

        const result = await trackRequest(
            req.userId,
            {
                type: 'shoutout',
                user: sanitizedUser || 'Anónimo',
                metadata: { target: touser, lang },
                incrementStat: 'so'
            },
            async () => {
                const [apiResult] = await timedCall('shoutout:twitchHelix', () =>
                    withTwitchAuth(
                        req,
                        res,
                        async (token: string) => {
                            overlayToken = token;
                            const [targetUserId] = await timedCall('shoutout:getUserId', () =>
                                apiService.getUserId(touser, token)
                            );
                            const [channelInfo] = await timedCall('shoutout:getChannelInfo', () =>
                                apiService.getChannelInfo(targetUserId, token)
                            );
                            const gameName = channelInfo.game_name || 'Just Chatting';
                            overlayGame = gameName;
                            overlayGameId = channelInfo.game_id || '';
                            const url = `https://twitch.tv/${touser}`;

                            const rawPattern =
                                safeString(req.query.template) || SHOUTOUT_HEADLINES[lang];
                            const message = fillTemplate(rawPattern, {
                                user: touser,
                                game: gameName,
                                url
                            });

                            return message;
                        },
                        'SHOUTOUT'
                    )
                );

                return apiResult;
            },
            req
        );

        if (result) {
            // waitUntil ANTES de res.send — si no, Vercel corta el publish del overlay.
            if (req.userId && overlayToken && touser) {
                keepAliveAfterResponse(
                    publishShoutoutOverlay({
                        userId: req.userId,
                        token: overlayToken,
                        touser,
                        gameName: overlayGame,
                        gameId: overlayGameId
                    }).catch((e) => logger.warn('shoutout overlay background', e))
                );
            }

            res.setHeader('Content-Type', 'text/plain; charset=utf-8');
            res.setHeader('Cache-Control', 'private, no-store, no-cache, must-revalidate');
            res.send(result);
            return;
        }
        if (!res.headersSent) {
            res.setHeader('Content-Type', 'text/plain; charset=utf-8');
            res.setHeader('Cache-Control', 'private, no-store, no-cache, must-revalidate');
            res.send(SHOUTOUT_FAIL[lang]);
        }
    });
};

/** Prueba de overlay desde el panel — espera el publish y devuelve el resultado. */
export const testShoutoutOverlay = async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.userId;
    if (!userId) return jsonError(res, 401, MESSAGES.SYSTEM.USER_NOT_FOUND);

    const touser = safeString((req.body as { touser?: string })?.touser).trim().toLowerCase();
    if (!touser) {
        return jsonError(res, 400, 'Indica un canal (touser) para probar el overlay.', {
            code: 'VALIDATION'
        });
    }

    try {
        const outcome = await withTwitchAuth(
            req,
            res,
            async (token: string) => {
                let gameName = 'Just Chatting';
                let gameId = '';
                try {
                    const targetUserId = await apiService.getUserId(touser, token);
                    const channelInfo = await apiService.getChannelInfo(targetUserId, token);
                    gameName = channelInfo.game_name || gameName;
                    gameId = channelInfo.game_id || '';
                } catch {
                    /* game opcional para el overlay */
                }

                return publishShoutoutOverlay({
                    userId,
                    token,
                    touser,
                    gameName,
                    gameId,
                    skipDedup: true
                });
            },
            'SHOUTOUT'
        );

        if (outcome === undefined || outcome === null) {
            // withTwitchAuth ya respondió error
            return;
        }

        if (outcome === 'disabled') {
            return jsonError(
                res,
                400,
                'Activa el overlay de clip en Overlay antes de probar.',
                { code: 'OVERLAY_DISABLED' }
            );
        }
        if (outcome === 'no_clips') {
            return jsonError(
                res,
                404,
                'Ese canal no tiene clips reproducibles ahora mismo.',
                { code: 'NO_CLIPS' }
            );
        }
        if (outcome === 'error') {
            return jsonError(res, 500, 'No se pudo publicar el clip en el overlay.');
        }

        return res.json({ success: true, status: outcome });
    } catch (e) {
        logger.warn('shoutout overlay test', e);
        if (!res.headersSent) {
            return jsonError(res, 500, 'No se pudo probar el overlay de shoutout.');
        }
    }
};
