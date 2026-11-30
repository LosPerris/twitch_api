import axios from 'axios';
import { getTimePhraseBetween } from '../../core/utils/time';
import { TwitchApiError } from '../../core/errors/AppError';
import { logger } from '../../core/utils/logger';
import { apiClient, getHeaders } from './twitchClient';
import { timedCall } from '../../core/utils/timing';
import { getUserId } from './twitchUserInfo';
import { validateToken } from './twitchTokenValidation';
import { helixHttpStatus } from './twitchHelixHelpers';

export type FollowAgeResult = {
    text: string;
    timePhrase: string;
    followDateMs?: number;
};

const followageError = (text: string): FollowAgeResult => ({
    text,
    timePhrase: 'error'
});

const FOLLOWAGE_PERMISSION_MSG = (channel: string) =>
    `No se puede consultar el follow en "${channel}". Debes ser el dueño o moderador del canal (API key de esa cuenta). Si eres el dueño, cierra sesión y vuelve a entrar en el panel para actualizar permisos.`;

async function resolveFollowageLoginId(
    login: string,
    token: string,
    label: 'canal' | 'usuario'
): Promise<string | FollowAgeResult> {
    try {
        // IDs frescos: evita KV stale que apunte a otro broadcaster_id.
        return await getUserId(login, token, { skipCache: true });
    } catch (error) {
        const status = helixHttpStatus(error);
        // 401 → dejar subir para que withTwitchAuth renueve el token OAuth.
        if (status === 401) throw error;

        if (status === 404 || (error instanceof TwitchApiError && error.statusCode === 404)) {
            return followageError(
                label === 'canal'
                    ? `El canal "${login}" no existe en Twitch. Revisa que el nombre esté bien escrito.`
                    : `El usuario "${login}" no existe en Twitch. Revisa que el nombre esté bien escrito.`
            );
        }
        const mapped = mapFollowageHelixError(error, login, login);
        if (mapped) return mapped;
        throw error;
    }
}

function mapFollowageHelixError(
    error: unknown,
    channel: string,
    _user: string
): FollowAgeResult | null {
    const status = helixHttpStatus(error);

    if (status === 404) {
        const twitchMsg = axios.isAxiosError(error)
            ? (error.response?.data as { message?: string } | undefined)?.message
            : error instanceof TwitchApiError
              ? error.message
              : undefined;
        return followageError(
            twitchMsg || `No se encontró información de follow en ${channel}.`
        );
    }

    // 403 = sin permiso real. 401 no se mapea aquí: debe forzar refresh.
    if (status === 403) {
        return followageError(FOLLOWAGE_PERMISSION_MSG(channel));
    }

    if (status === 503) {
        return followageError('Twitch no está disponible ahora mismo. Intenta en unos segundos.');
    }

    return null;
}

export const getFollowageTexts = (lang: string = 'es') => {
    const l = (lang || 'es').toLowerCase().trim();
    if (l.startsWith('en')) {
        return {
            owner: (u: string) => `${u} is the channel owner.`,
            ownerTime: 'a lifetime',
            notFollowing: (u: string, ch: string) => `${u} does not follow ${ch}.`,
            notFollowingTime: 'does not follow',
            following: (u: string, ch: string, time: string) => `${u} has followed ${ch} for ${time}.`,
            noScopesError: 'Your account lacks the follow permission (moderator:read:followers). Please log out of the panel and log in again accepting all permissions.'
        };
    }
    if (l.startsWith('pt')) {
        return {
            owner: (u: string) => `${u} é o dono do canal.`,
            ownerTime: 'a vida toda',
            notFollowing: (u: string, ch: string) => `${u} não segue ${ch}.`,
            notFollowingTime: 'não segue',
            following: (u: string, ch: string, time: string) => `${u} está seguindo ${ch} por ${time}.`,
            noScopesError: 'Sua conta não tem a permissão de follows (moderator:read:followers). Saia do painel e entre novamente aceitando todas as permissões.'
        };
    }
    return {
        owner: (u: string) => `${u} es el dueño del canal.`,
        ownerTime: 'toda la vida',
        notFollowing: (u: string, ch: string) => `${u} no sigue a ${ch}.`,
        notFollowingTime: 'no sigue',
        following: (u: string, ch: string, time: string) => `${u} ha seguido a ${ch} por ${time}.`,
        noScopesError: 'Tu cuenta no tiene el permiso de follows (moderator:read:followers). Cierra sesión en el panel y vuelve a entrar aceptando todos los permisos.'
    };
};

