export const EVENT_ALERT_KINDS = ['follow', 'subscribe', 'raid'] as const;
export type EventAlertKind = (typeof EVENT_ALERT_KINDS)[number];

export type EventReactionMode = 'message' | 'image';

export const EVENT_MESSAGE_TEMPLATE_MAX = 500;
export const EVENT_IMAGE_URL_MAX = 500;

const HTTPS_IMAGE_PREFIX = 'https://';

/** Alineado con isValidBitsImageUrl en bitsRouletteUrl (FE). */
export function isValidEventImageUrl(raw: string): boolean {
    const url = raw.trim();
    if (!url.startsWith(HTTPS_IMAGE_PREFIX)) return false;
    if (url.length > EVENT_IMAGE_URL_MAX) return false;
    try {
        const parsed = new URL(url);
        if (parsed.protocol !== 'https:') return false;
        const host = parsed.hostname;
        if (!host || host === 'localhost') return false;
        if (url.includes(' ')) return false;
        return true;
    } catch {
        return false;
    }
}

export function normalizeEventImageUrl(url: string): string {
    const trimmed = url.trim();
    if (!isValidEventImageUrl(trimmed)) return '';
    return trimmed.slice(0, EVENT_IMAGE_URL_MAX);
}

export function normalizeEventMessageTemplate(value: string): string {
    return value.trim().slice(0, EVENT_MESSAGE_TEMPLATE_MAX);
}