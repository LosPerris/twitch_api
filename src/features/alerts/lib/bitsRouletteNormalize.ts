import {
    BITS_CHEER_MAX_AGE_MS,
    BITS_FONT_FAMILIES,
    BITS_FONT_SIZES,
    BITS_IMAGE_URL_MAX,
    BITS_IMAGE_URLS_MAX,
    BITS_LAYOUT_ALIGNS,
    BITS_MESSAGE_TEMPLATE_MAX,
    BITS_MESSAGE_TEMPLATES_MAX,
    BITS_ROULETTE_OPTIONS_BY_ROLE,
    BITS_ROULETTE_OPTIONS_HARD_MAX,
    BITS_ROULETTE_OPTIONS_MIN,
    BITS_WINNER_HOLD_MAX_SEC,
    BITS_WINNER_HOLD_MIN_SEC,
    DEFAULT_BITS_LAYOUT_OFFSET,
    DEFAULT_BITS_MESSAGE_TEMPLATE,
    DEFAULT_BITS_ROULETTE_URL,
    type BitsFontFamily,
    type BitsFontSize,
    type BitsImagePickMode,
    type BitsLayoutAlign,
    type BitsLayoutOffset,
    type BitsReactionMode,
    type BitsRouletteUrlConfig
} from '@/features/alerts/lib/bitsRouletteTypes';

const HTTPS_IMAGE_PREFIX = 'https://';

export function normalizeWinnerHoldSec(raw: unknown): number {
    const n = Math.floor(Number(raw));
    if (!Number.isFinite(n)) return DEFAULT_BITS_ROULETTE_URL.winnerHoldSec;
    return Math.min(BITS_WINNER_HOLD_MAX_SEC, Math.max(BITS_WINNER_HOLD_MIN_SEC, n));
}

export function normalizeReactionMode(raw: unknown): BitsReactionMode {
    const v = String(raw ?? '')
        .trim()
        .toLowerCase();
    if (v === 'message' || v === 'image') return v;
    return 'roulette';
}

export function normalizeMessageTemplate(raw: unknown): string {
    const text = String(raw ?? '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, BITS_MESSAGE_TEMPLATE_MAX);
    return text || DEFAULT_BITS_MESSAGE_TEMPLATE;
}

export function normalizeOptionalMessage(raw: unknown): string {
    return String(raw ?? '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, BITS_MESSAGE_TEMPLATE_MAX);
}

export function isValidBitsImageUrl(raw: string): boolean {
    const url = raw.trim();
    if (!url.startsWith(HTTPS_IMAGE_PREFIX)) return false;
    if (url.length > BITS_IMAGE_URL_MAX) return false;
    try {
        const parsed = new URL(url);
        return parsed.protocol === 'https:';
    } catch {
        return false;
    }
}

export function normalizeImageUrl(raw: unknown): string {
    const url = String(raw ?? '').trim().slice(0, BITS_IMAGE_URL_MAX);
    return isValidBitsImageUrl(url) ? url : '';
}

export function normalizeImagePickMode(raw: unknown): BitsImagePickMode {
    return String(raw ?? '').trim().toLowerCase() === 'sequential' ? 'sequential' : 'random';
}

export function normalizeImageUrls(raw: unknown, fallbackSingle?: unknown): string[] {
    // `fallbackSingle` solo si la lista está vacía (legacy `img` sin `imgs`).
    const fromList = Array.isArray(raw) ? raw : [];
    const seen = new Set<string>();
    const out: string[] = [];
    for (const item of fromList) {
        const url = normalizeImageUrl(item);
        if (!url || seen.has(url)) continue;
        seen.add(url);
        out.push(url);
        if (out.length >= BITS_IMAGE_URLS_MAX) break;
    }
    if (out.length > 0) return out;
    if (fallbackSingle != null && fallbackSingle !== '') {
        const url = normalizeImageUrl(fallbackSingle);
        if (url) return [url];
    }
    return out;
}

export function resolveBitsImageUrls(config: Pick<BitsRouletteUrlConfig, 'imageUrls' | 'imageUrl'>): string[] {
    return normalizeImageUrls(config.imageUrls, config.imageUrl);
}

export function normalizeMessageTemplates(raw: unknown, fallbackSingle?: unknown): string[] {
    // `fallbackSingle` solo si la lista está vacía (legacy `msg` sin `msgs`).
    const fromList = Array.isArray(raw) ? raw : [];
    const out: string[] = [];
    for (const item of fromList) {
        const text = String(item ?? '')
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, BITS_MESSAGE_TEMPLATE_MAX);
        if (!text) continue;
        out.push(text);
        if (out.length >= BITS_MESSAGE_TEMPLATES_MAX) break;
    }
    if (out.length > 0) return out;
    if (fallbackSingle != null && fallbackSingle !== '') {
        const text = String(fallbackSingle)
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, BITS_MESSAGE_TEMPLATE_MAX);
        if (text) return [text];
    }
    return [DEFAULT_BITS_MESSAGE_TEMPLATE];
}

export function resolveBitsMessageTemplates(
    config: Pick<BitsRouletteUrlConfig, 'messageTemplates' | 'messageTemplate'>
): string[] {
    return normalizeMessageTemplates(config.messageTemplates, config.messageTemplate);
}

const BITS_IMAGE_SEQ_KEY = 'bits_image_seq_idx';
const BITS_MSG_SEQ_KEY = 'bits_msg_seq_idx';

