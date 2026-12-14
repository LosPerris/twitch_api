import axios from 'axios';
import { CONFIG } from '../../core/config/env';
import { CACHE_TTL_MATRIX } from '../../core/config/cacheTtl';
import {
    get as cacheGet,
    setIfAbsent,
    setStrict
} from '../../core/database/cacheService';
import { logger } from '../../core/utils/logger';
import { getUser } from '../../core/database/userService';
import { overlayStateKey } from '../../core/overlay/keys';
import { broadcastOverlayState } from '../../core/overlay/overlayRealtime';
import { getValidTokenForUser } from '../auth/auth.service';
import { apiClient, getHeaders } from '../twitch/twitchClient';
import {
    getFollowersCountSafe,
    getUserInfo,
    sendChatMessage
} from '../twitch/twitch.service';
import { normalizeTwitchCdnAvatarUrl } from '../../core/utils/validationHelpers';
import {
    sanitizeEventAlertAnnounceMessage,
    sanitizeFollowAnnounceMessage,
    sanitizeResubChatMessage
} from './eventAlert.logic';
import {
    canCreateEventSubWebhook,
    deleteEventSubSubscription,
    eventSubCallbackUrl,
    eventSubSecret
} from './bitsRoulette.service';
import { getTwitchAppToken } from './eventAlert.eventsub';
import type { EventAlertKind, EventSubMeta, SubscribeSubKind } from './eventAlert.types';
import { EVENTSUB_TYPES_BY_KIND } from './eventAlert.types';
import {
    getEventAlertSubscription,
    saveEventAlertSubscription
} from './eventAlert.store';

export { getEventAlertSubscription };

export const FOLLOW_ALERT_TOOL = 'follow-alert';
export const SUBSCRIBE_ALERT_TOOL = 'subscribe-alert';
export const RAID_ALERT_TOOL = 'raid-alert';

export interface FollowAlertEvent {
    id: string;
    userName?: string;
    userLogin?: string;
    userId?: string;
    avatarUrl?: string;
    followerCount?: number;
    at: number;
}

export interface SubscribeAlertEvent {
    id: string;
    subKind: SubscribeSubKind;
    userName?: string;
    userLogin?: string;
    userId?: string;
    avatarUrl?: string;
    tier?: string;
    isGift?: boolean;
    months?: number;
    streak?: number;
    duration?: number;
    message?: string;
    gifts?: number;
    cumulativeGifts?: number;
    isAnonymous?: boolean;
    at: number;
}

export interface RaidAlertEvent {
    id: string;
    userName?: string;
    userLogin?: string;
    userId?: string;
    avatarUrl?: string;
    viewers?: number;
    at: number;
}

type SubAlive = 'alive' | 'dead' | 'unknown';

function subscriptionCondition(
    meta: EventSubMeta,
    broadcasterUserId: string
): Record<string, string> {
    if (meta.conditionKey === 'raid') {
        return { to_broadcaster_user_id: broadcasterUserId };
    }
    if (meta.conditionKey === 'follow') {
        return { broadcaster_user_id: broadcasterUserId, moderator_user_id: broadcasterUserId };
    }
    return { broadcaster_user_id: broadcasterUserId };
}

async function createEventSubForMeta(
    kind: EventAlertKind,
    meta: EventSubMeta,
    broadcasterUserId: string
): Promise<string | null> {
    if (!canCreateEventSubWebhook()) {
        logger.warn('event alert: EventSub omitido (callback no público)', {
            kind,
            type: meta.type,
            callback: eventSubCallbackUrl()
        });
        return null;
    }
    const token = await getTwitchAppToken();
    if (!token) return null;
    const secret = eventSubSecret();
    if (secret.length < 10 || secret.length > 100) {
        logger.error('event alert: EVENTSUB_SECRET debe tener 10–100 caracteres');
        return null;
    }
    try {
        const res = await apiClient.post(
            'https://api.twitch.tv/helix/eventsub/subscriptions',
            {
                type: meta.type,
                version: meta.version,
                condition: subscriptionCondition(meta, broadcasterUserId),
                transport: {
                    method: 'webhook',
                    callback: eventSubCallbackUrl(),
                    secret
                }
            },
            { headers: getHeaders(token) }
        );
        return (res.data?.data?.[0]?.id as string | undefined) ?? null;
    } catch (err) {
        const detail = axios.isAxiosError(err)
            ? (err.response?.data as { message?: string })?.message || err.message
            : err instanceof Error
              ? err.message
              : 'unknown';
        logger.error('event alert: create EventSub', { kind, type: meta.type, detail });
        return null;
    }
}

