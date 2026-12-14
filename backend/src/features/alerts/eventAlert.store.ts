import { get as cacheGet, setPersistent } from '../../core/database/cacheService';
import { logger } from '../../core/utils/logger';
import { normalizePublicHttpsImageUrl } from '../../core/utils/validationHelpers';
import type { EventAlertKind, EventAlertSubscription, EventReactionMode } from './eventAlert.types';

export function eventAlertSubKey(userId: string, kind: EventAlertKind): string {
    return `alerts:event-sub:${kind}:${userId}`;
}

const DEFAULT_MESSAGE: Record<EventAlertKind, string> = {
    follow: '¡Gracias por seguir, {name}!',
    subscribe: '¡Nueva suscripción de {name}!',
    raid: '¡Raid de {name} con {viewers} viewers!'
};

function normalizeEventsubIds(
    row: Partial<EventAlertSubscription> & { eventsubId?: string | null }
): string[] {
    const fromArray = Array.isArray(row.eventsubIds)
        ? row.eventsubIds.filter((id): id is string => typeof id === 'string' && id.trim().length > 0)
        : [];
    if (fromArray.length > 0) return [...new Set(fromArray)];
    if (typeof row.eventsubId === 'string' && row.eventsubId.trim()) {
        return [row.eventsubId.trim()];
    }
    return [];
}

export function defaultEventSubscription(userId: string, kind: EventAlertKind): EventAlertSubscription {
    return {
        userId,
        kind,
        enabled: false,
        eventsubId: null,
        eventsubIds: [],
        reactionMode: 'message',
        messageTemplate: DEFAULT_MESSAGE[kind],
        imageUrl: ''
    };
}

export async function getEventAlertSubscription(
    userId: string,
    kind: EventAlertKind
): Promise<EventAlertSubscription> {
    try {
        const raw = await cacheGet(eventAlertSubKey(userId, kind));
        if (!raw || typeof raw !== 'object') return defaultEventSubscription(userId, kind);
        const row = raw as Partial<EventAlertSubscription>;
        const eventsubIds = normalizeEventsubIds(row);
        return {
            userId,
            kind,
            enabled: Boolean(row.enabled),
            eventsubId: eventsubIds[0] ?? null,
            eventsubIds,
            reactionMode: row.reactionMode === 'image' ? 'image' : 'message',
            messageTemplate:
                typeof row.messageTemplate === 'string' && row.messageTemplate.trim()
                    ? row.messageTemplate.trim().slice(0, 500)
                    : DEFAULT_MESSAGE[kind],
            imageUrl: normalizePublicHttpsImageUrl(row.imageUrl),
            updatedAt: typeof row.updatedAt === 'string' ? row.updatedAt : undefined
        };
    } catch (err) {
        logger.error('event alert sub get:', err);
        return defaultEventSubscription(userId, kind);
    }
}

export async function saveEventAlertSubscription(
    userId: string,
    kind: EventAlertKind,
    patch: {
        enabled?: boolean;
        eventsubId?: string | null;
        eventsubIds?: string[] | null;
        reactionMode?: EventReactionMode;
        messageTemplate?: string;
        imageUrl?: string;
    }
): Promise<EventAlertSubscription> {
    const current = await getEventAlertSubscription(userId, kind);
    let eventsubIds = current.eventsubIds;
    if (patch.eventsubIds !== undefined) {
        eventsubIds = normalizeEventsubIds({ eventsubIds: patch.eventsubIds ?? [] });
    } else if (patch.eventsubId !== undefined) {
        eventsubIds =
            patch.eventsubId === null || patch.eventsubId === ''
                ? []
                : normalizeEventsubIds({ eventsubId: patch.eventsubId });
    }
    const next: EventAlertSubscription = {
        ...current,
        enabled: patch.enabled ?? current.enabled,
        eventsubIds,
        eventsubId: eventsubIds[0] ?? null,
        reactionMode: patch.reactionMode ?? current.reactionMode,
        messageTemplate:
            patch.messageTemplate !== undefined
                ? patch.messageTemplate.trim().slice(0, 500) || DEFAULT_MESSAGE[kind]
                : current.messageTemplate,
        imageUrl:
            patch.imageUrl !== undefined
                ? normalizePublicHttpsImageUrl(patch.imageUrl)
                : current.imageUrl,
        updatedAt: new Date().toISOString()
    };
    await setPersistent(eventAlertSubKey(userId, kind), next);
    return next;
}

export async function revokeEventAlertSubscription(
    userId: string,
    kind: EventAlertKind
): Promise<void> {
    await saveEventAlertSubscription(userId, kind, {
        enabled: false,
        eventsubId: null,
        eventsubIds: []
    });
}