function pickFromList(
    items: string[],
    pickMode: BitsImagePickMode,
    storageKey: string,
    storage: Pick<Storage, 'getItem' | 'setItem'> | null
): string {
    if (items.length === 0) return '';
    if (items.length === 1) return items[0]!;
    if (normalizeImagePickMode(pickMode) === 'sequential' && storage) {
        const raw = Number(storage.getItem(storageKey));
        const idx = Number.isFinite(raw) ? Math.max(0, Math.floor(raw)) % items.length : 0;
        storage.setItem(storageKey, String((idx + 1) % items.length));
        return items[idx]!;
    }
    return items[Math.floor(Math.random() * items.length)]!;
}

export function pickBitsImageUrl(
    config: Pick<BitsRouletteUrlConfig, 'imageUrls' | 'imageUrl' | 'imagePickMode'>,
    storage: Pick<Storage, 'getItem' | 'setItem'> | null = typeof sessionStorage !== 'undefined'
        ? sessionStorage
        : null
): string {
    return pickFromList(resolveBitsImageUrls(config), config.imagePickMode, BITS_IMAGE_SEQ_KEY, storage);
}

export function pickBitsMessageTemplate(
    config: Pick<BitsRouletteUrlConfig, 'messageTemplates' | 'messageTemplate' | 'imagePickMode'>,
    storage: Pick<Storage, 'getItem' | 'setItem'> | null = typeof sessionStorage !== 'undefined'
        ? sessionStorage
        : null
): string {
    return (
        pickFromList(
            resolveBitsMessageTemplates(config),
            config.imagePickMode,
            BITS_MSG_SEQ_KEY,
            storage
        ) || DEFAULT_BITS_MESSAGE_TEMPLATE
    );
}

export function maxBitsRouletteOptionsForRole(role?: string | null): number {
    const key = (role || 'default').toLowerCase();
    return BITS_ROULETTE_OPTIONS_BY_ROLE[key] ?? BITS_ROULETTE_OPTIONS_BY_ROLE.default;
}

export function normalizePrizeOptions(raw: unknown, max = BITS_ROULETTE_OPTIONS_HARD_MAX): string[] {
    const cap = Math.min(
        BITS_ROULETTE_OPTIONS_HARD_MAX,
        Math.max(BITS_ROULETTE_OPTIONS_MIN, Math.floor(max) || BITS_ROULETTE_OPTIONS_HARD_MAX)
    );
    const list = Array.isArray(raw) ? raw : DEFAULT_BITS_ROULETTE_URL.options;
    const cleaned = list
        .map((item) => String(item ?? '').trim())
        .filter((item) => item.length > 0)
        .slice(0, cap);
    return cleaned.length >= BITS_ROULETTE_OPTIONS_MIN
        ? cleaned
        : [...DEFAULT_BITS_ROULETTE_URL.options];
}

export function clampBitsLayoutAxis(raw: unknown, fallback: number): number {
    const n = typeof raw === 'number' ? raw : Number(raw);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(100, Math.max(0, Math.round(n * 10) / 10));
}

export function normalizeLayoutAlign(raw: unknown): BitsLayoutAlign {
    const v = String(raw ?? '').trim().toLowerCase();
    return BITS_LAYOUT_ALIGNS.includes(v as BitsLayoutAlign)
        ? (v as BitsLayoutAlign)
        : DEFAULT_BITS_ROULETTE_URL.layoutAlign;
}

export function normalizeLayoutOffset(
    raw: unknown,
    fallback: BitsLayoutOffset = DEFAULT_BITS_LAYOUT_OFFSET
): BitsLayoutOffset {
    if (!raw || typeof raw !== 'object') return { ...fallback };
    const o = raw as Record<string, unknown>;
    return {
        x: clampBitsLayoutAxis(o.x, fallback.x),
        y: clampBitsLayoutAxis(o.y, fallback.y)
    };
}

export const BITS_ALIGN_TO_OFFSET: Record<BitsLayoutAlign, BitsLayoutOffset> = {
    center: { x: 50, y: 50 },
    tl: { x: 18, y: 18 },
    tr: { x: 82, y: 18 },
    bl: { x: 18, y: 82 },
    br: { x: 82, y: 82 }
};

export function resolveBitsLayoutOffset(
    offsetRaw: unknown,
    alignRaw: unknown = DEFAULT_BITS_ROULETTE_URL.layoutAlign
): BitsLayoutOffset {
    if (offsetRaw && typeof offsetRaw === 'object') {
        return normalizeLayoutOffset(offsetRaw, DEFAULT_BITS_LAYOUT_OFFSET);
    }
    const align = normalizeLayoutAlign(alignRaw);
    return { ...BITS_ALIGN_TO_OFFSET[align] };
}

export function normalizeBitsFontSize(raw: unknown): BitsFontSize {
    const v = String(raw ?? '').trim().toLowerCase();
    return BITS_FONT_SIZES.includes(v as BitsFontSize)
        ? (v as BitsFontSize)
        : DEFAULT_BITS_ROULETTE_URL.fontSize;
}

export function normalizeBitsFontFamily(raw: unknown): BitsFontFamily {
    const v = String(raw ?? '').trim().toLowerCase();
    return BITS_FONT_FAMILIES.includes(v as BitsFontFamily)
        ? (v as BitsFontFamily)
        : DEFAULT_BITS_ROULETTE_URL.fontFamily;
}

export function isCheerFresh(at: number | undefined, now = Date.now()): boolean {
    if (typeof at !== 'number' || !Number.isFinite(at)) return false;
    const age = now - at;
    return age >= -2 * 60 * 1000 && age <= BITS_CHEER_MAX_AGE_MS;
}