async function createKindSubscriptions(
    kind: EventAlertKind,
    broadcasterUserId: string
): Promise<string[]> {
    const metas = EVENTSUB_TYPES_BY_KIND[kind];
    const ids: string[] = [];
    for (const meta of metas) {
        const id = await createEventSubForMeta(kind, meta, broadcasterUserId);
        if (id) ids.push(id);
    }
    return ids;
}

async function deleteKindSubscriptions(ids: string[]): Promise<void> {
    for (const id of ids) {
        await deleteEventSubSubscription(id);
    }
}

async function subscriptionAlive(subscriptionId: string): Promise<SubAlive> {
    const token = await getTwitchAppToken();
    if (!token) return 'unknown';
    try {
        const res = await apiClient.get(
            `https://api.twitch.tv/helix/eventsub/subscriptions?id=${encodeURIComponent(subscriptionId)}`,
            { headers: getHeaders(token) }
        );
        const row = (res.data?.data?.[0] || null) as { status?: string } | null;
        if (!row) return 'dead';
        const status = row.status || '';
        if (status === 'enabled' || status === 'webhook_callback_verification_pending') {
            return 'alive';
        }
        return 'dead';
    } catch (err) {
        if (axios.isAxiosError(err) && err.response?.status === 404) return 'dead';
        logger.warn('event alert: no se pudo comprobar EventSub', err);
        return 'unknown';
    }
}

export async function enableEventAlert(
    userId: string,
    kind: EventAlertKind
): Promise<{
    subscription: Awaited<ReturnType<typeof saveEventAlertSubscription>>;
    localOnly: boolean;
}> {
    const current = await getEventAlertSubscription(userId, kind);
    const expected = EVENTSUB_TYPES_BY_KIND[kind].length;
    const existingIds = current.eventsubIds;

    if (existingIds.length > 0) {
        const alives = await Promise.all(existingIds.map((id) => subscriptionAlive(id)));
        const living = existingIds.filter((_, i) => alives[i] !== 'dead');
        const anyUnknown = alives.some((a) => a === 'unknown');
        if (living.length >= expected || (living.length > 0 && anyUnknown)) {
            const subscription = await saveEventAlertSubscription(userId, kind, {
                enabled: true,
                eventsubIds: living.length > 0 ? living : existingIds
            });
            return { subscription, localOnly: false };
        }
        if (living.length > 0 && living.length < expected) {
            // Recrear faltantes: borrar vivos y volver a crear el set completo.
            await deleteKindSubscriptions(living);
        }
    }

    if (!canCreateEventSubWebhook()) {
        const subscription = await saveEventAlertSubscription(userId, kind, {
            enabled: true,
            eventsubIds: []
        });
        return { subscription, localOnly: true };
    }

    const subIds = await createKindSubscriptions(kind, userId);
    if (subIds.length === 0) {
        if (CONFIG.NODE_ENV !== 'production') {
            const subscription = await saveEventAlertSubscription(userId, kind, {
                enabled: true,
                eventsubIds: []
            });
            return { subscription, localOnly: true };
        }
        throw new Error('EVENTSUB_CREATE_FAILED');
    }
    const subscription = await saveEventAlertSubscription(userId, kind, {
        enabled: true,
        eventsubIds: subIds
    });
    return { subscription, localOnly: false };
}

export async function disableEventAlert(userId: string, kind: EventAlertKind) {
    const current = await getEventAlertSubscription(userId, kind);
    await deleteKindSubscriptions(current.eventsubIds);
    return saveEventAlertSubscription(userId, kind, {
        enabled: false,
        eventsubIds: []
    });
}

export async function saveEventAlertConfig(
    userId: string,
    kind: EventAlertKind,
    patch: {
        reactionMode?: 'message' | 'image';
        messageTemplate?: string;
        imageUrl?: string;
    }
) {
    return saveEventAlertSubscription(userId, kind, patch);
}

