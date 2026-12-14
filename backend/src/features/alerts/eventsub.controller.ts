import type { Request, Response } from 'express';
import { del as cacheDel, setIfAbsent } from '../../core/database/cacheService';
import { logger } from '../../core/utils/logger';
import { isEventSubTimestampFresh, verifyEventSubSignature } from './bitsRoulette.logic';
import {
    eventSubSecret,
    handleCheerNotification
} from './bitsRoulette.service';
import { revokeBitsAlertSubscription } from './bitsRoulette.store';
import { eventsubTypeToKind } from './eventAlert.logic';
import {
    handleFollowNotification,
    handleRaidNotification,
    handleResubscribeNotification,
    handleSubscribeGiftNotification,
    handleSubscribeNotification
} from './eventAlert.service';
import { revokeEventAlertSubscription } from './eventAlert.store';
import {
    applyTimerFromCheer,
    applyTimerFromGift,
    applyTimerFromSub
} from '../timers/timers.service';

type TwitchHeaders = {
    id?: string;
    timestamp?: string;
    signature?: string;
    messageType?: string;
    subscriptionType?: string;
};

function readTwitchHeaders(req: Request): TwitchHeaders {
    return {
        id: req.header('Twitch-Eventsub-Message-Id') || undefined,
        timestamp: req.header('Twitch-Eventsub-Message-Timestamp') || undefined,
        signature: req.header('Twitch-Eventsub-Message-Signature') || undefined,
        messageType: req.header('Twitch-Eventsub-Message-Type') || undefined,
        subscriptionType: req.header('Twitch-Eventsub-Subscription-Type') || undefined
    };
}

function getRawBody(req: Request): Buffer {
    const anyReq = req as Request & { rawBody?: Buffer };
    if (Buffer.isBuffer(anyReq.rawBody)) return anyReq.rawBody;
    if (Buffer.isBuffer(req.body)) return req.body;
    return Buffer.from(JSON.stringify(req.body ?? {}), 'utf8');
}

/** Más largo que la ventana de 10 min, para que un replay no entre al caducar el dedup. */
const DEDUP_TTL_SEC = 60 * 60;

/** Estados de subscription.status en revocaciones reales de Twitch (cuerpo firmado). */
const EVENTSUB_REVOCATION_STATUSES = new Set([
    'authorization_revoked',
    'user_removed',
    'notification_failures_exceeded',
    'version_removed'
]);

async function claimEventSubMessageId(
    messageId: string,
    res: Response
): Promise<'ok' | 'done'> {
    const claim = await setIfAbsent(dedupKey(messageId), '1', DEDUP_TTL_SEC);
    if (claim === 'exists') {
        res.status(204).end();
        return 'done';
    }
    if (claim === 'unavailable') {
        if (process.env.NODE_ENV === 'production') {
            res.status(503).end();
            return 'done';
        }
        if (!devClaim(messageId)) {
            res.status(204).end();
            return 'done';
        }
    }
    return 'ok';
}

const devSeen = new Map<string, number>();

function devClaim(messageId: string): boolean {
    const now = Date.now();
    for (const [id, exp] of devSeen) {
        if (exp <= now) devSeen.delete(id);
    }
    const exp = devSeen.get(messageId);
    if (exp && exp > now) return false;
    devSeen.set(messageId, now + DEDUP_TTL_SEC * 1000);
    return true;
}

function dedupKey(messageId: string): string {
    return `eventsub:msg:${messageId}`;
}