export const getFollowAge = async (
    channel: string,
    user: string,
    token: string,
    lang: string = 'es'
): Promise<FollowAgeResult> => {
    if (!token?.trim()) {
        throw new TwitchApiError('Token expirado o inválido.', 401);
    }

    const texts = getFollowageTexts(lang);

    if (channel.trim().toLowerCase() === user.trim().toLowerCase()) {
        return {
            text: texts.owner(user),
            timePhrase: texts.ownerTime
        };
    }

    try {
        const channelLookup = timedCall('followage:resolveChannelId', () =>
            resolveFollowageLoginId(channel, token, 'canal')
        );
        // Siempre se observa: si el canal no existe no queremos un rechazo suelto del lookup paralelo.
        const userSettled = timedCall('followage:resolveUserId', () =>
            resolveFollowageLoginId(user, token, 'usuario')
        ).then(
            (value) => ({ ok: true as const, value }),
            (error: unknown) => ({ ok: false as const, error })
        );

        let channelId: string | FollowAgeResult;
        try {
            [channelId] = await channelLookup;
        } catch (error) {
            void userSettled;
            throw error;
        }
        if (typeof channelId !== 'string') {
            void userSettled;
            return channelId;
        }

        const userResult = await userSettled;
        if (!userResult.ok) throw userResult.error;
        const [userId] = userResult.value;
        if (typeof userId !== 'string') return userId;

        if (channelId === userId) {
            return {
                text: texts.owner(user),
                timePhrase: texts.ownerTime
            };
        }

        const headers = getHeaders(token);
        const [followRes] = await timedCall('followage:helixFollowers', () =>
            apiClient.get('https://api.twitch.tv/helix/channels/followers', {
                headers,
                params: {
                    broadcaster_id: channelId,
                    user_id: userId
                }
            })
        );

        const follows = Array.isArray(followRes.data?.data) ? followRes.data.data : [];
        if (follows.length === 0) {
            const totalRaw = followRes.data?.total;
            const total =
                typeof totalRaw === 'number' && Number.isFinite(totalRaw) ? totalRaw : null;

            let tokenUserId: string | undefined;
            let tokenLogin: string | undefined;
            try {
                const validation = await validateToken(token);
                if (validation === null) {
                    throw new TwitchApiError('Token expirado o inválido.', 401);
                }
                tokenUserId = validation.user_id;
                tokenLogin = validation.login;
                if (!validation.scopes?.includes('moderator:read:followers')) {
                    return followageError(texts.noScopesError);
                }
            } catch (valErr) {
                if (helixHttpStatus(valErr) === 401) throw valErr;
                logger.warn('Followage: no se pudo validar token para diagnóstico', valErr);
            }

            const isBroadcasterToken =
                tokenUserId && (tokenUserId === channelId || tokenLogin?.toLowerCase() === channel.toLowerCase());
            if (isBroadcasterToken && total === 0) {
                logger.warn('Followage: broadcaster token con total 0 → usuario no sigue', {
                    channel,
                    user,
                    channelId,
                    userId
                });
                return {
                    text: texts.notFollowing(user, channel),
                    timePhrase: texts.notFollowingTime
                };
            }

            if (total === 0) {
                return {
                    text: texts.notFollowing(user, channel),
                    timePhrase: texts.notFollowingTime
                };
            }

            try {
                const probe = await apiClient.get('https://api.twitch.tv/helix/channels/followers', {
                    headers,
                    params: { broadcaster_id: channelId, first: 1 }
                });
                const probeData = Array.isArray(probe.data?.data) ? probe.data.data : [];
                if (probeData.length > 0) {
                    return {
                        text: texts.notFollowing(user, channel),
                        timePhrase: texts.notFollowingTime
                    };
                }
            } catch (probeErr) {
                if (helixHttpStatus(probeErr) === 401) throw probeErr;
                logger.warn('Followage: probe de permiso falló', probeErr);
            }

            return followageError(FOLLOWAGE_PERMISSION_MSG(channel));
        }

        const followedAt = follows[0]?.followed_at;
        if (!followedAt) {
            return followageError(
                `Twitch no devolvió la fecha de follow de ${user} en ${channel}. Intenta de nuevo.`
            );
        }

        const followDate = new Date(followedAt);
        if (Number.isNaN(followDate.getTime())) {
            return followageError(
                `Twitch devolvió una fecha de follow inválida para ${user} en ${channel}.`
            );
        }

        const timePhrase = getTimePhraseBetween(followDate, new Date(), lang);

        return {
            text: texts.following(user, channel, timePhrase),
            timePhrase,
            followDateMs: followDate.getTime()
        };
    } catch (error: unknown) {
        if (helixHttpStatus(error) === 401) throw error;

        const mapped = mapFollowageHelixError(error, channel, user);
        if (mapped) return mapped;

        logger.error(`getFollowAge(${channel}, ${user})`, error);
        return followageError('No se pudo consultar el followage. Intenta de nuevo en unos segundos.');
    }
};