const ANNOUNCE_TTL_SEC = 60 * 60;
const FOLLOW_PRIVATE_TTL_SEC = 30 * 60;

function followPrivateKey(userId: string): string {
    return `alerts:follow-event:${userId}`;
}

function subscribePrivateKey(userId: string): string {
    return `alerts:subscribe-event:${userId}`;
}

function raidPrivateKey(userId: string): string {
    return `alerts:raid-event:${userId}`;
}

async function announceInChat(userId: string, messageId: string, message: string): Promise<boolean> {
    const claimKey = `alerts:event-announced:${userId}:${messageId}`;
    const claim = await setIfAbsent(claimKey, '1', ANNOUNCE_TTL_SEC);
    if (claim === 'exists') return false;
    if (claim === 'unavailable' && process.env.NODE_ENV === 'production') {
        throw new Error('KV_UNAVAILABLE');
    }

    const user = await getUser(userId);
    if (!user) return false;
    let token: string;
    try {
        token = (await getValidTokenForUser(user)).accessToken;
    } catch (err) {
        logger.warn('event alert: sin token Twitch para chat', err);
        return false;
    }

    try {
        await sendChatMessage(userId, userId, message, token);
        return true;
    } catch (err) {
        logger.error('event alert: sendChatMessage', err);
        throw err;
    }
}

async function enrichFollowEvent(
    broadcasterUserId: string,
    event: FollowAlertEvent
): Promise<FollowAlertEvent> {
    let avatarUrl = event.avatarUrl;
    let resolvedLogin = (event.userLogin || event.userName || '').trim();
    let resolvedUserId = event.userId;
    let followerCount = event.followerCount;

    try {
        const appToken = await getTwitchAppToken();
        const login = resolvedLogin.toLowerCase();
        if (appToken && login) {
            const info = await getUserInfo(login, appToken).catch(() => null);
            if (info) {
                resolvedLogin = info.login || resolvedLogin;
                resolvedUserId = info.id || resolvedUserId;
                avatarUrl =
                    normalizeTwitchCdnAvatarUrl(info.profile_image_url || '') || avatarUrl;
            }
        }
    } catch (err) {
        logger.warn('follow alert: enrich avatar degradado', err);
    }

    try {
        const user = await getUser(broadcasterUserId);
        if (user) {
            const token = (await getValidTokenForUser(user)).accessToken;
            const count = await getFollowersCountSafe(broadcasterUserId, token);
            if (typeof count === 'number') followerCount = count;
        }
    } catch (err) {
        logger.warn('follow alert: follower count degradado', err);
    }

    return {
        ...event,
        userName: (event.userName || resolvedLogin || '').trim().slice(0, 25) || undefined,
        userLogin: resolvedLogin.trim().toLowerCase().slice(0, 25) || undefined,
        userId: resolvedUserId,
        avatarUrl,
        followerCount,
        at: event.at
    };
}

/** Publica el follow para el overlay OBS (la URL del overlay decide mensaje/imagen). */
export async function publishFollowEvent(
    userId: string,
    event: FollowAlertEvent
): Promise<void> {
    const enriched = await enrichFollowEvent(userId, event);
    const key = overlayStateKey(userId, FOLLOW_ALERT_TOOL);
    let prev: Record<string, unknown> = {};
    try {
        const existing = await cacheGet(key);
        if (existing && typeof existing === 'object') prev = existing as Record<string, unknown>;
    } catch {
        /* ignore */
    }
    const publicFollow = {
        id: enriched.id,
        at: enriched.at,
        userName: enriched.userName,
        userLogin: enriched.userLogin,
        userId: enriched.userId,
        avatarUrl: enriched.avatarUrl,
        followerCount: enriched.followerCount
    };
    await setStrict(
        followPrivateKey(userId),
        {
            id: enriched.id,
            userName: enriched.userName,
            userLogin: enriched.userLogin,
            at: enriched.at
        },
        FOLLOW_PRIVATE_TTL_SEC
    );
    const nextState = {
        ...prev,
        lastFollow: publicFollow,
        updatedAt: Date.now()
    };
    await setStrict(key, nextState, CACHE_TTL_MATRIX.OVERLAY_STATE.default);
    await broadcastOverlayState(userId, FOLLOW_ALERT_TOOL, nextState);
}

