import { BITS_SPIN_BANNER_MAX } from '@/features/alerts/lib/bitsRouletteTypes';

export function normalizeSpinBanner(raw: unknown): string {
    const text = String(raw ?? '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, BITS_SPIN_BANNER_MAX);
    return text;
}

export type SpinBannerPart =
    | { type: 'text'; value: string }
    | { type: 'var'; key: 'name' | 'bits'; value: string };

export function parseSpinBannerParts(
    template: string,
    name: string,
    bits: number
): SpinBannerPart[] {
    const safeName = (name || '').trim().slice(0, 25) || '???';
    const safeBits = Number.isFinite(bits) && bits > 0 ? String(Math.floor(bits)) : '?';
    const tpl = normalizeSpinBanner(template);
    const parts: SpinBannerPart[] = [];
    const re = /\{(name|bits)\}/gi;
    let last = 0;
    let match: RegExpExecArray | null;
    while ((match = re.exec(tpl)) !== null) {
        if (match.index > last) {
            parts.push({ type: 'text', value: tpl.slice(last, match.index) });
        }
        const key = match[1].toLowerCase() as 'name' | 'bits';
        parts.push({
            type: 'var',
            key,
            value: key === 'name' ? safeName : safeBits,
        });
        last = match.index + match[0].length;
    }
    if (last < tpl.length) {
        parts.push({ type: 'text', value: tpl.slice(last) });
    }
    if (parts.length === 0) {
        parts.push({ type: 'text', value: tpl });
    }
    return parts;
}

export function formatSpinBanner(
    template: string,
    name: string,
    bits: number
): string {
    return parseSpinBannerParts(template, name, bits)
        .map((part) => part.value)
        .join('');
}

function utf8ToBase64(text: string): string {
    const bytes = new TextEncoder().encode(text);
    let binary = '';
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary);
}

function base64ToUtf8(b64: string): string {
    const binary = atob(b64);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return new TextDecoder().decode(bytes);
}

export function encodeBannerParam(text: string): string {
    const cleaned = normalizeSpinBanner(text);
    const b64 = utf8ToBase64(cleaned);
    return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeBannerParam(raw: string | null): string {
    if (!raw) return '';
    try {
        const padded = raw.replace(/-/g, '+').replace(/_/g, '/');
        return normalizeSpinBanner(base64ToUtf8(padded));
    } catch {
        return normalizeSpinBanner(raw);
    }
}