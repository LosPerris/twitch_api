export const EVENT_ALERT_KINDS = ['follow', 'subscribe', 'raid'] as const;
export type EventAlertKind = (typeof EVENT_ALERT_KINDS)[number];

export type EventReactionMode = 'message' | 'image';

/** Subtipo unificado en el overlay de suscripciones. */
export type SubscribeSubKind = 'new' | 'resub' | 'gift';

export interface EventAlertSubscription {
    userId: string;
    kind: EventAlertKind;
    enabled: boolean;
    /** Legacy: primer EventSub (o único en follow/raid). */
    eventsubId: string | null;
    /** Todos los EventSub del kind (subscribe usa 3). */
    eventsubIds: string[];
    reactionMode: EventReactionMode;
    messageTemplate: string;
    imageUrl: string;
    updatedAt?: string;
}

export type EventSubMeta = {
    type: string;
    version: string;
    conditionKey: 'broadcaster' | 'raid' | 'follow';
};

/** Un tipo EventSub por kind (follow/raid) o lista (subscribe). */
export const EVENTSUB_TYPES_BY_KIND: Record<EventAlertKind, EventSubMeta[]> = {
    follow: [{ type: 'channel.follow', version: '2', conditionKey: 'follow' }],
    subscribe: [
        { type: 'channel.subscribe', version: '1', conditionKey: 'broadcaster' },
        { type: 'channel.subscription.message', version: '1', conditionKey: 'broadcaster' },
        { type: 'channel.subscription.gift', version: '1', conditionKey: 'broadcaster' }
    ],
    raid: [{ type: 'channel.raid', version: '1', conditionKey: 'raid' }]
};

/** @deprecated prefer EVENTSUB_TYPES_BY_KIND — primer meta del kind. */
export const EVENTSUB_TYPE_BY_KIND: Record<EventAlertKind, EventSubMeta> = {
    follow: EVENTSUB_TYPES_BY_KIND.follow[0]!,
    subscribe: EVENTSUB_TYPES_BY_KIND.subscribe[0]!,
    raid: EVENTSUB_TYPES_BY_KIND.raid[0]!
};