export async function publishTestFollow(userId: string, userName = 'test'): Promise<void> {
    await publishFollowEvent(userId, {
        id: `test-${Date.now()}`,
        userName,
        userLogin: userName.toLowerCase(),
        at: Date.now()
    });
}

export async function announceFollowMessage(input: {
    userId: string;
    followId: string;
    message: string;
}): Promise<'sent' | 'duplicate' | 'stale' | 'rejected'> {
    const raw = await cacheGet<{
        id?: string;
        userName?: string;
        at?: number;
    }>(followPrivateKey(input.userId));
    if (!raw || raw.id !== input.followId) return 'stale';

    const text = sanitizeFollowAnnounceMessage(input.message, raw.userName);
    if (!text) return 'rejected';

    const sent = await announceInChat(input.userId, input.followId, text);
    return sent ? 'sent' : 'duplicate';
}

export async function handleFollowNotification(payload: {
    messageId: string;
    broadcasterUserId: string;
    userName?: string;
    userLogin?: string;
    userId?: string;
    at?: number;
}): Promise<'published' | 'disabled'> {
    const sub = await getEventAlertSubscription(payload.broadcasterUserId, 'follow');
    if (!sub.enabled) return 'disabled';
    await publishFollowEvent(payload.broadcasterUserId, {
        id: payload.messageId,
        userName: payload.userName,
        userLogin: payload.userLogin,
        userId: payload.userId,
        at: payload.at ?? Date.now()
    });
    return 'published';
}

async function enrichActorAvatar(
    event: { userName?: string; userLogin?: string; userId?: string; avatarUrl?: string }
): Promise<{ userName?: string; userLogin?: string; userId?: string; avatarUrl?: string }> {
    let avatarUrl = event.avatarUrl;
    let resolvedLogin = (event.userLogin || event.userName || '').trim();
    let resolvedUserId = event.userId;
    try {
        const appToken = await getTwitchAppToken();
        const login = resolvedLogin.toLowerCase();
        if (appToken && login) {
            const info = await getUserInfo(login, appToken).catch(() => null);
            if (info) {
                resolvedLogin = info.login || resolvedLogin;
                resolvedUserId = info.id || resolvedUserId;
                avatarUrl =
                    normalizeTwitchCdnAvatarUrl(info.profile_image_url || '') || avatarUrl;
            }
        }
    } catch (err) {
        logger.warn('event alert: enrich avatar degradado', err);
    }
    return {
        userName: (event.userName || resolvedLogin || '').trim().slice(0, 25) || undefined,
        userLogin: resolvedLogin.trim().toLowerCase().slice(0, 25) || undefined,
        userId: resolvedUserId,
        avatarUrl
    };
}

function clampNonNegInt(value: unknown, max = 1_000_000): number | undefined {
    if (typeof value !== 'number' || !Number.isFinite(value)) return undefined;
    return Math.min(max, Math.max(0, Math.floor(value)));
}

export async function publishSubscribeEvent(
    userId: string,
    event: SubscribeAlertEvent
): Promise<void> {
    const actor =
        event.isAnonymous && event.subKind === 'gift'
            ? {
                  userName: 'Anonymous',
                  userLogin: 'anonymous',
                  userId: event.userId,
                  avatarUrl: undefined
              }
            : await enrichActorAvatar(event);
    const enriched: SubscribeAlertEvent = {
        ...event,
        ...actor,
        subKind: event.subKind,
        tier: (event.tier || '').trim().slice(0, 12) || undefined,
        isGift: Boolean(event.isGift),
        months: clampNonNegInt(event.months),
        streak: clampNonNegInt(event.streak),
        duration: clampNonNegInt(event.duration),
        message: sanitizeResubChatMessage(event.message),
        gifts: clampNonNegInt(event.gifts),
        cumulativeGifts: clampNonNegInt(event.cumulativeGifts),
        isAnonymous: Boolean(event.isAnonymous),
        at: event.at
    };
    const key = overlayStateKey(userId, SUBSCRIBE_ALERT_TOOL);
    let prev: Record<string, unknown> = {};
    try {
        const existing = await cacheGet(key);
        if (existing && typeof existing === 'object') prev = existing as Record<string, unknown>;
    } catch {
        /* ignore */
    }
    const publicEvent = {
        id: enriched.id,
        at: enriched.at,
        subKind: enriched.subKind,
        userName: enriched.userName,
        userLogin: enriched.userLogin,
        userId: enriched.userId,
        avatarUrl: enriched.avatarUrl,
        tier: enriched.tier,
        isGift: enriched.isGift,
        months: enriched.months,
        streak: enriched.streak,
        duration: enriched.duration,
        message: enriched.message,
        gifts: enriched.gifts,
        cumulativeGifts: enriched.cumulativeGifts,
        isAnonymous: enriched.isAnonymous
    };
    await setStrict(
        subscribePrivateKey(userId),
        {
            id: enriched.id,
            userName: enriched.userName,
            userLogin: enriched.userLogin,
            at: enriched.at
        },
        FOLLOW_PRIVATE_TTL_SEC
    );
    const nextState = {
        ...prev,
        lastSubscribe: publicEvent,
        updatedAt: Date.now()
    };
    await setStrict(key, nextState, CACHE_TTL_MATRIX.OVERLAY_STATE.default);
    await broadcastOverlayState(userId, SUBSCRIBE_ALERT_TOOL, nextState);
}

