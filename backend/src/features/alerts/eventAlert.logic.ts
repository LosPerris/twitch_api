import type { EventAlertKind } from './eventAlert.types';

export function renderEventAlertMessage(
    template: string,
    vars: { name?: string; viewers?: number; tier?: string }
): string {
    const name = (vars.name || 'alguien').trim().slice(0, 25) || 'alguien';
    const viewers = typeof vars.viewers === 'number' && vars.viewers > 0 ? String(vars.viewers) : '0';
    const tier = (vars.tier || '').trim().slice(0, 12);
    return template
        .replace(/\{name\}/gi, name)
        .replace(/\{viewers\}/gi, viewers)
        .replace(/\{tier\}/gi, tier)
        .trim()
        .slice(0, 500);
}

/**
 * Anuncio de follow en chat: sin comandos Twitch y, si hay nombre del follower,
 * el texto debe mencionarlo (evita spam arbitrario con token overlay filtrado).
 */
export function sanitizeFollowAnnounceMessage(
    message: unknown,
    followerName: unknown
): string | null {
    return sanitizeEventAlertAnnounceMessage(message, followerName);
}

/** Anuncio overlay (follow/sub/raid): sin comandos Twitch; debe mencionar al actor. */
export function sanitizeEventAlertAnnounceMessage(
    message: unknown,
    actorName: unknown
): string | null {
    const text = String(message ?? '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 500);
    if (!text) return null;
    if (/^[/."]/.test(text)) return null;
    const name = String(actorName ?? '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 25);
    if (name && !text.toLowerCase().includes(name.toLowerCase())) return null;
    return text;
}

/** Texto del resub en chat: sin comandos Twitch; longitud acotada. */
export function sanitizeResubChatMessage(message: unknown): string | undefined {
    const text = String(message ?? '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 280);
    if (!text) return undefined;
    if (/^[/."]/.test(text)) return undefined;
    return text;
}

export function eventsubTypeToKind(type: string): EventAlertKind | null {
    if (type === 'channel.follow') return 'follow';
    if (
        type === 'channel.subscribe' ||
        type === 'channel.subscription.message' ||
        type === 'channel.subscription.gift'
    ) {
        return 'subscribe';
    }
    if (type === 'channel.raid') return 'raid';
    return null;
}