/** Challenge de verificación: solo ASCII imprimible sin caracteres de markup. */
function sanitizeEventSubChallenge(raw: unknown): string | null {
    if (typeof raw !== 'string') return null;
    if (raw.length < 1 || raw.length > 500) return null;
    if (/[<>"'`\\]/.test(raw)) return null;
    const n = Math.min(raw.length, 500);
    for (let i = 0; i < n; i++) {
        const code = raw.charCodeAt(i);
        if (code < 0x20 || code > 0x7e) return null;
    }
    return raw;
}

export async function twitchEventSubWebhook(req: Request, res: Response) {
    const headers = readTwitchHeaders(req);
    const raw = getRawBody(req);
    const secret = eventSubSecret();

    if (
        !headers.id ||
        !headers.timestamp ||
        !isEventSubTimestampFresh(headers.timestamp) ||
        !verifyEventSubSignature(secret, headers.id, headers.timestamp, raw, headers.signature)
    ) {
        return res.status(403).send('Invalid signature');
    }

    let body: Record<string, unknown>;
    try {
        body = JSON.parse(raw.toString('utf8')) as Record<string, unknown>;
    } catch {
        return res.status(400).send('Bad JSON');
    }

    if (headers.messageType === 'webhook_callback_verification') {
        // Twitch exige devolver el challenge en texto plano. Solo eco seguro (sin markup).
        const challenge = sanitizeEventSubChallenge(body.challenge);
        if (!challenge) return res.status(400).send('Bad challenge');
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        res.setHeader('X-Content-Type-Options', 'nosniff');
        return res.status(200).end(challenge);
    }

    if (headers.messageType === 'revocation') {
        const sub = body.subscription as
            | {
                  status?: string;
                  type?: string;
                  condition?: { broadcaster_user_id?: string };
              }
            | undefined;
        // Message-Type no va en el HMAC: exigir status de revocación firmado en el body
        // (una notification channel.cheer suele traer status=enabled y no debe revocar).
        if (!sub?.status || !EVENTSUB_REVOCATION_STATUSES.has(sub.status)) {
            return res.status(204).end();
        }
        if ((await claimEventSubMessageId(headers.id, res)) === 'done') return;

        const broadcasterUserId = sub.condition?.broadcaster_user_id || '';
        logger.warn('EventSub revocation', {
            type: sub.type,
            status: sub.status,
            broadcasterUserId
        });
        if (broadcasterUserId) {
            try {
                const kind = eventsubTypeToKind(sub.type || '');
                if (kind) {
                    await revokeEventAlertSubscription(broadcasterUserId, kind);
                } else if (sub.type === 'channel.cheer') {
                    await revokeBitsAlertSubscription(broadcasterUserId);
                }
            } catch (err) {
                logger.error('EventSub revocation persist', err);
                await cacheDel(dedupKey(headers.id));
                devSeen.delete(headers.id);
                return res.status(500).end();
            }
        }
        return res.status(204).end();
    }

    if (headers.messageType !== 'notification') {
        return res.status(204).end();
    }

    if ((await claimEventSubMessageId(headers.id, res)) === 'done') return;

    // Preferir type del cuerpo firmado; el header Subscription-Type no está en el HMAC.
    const subType = (body.subscription as { type?: string } | undefined)?.type || '';

    if (subType === 'channel.cheer') {
        const event = (body.event || {}) as {
            bits?: number;
            broadcaster_user_id?: string;
            user_name?: string;
            user_login?: string;
        };
        const bits = Number(event.bits) || 0;
        const broadcasterUserId = String(event.broadcaster_user_id || '');
        if (broadcasterUserId && bits > 0) {
            try {
                await handleCheerNotification({
                    messageId: headers.id,
                    broadcasterUserId,
                    bits,
                    userName: event.user_name || event.user_login
                });
                await applyTimerFromCheer({
                    broadcasterUserId,
                    bits,
                    userName: event.user_name || event.user_login
                });
            } catch (err) {
                logger.error('channel.cheer handler', err);
                await cacheDel(dedupKey(headers.id));
                devSeen.delete(headers.id);
                return res.status(500).end();
            }
        }
    }

    if (subType === 'channel.follow') {
        const event = (body.event || {}) as {
            broadcaster_user_id?: string;
            user_id?: string;
            user_name?: string;
            user_login?: string;
            followed_at?: string;
        };
        const broadcasterUserId = String(event.broadcaster_user_id || '');
        if (broadcasterUserId) {
            try {
                const followedAtMs = event.followed_at
                    ? Date.parse(event.followed_at)
                    : NaN;
                await handleFollowNotification({
                    messageId: headers.id,
                    broadcasterUserId,
                    userId: event.user_id,
                    userName: event.user_name || event.user_login,
                    userLogin: event.user_login || event.user_name,
                    at: Number.isFinite(followedAtMs) ? followedAtMs : Date.now()
                });
            } catch (err) {
                logger.error('channel.follow handler', err);
                await cacheDel(dedupKey(headers.id));
                devSeen.delete(headers.id);
                return res.status(500).end();
            }
        }
    }

    if (subType === 'channel.subscribe') {
        const event = (body.event || {}) as {
            broadcaster_user_id?: string;
            user_id?: string;
            user_name?: string;
            user_login?: string;
            tier?: string;
            is_gift?: boolean;
        };
        const broadcasterUserId = String(event.broadcaster_user_id || '');
        if (broadcasterUserId) {
            try {
                await handleSubscribeNotification({
                    messageId: headers.id,
                    broadcasterUserId,
                    userName: event.user_name || event.user_login,
                    userLogin: event.user_login || event.user_name,
                    userId: event.user_id,
                    tier: event.tier,
                    isGift: Boolean(event.is_gift)
                });
                if (!event.is_gift) {
                    await applyTimerFromSub({
                        broadcasterUserId,
                        tier: event.tier,
                        userName: event.user_name || event.user_login,
                        kind: 'sub'
                    });
                }
            } catch (err) {
                logger.error('channel.subscribe handler', err);
                await cacheDel(dedupKey(headers.id));
                devSeen.delete(headers.id);
                return res.status(500).end();
            }
        }
    }

    if (subType === 'channel.subscription.message') {
        const event = (body.event || {}) as {
            broadcaster_user_id?: string;
            user_id?: string;
            user_name?: string;
            user_login?: string;
            tier?: string;
            cumulative_months?: number;
            streak_months?: number | null;
            duration_months?: number;
            message?: { text?: string };
        };
        const broadcasterUserId = String(event.broadcaster_user_id || '');
        if (broadcasterUserId) {
            try {
                await handleResubscribeNotification({
                    messageId: headers.id,
                    broadcasterUserId,
                    userName: event.user_name || event.user_login,
                    userLogin: event.user_login || event.user_name,
                    userId: event.user_id,
                    tier: event.tier,
                    months: Number(event.cumulative_months) || undefined,
                    streak:
                        event.streak_months == null ? null : Number(event.streak_months) || null,
                    duration: Number(event.duration_months) || undefined,
                    message: event.message?.text
                });
                await applyTimerFromSub({
                    broadcasterUserId,
                    tier: event.tier,
                    userName: event.user_name || event.user_login,
                    kind: 'resub'
                });
            } catch (err) {
                logger.error('channel.subscription.message handler', err);
                await cacheDel(dedupKey(headers.id));
                devSeen.delete(headers.id);
                return res.status(500).end();
            }
        }
    }

    if (subType === 'channel.subscription.gift') {
        const event = (body.event || {}) as {
            broadcaster_user_id?: string;
            user_id?: string;
            user_name?: string;
            user_login?: string;
            tier?: string;
            total?: number;
            cumulative_total?: number | null;
            is_anonymous?: boolean;
        };
        const broadcasterUserId = String(event.broadcaster_user_id || '');
        if (broadcasterUserId) {
            try {
                await handleSubscribeGiftNotification({
                    messageId: headers.id,
                    broadcasterUserId,
                    userName: event.user_name || event.user_login,
                    userLogin: event.user_login || event.user_name,
                    userId: event.user_id,
                    tier: event.tier,
                    gifts: Number(event.total) || undefined,
                    cumulativeGifts:
                        event.cumulative_total == null
                            ? null
                            : Number(event.cumulative_total) || null,
                    isAnonymous: Boolean(event.is_anonymous)
                });
                await applyTimerFromGift({
                    broadcasterUserId,
                    gifts: Number(event.total) || 0,
                    userName: event.is_anonymous
                        ? undefined
                        : event.user_name || event.user_login
                });
            } catch (err) {
                logger.error('channel.subscription.gift handler', err);
                await cacheDel(dedupKey(headers.id));
                devSeen.delete(headers.id);
                return res.status(500).end();
            }
        }
    }

    if (subType === 'channel.raid') {
        const event = (body.event || {}) as {
            to_broadcaster_user_id?: string;
            from_broadcaster_user_id?: string;
            from_broadcaster_user_name?: string;
            from_broadcaster_user_login?: string;
            viewers?: number;
        };
        const broadcasterUserId = String(event.to_broadcaster_user_id || '');
        const viewers = Number(event.viewers) || 0;
        if (broadcasterUserId) {
            try {
                await handleRaidNotification({
                    messageId: headers.id,
                    broadcasterUserId,
                    userName: event.from_broadcaster_user_name || event.from_broadcaster_user_login,
                    userLogin: event.from_broadcaster_user_login || event.from_broadcaster_user_name,
                    userId: event.from_broadcaster_user_id,
                    viewers
                });
            } catch (err) {
                logger.error('channel.raid handler', err);
                await cacheDel(dedupKey(headers.id));
                devSeen.delete(headers.id);
                return res.status(500).end();
            }
        }
    }

    return res.status(204).end();
}