export async function publishRaidEvent(userId: string, event: RaidAlertEvent): Promise<void> {
    const actor = await enrichActorAvatar(event);
    const viewers =
        typeof event.viewers === 'number' && Number.isFinite(event.viewers)
            ? Math.max(0, Math.floor(event.viewers))
            : 0;
    const enriched: RaidAlertEvent = {
        ...event,
        ...actor,
        viewers,
        at: event.at
    };
    const key = overlayStateKey(userId, RAID_ALERT_TOOL);
    let prev: Record<string, unknown> = {};
    try {
        const existing = await cacheGet(key);
        if (existing && typeof existing === 'object') prev = existing as Record<string, unknown>;
    } catch {
        /* ignore */
    }
    const publicEvent = {
        id: enriched.id,
        at: enriched.at,
        userName: enriched.userName,
        userLogin: enriched.userLogin,
        userId: enriched.userId,
        avatarUrl: enriched.avatarUrl,
        viewers: enriched.viewers
    };
    await setStrict(
        raidPrivateKey(userId),
        {
            id: enriched.id,
            userName: enriched.userName,
            userLogin: enriched.userLogin,
            at: enriched.at
        },
        FOLLOW_PRIVATE_TTL_SEC
    );
    const nextState = {
        ...prev,
        lastRaid: publicEvent,
        updatedAt: Date.now()
    };
    await setStrict(key, nextState, CACHE_TTL_MATRIX.OVERLAY_STATE.default);
    await broadcastOverlayState(userId, RAID_ALERT_TOOL, nextState);
}

export async function publishTestSubscribe(
    userId: string,
    userName = 'test',
    subKind: SubscribeSubKind = 'new'
): Promise<void> {
    const base = {
        id: `test-${Date.now()}`,
        userName,
        userLogin: userName.toLowerCase(),
        tier: '1000' as string,
        at: Date.now()
    };
    if (subKind === 'gift') {
        await publishSubscribeEvent(userId, {
            ...base,
            subKind: 'gift',
            isGift: true,
            gifts: 5,
            cumulativeGifts: 12,
            isAnonymous: false
        });
        return;
    }
    if (subKind === 'resub') {
        await publishSubscribeEvent(userId, {
            ...base,
            subKind: 'resub',
            isGift: false,
            months: 6,
            streak: 3,
            duration: 1,
            message: '¡Un mes más!'
        });
        return;
    }
    await publishSubscribeEvent(userId, {
        ...base,
        subKind: 'new',
        isGift: false,
        months: 1
    });
}

export async function publishTestRaid(userId: string, userName = 'test'): Promise<void> {
    await publishRaidEvent(userId, {
        id: `test-${Date.now()}`,
        userName,
        userLogin: userName.toLowerCase(),
        viewers: 42,
        at: Date.now()
    });
}

export async function announceSubscribeMessage(input: {
    userId: string;
    subscribeId: string;
    message: string;
}): Promise<'sent' | 'duplicate' | 'stale' | 'rejected'> {
    const raw = await cacheGet<{
        id?: string;
        userName?: string;
        at?: number;
    }>(subscribePrivateKey(input.userId));
    if (!raw || raw.id !== input.subscribeId) return 'stale';
    const text = sanitizeEventAlertAnnounceMessage(input.message, raw.userName);
    if (!text) return 'rejected';
    const sent = await announceInChat(input.userId, input.subscribeId, text);
    return sent ? 'sent' : 'duplicate';
}

