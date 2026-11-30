import type { Translations } from '@/core/i18n/locales/es';
import type { ActivityLogItem } from './activityLogMeta';
import { sanitizeActivitySecrets } from './activityLogSanitize';

const KNOWN_META_KEYS = [
    'target',
    'title',
    'url',
    'message',
    'question',
    'response',
    'lang',
    'format',
    'mood',
    'hardcore',
    'source',
    'announce',
    'action',
    'clipId',
    'latencyMs',
    'raw_detail'
] as const;

type KnownMetaKey = (typeof KNOWN_META_KEYS)[number];

export type ActivityTechnicalRow = {
    key: string;
    label: string;
    value: string;
    isUrl?: boolean;
    multiline?: boolean;
};

function formatMetaValue(value: unknown): string {
    if (value == null) return '';
    if (typeof value === 'boolean') return value ? 'true' : 'false';
    if (typeof value === 'number') return String(value);
    if (typeof value === 'string') return value;
    try {
        return JSON.stringify(value);
    } catch {
        return String(value);
    }
}

function labelForMetaKey(key: KnownMetaKey | string, iT: Translations['home']['activityInspector']): string {
    switch (key) {
        case 'target':
            return iT.fieldTarget;
        case 'title':
            return iT.fieldTitle;
        case 'url':
            return iT.fieldUrl;
        case 'message':
            return iT.fieldMessage;
        case 'question':
            return iT.fieldQuestion;
        case 'response':
            return iT.fieldResponse;
        case 'lang':
            return iT.fieldLang;
        case 'format':
            return iT.fieldFormat;
        case 'mood':
            return iT.fieldMood;
        case 'hardcore':
            return iT.fieldHardcore;
        case 'source':
            return iT.fieldSource;
        case 'announce':
            return iT.fieldAnnounce;
        case 'action':
            return iT.fieldAction;
        case 'clipId':
            return iT.fieldClipId;
        case 'latencyMs':
            return iT.fieldLatency;
        case 'raw_detail':
            return iT.fieldRawDetail;
        default:
            return key;
    }
}

/** Filas técnicas para el inspector (sin repetir fecha/hora/usuario/resumen). */
export function buildActivityTechnicalRows(
    item: ActivityLogItem,
    t: Translations
): ActivityTechnicalRow[] {
    const iT = t.home.activityInspector;
    const sanitized = sanitizeActivitySecrets(item) as ActivityLogItem;
    const rows: ActivityTechnicalRow[] = [];

    if (sanitized.type) {
        rows.push({ key: 'type', label: iT.fieldType, value: String(sanitized.type) });
    }
    if (sanitized.timestamp) {
        rows.push({ key: 'timestamp', label: iT.fieldTimestamp, value: String(sanitized.timestamp) });
    }

    const meta = (sanitized.metadata ?? {}) as Record<string, unknown>;
    const seen = new Set<string>();

    for (const key of KNOWN_META_KEYS) {
        if (!(key in meta) || meta[key] == null || meta[key] === '') continue;
        seen.add(key);
        const value =
            key === 'latencyMs' && typeof meta[key] === 'number'
                ? `${meta[key]} ms`
                : formatMetaValue(meta[key]);
        if (!value) continue;
        rows.push({
            key,
            label: labelForMetaKey(key, iT),
            value,
            isUrl: key === 'url' && /^https?:\/\//i.test(value),
            multiline: key === 'response' || key === 'message' || key === 'question' || key === 'raw_detail'
        });
    }

    for (const [key, raw] of Object.entries(meta)) {
        if (seen.has(key) || raw == null || raw === '') continue;
        const value = formatMetaValue(raw);
        if (!value) continue;
        rows.push({
            key,
            label: labelForMetaKey(key, iT),
            value,
            isUrl: key === 'url' && /^https?:\/\//i.test(value),
            multiline: value.length > 80
        });
    }

    return rows;
}