export async function announceRaidMessage(input: {
    userId: string;
    raidId: string;
    message: string;
}): Promise<'sent' | 'duplicate' | 'stale' | 'rejected'> {
    const raw = await cacheGet<{
        id?: string;
        userName?: string;
        at?: number;
    }>(raidPrivateKey(input.userId));
    if (!raw || raw.id !== input.raidId) return 'stale';
    const text = sanitizeEventAlertAnnounceMessage(input.message, raw.userName);
    if (!text) return 'rejected';
    const sent = await announceInChat(input.userId, input.raidId, text);
    return sent ? 'sent' : 'duplicate';
}

export async function handleSubscribeNotification(payload: {
    messageId: string;
    broadcasterUserId: string;
    userName?: string;
    userLogin?: string;
    userId?: string;
    tier?: string;
    isGift?: boolean;
}): Promise<'published' | 'disabled' | 'skipped'> {
    if (payload.isGift) return 'skipped';
    const sub = await getEventAlertSubscription(payload.broadcasterUserId, 'subscribe');
    if (!sub.enabled) return 'disabled';
    await publishSubscribeEvent(payload.broadcasterUserId, {
        id: payload.messageId,
        subKind: 'new',
        userName: payload.userName,
        userLogin: payload.userLogin,
        userId: payload.userId,
        tier: payload.tier,
        isGift: false,
        months: 1,
        at: Date.now()
    });
    return 'published';
}

export async function handleResubscribeNotification(payload: {
    messageId: string;
    broadcasterUserId: string;
    userName?: string;
    userLogin?: string;
    userId?: string;
    tier?: string;
    months?: number;
    streak?: number | null;
    duration?: number;
    message?: string;
}): Promise<'published' | 'disabled'> {
    const sub = await getEventAlertSubscription(payload.broadcasterUserId, 'subscribe');
    if (!sub.enabled) return 'disabled';
    await publishSubscribeEvent(payload.broadcasterUserId, {
        id: payload.messageId,
        subKind: 'resub',
        userName: payload.userName,
        userLogin: payload.userLogin,
        userId: payload.userId,
        tier: payload.tier,
        isGift: false,
        months: payload.months,
        streak: payload.streak ?? undefined,
        duration: payload.duration,
        message: payload.message,
        at: Date.now()
    });
    return 'published';
}

export async function handleSubscribeGiftNotification(payload: {
    messageId: string;
    broadcasterUserId: string;
    userName?: string;
    userLogin?: string;
    userId?: string;
    tier?: string;
    gifts?: number;
    cumulativeGifts?: number | null;
    isAnonymous?: boolean;
}): Promise<'published' | 'disabled'> {
    const sub = await getEventAlertSubscription(payload.broadcasterUserId, 'subscribe');
    if (!sub.enabled) return 'disabled';
    const anonymous = Boolean(payload.isAnonymous);
    await publishSubscribeEvent(payload.broadcasterUserId, {
        id: payload.messageId,
        subKind: 'gift',
        userName: anonymous ? 'Anonymous' : payload.userName,
        userLogin: anonymous ? 'anonymous' : payload.userLogin,
        userId: payload.userId,
        tier: payload.tier,
        isGift: true,
        gifts: payload.gifts,
        cumulativeGifts: payload.cumulativeGifts ?? undefined,
        isAnonymous: anonymous,
        at: Date.now()
    });
    return 'published';
}

export async function handleRaidNotification(payload: {
    messageId: string;
    broadcasterUserId: string;
    userName?: string;
    userLogin?: string;
    userId?: string;
    viewers?: number;
}): Promise<'published' | 'disabled'> {
    const sub = await getEventAlertSubscription(payload.broadcasterUserId, 'raid');
    if (!sub.enabled) return 'disabled';
    await publishRaidEvent(payload.broadcasterUserId, {
        id: payload.messageId,
        userName: payload.userName,
        userLogin: payload.userLogin,
        userId: payload.userId,
        viewers: payload.viewers,
        at: Date.now()
    });
    return 'published';
}