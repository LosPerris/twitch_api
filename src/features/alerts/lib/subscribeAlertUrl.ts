import { readAlertChrome, writeAlertChrome } from '@/features/alerts/lib/alertChrome';
import { normalizeConfettiSound } from '@/features/alerts/lib/bitsConfettiSound';
import {
    isValidBitsImageUrl,
    normalizeBitsFontFamily,
    normalizeBitsFontSize,
    normalizeImagePickMode,
    normalizeImageUrls,
    normalizeLayoutAlign,
    normalizeOptionalMessage,
    resolveBitsLayoutOffset
} from '@/features/alerts/lib/bitsRouletteNormalize';
import {
    normalizeAlertSoundVolume,
    normalizeBlockedLogins,
    normalizeSubscribeAnim,
    normalizeSubscribeAnimSpeed,
    normalizeSubscribeAvatarShape,
    normalizeSubscribeAvatarSize,
    defaultAvatarOffsetFromText,
    isDefaultSubscribeTextOffset,
    migrateSubscribeLayerOffsets,
    normalizeSubscribeBool,
    normalizeSubscribeCardStyle,
    normalizeSubscribeOverlayColor,
    offsetsNearlyEqual,
    resolveSubscribeLayerOffsets
} from '@/features/alerts/lib/subscribeAlertExtras';
import {
    DEFAULT_SUBSCRIBE_ALERT_URL,
    DEFAULT_SUBSCRIBE_GIFT_TEMPLATE,
    DEFAULT_SUBSCRIBE_MESSAGE_TEMPLATE,
    DEFAULT_SUBSCRIBE_RESUB_TEMPLATE,
    SUBSCRIBE_HOLD_MAX_SEC,
    SUBSCRIBE_HOLD_MIN_SEC,
    SUBSCRIBE_MESSAGE_TEMPLATE_MAX,
    SUBSCRIBE_MESSAGE_TEMPLATES_MAX,
    subscribeTierLabel,
    type SubscribeAlertUrlConfig,
    type SubscribeReactionMode,
    type SubscribeSubKind,
    type SubscribeTierDisplay
} from '@/features/alerts/lib/subscribeAlertTypes';

export type SubscribeMessageVarKey =
    | 'name'
    | 'user'
    | 'tier'
    | 'tier_label'
    | 'months'
    | 'streak'
    | 'duration'
    | 'message'
    | 'gifts'
    | 'cumulative_gifts'
    | 'gift';

export type SubscribeMessagePart =
    | { type: 'text'; value: string }
    | { type: 'var'; key: SubscribeMessageVarKey; value: string };

/** @deprecated alias — use SubscribeMessagePart */
export type SpinBannerPart = SubscribeMessagePart;

export type {
    SubscribeAlertUrlConfig,
    SubscribeAnimMode,
    SubscribeAnimSpeed,
    SubscribeAvatarShape,
    SubscribeAvatarSize,
    SubscribeCardStyle,
    SubscribeOverlayColor,
    SubscribeReactionMode,
    SubscribeSubKind,
    SubscribeTierDisplay
} from '@/features/alerts/lib/subscribeAlertTypes';
export {
    DEFAULT_SUBSCRIBE_ALERT_URL,
    DEFAULT_SUBSCRIBE_GIFT_TEMPLATE,
    DEFAULT_SUBSCRIBE_MESSAGE_TEMPLATE,
    DEFAULT_SUBSCRIBE_RESUB_TEMPLATE,
    SUBSCRIBE_ALERT_PREF,
    SUBSCRIBE_ALERT_PRESETS_PREF,
    SUBSCRIBE_EVENT_MAX_AGE_MS,
    SUBSCRIBE_HOLD_MAX_SEC,
    SUBSCRIBE_HOLD_MIN_SEC,
    SUBSCRIBE_IMAGE_URL_MAX,
    SUBSCRIBE_IMAGE_URLS_MAX,
    SUBSCRIBE_IMAGE_URLS_MIN,
    SUBSCRIBE_MESSAGE_TEMPLATE_MAX,
    SUBSCRIBE_MESSAGE_TEMPLATES_MAX,
    SUBSCRIBE_MESSAGE_TEMPLATES_MIN,
    SUBSCRIBE_PRESETS_MAX,
    SUBSCRIBE_SUB_KINDS,
    SUBSCRIBE_KNOWN_BOTS,
    subscribeTierLabel
} from '@/features/alerts/lib/subscribeAlertTypes';

export {
    isValidBitsImageUrl as isValidSubscribeImageUrl,
    normalizeBitsFontFamily,
    normalizeBitsFontSize,
    normalizeImagePickMode,
    normalizeImageUrls,
    normalizeLayoutAlign,
    normalizeOptionalMessage,
    resolveBitsLayoutOffset as resolveSubscribeLayoutOffset
};

export {
    isSubscribeLoginBlocked,
    normalizeAlertSoundVolume,
    normalizeBlockedLogins,
    normalizeSubscribeAnim,
    normalizeSubscribeAnimSpeed,
    normalizeSubscribeAvatarShape,
    normalizeSubscribeAvatarSize,
    defaultAvatarOffsetFromText,
    subscribeOffsetsForAlign,
    subscribeTextDecorStyle,
    isDefaultSubscribeTextOffset,
    migrateSubscribeLayerOffsets,
    normalizeSubscribeBool,
    normalizeSubscribeCardStyle,
    normalizeSubscribeOverlayColor,
    offsetsNearlyEqual,
    resolveSubscribeLayerOffsets
} from '@/features/alerts/lib/subscribeAlertExtras';

export type { SubscribeLayerId } from '@/features/alerts/lib/subscribeAlertExtras';

function parseFlag(raw: string | null): boolean {
    const v = (raw || '').toLowerCase();
    return v === '1' || v === 'true';
}

function utf8ToBase64(text: string): string {
    if (typeof Buffer !== 'undefined') {
        return Buffer.from(text, 'utf8').toString('base64');
    }
    const bytes = new TextEncoder().encode(text);
    let binary = '';
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary);
}

function base64ToUtf8(b64: string): string {
    if (typeof Buffer !== 'undefined') {
        return Buffer.from(b64, 'base64').toString('utf8');
    }
    const binary = atob(b64);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return new TextDecoder().decode(bytes);
}

function encodeJsonParam(value: unknown): string {
    const b64 = utf8ToBase64(JSON.stringify(value));
    return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function normalizeSubscribeReactionMode(raw: unknown): SubscribeReactionMode {
    return String(raw ?? '').trim().toLowerCase() === 'image' ? 'image' : 'message';
}

export function normalizeSubscribeHoldSec(raw: unknown): number {
    const n = Math.floor(Number(raw));
    if (!Number.isFinite(n)) return DEFAULT_SUBSCRIBE_ALERT_URL.holdSec;
    return Math.min(SUBSCRIBE_HOLD_MAX_SEC, Math.max(SUBSCRIBE_HOLD_MIN_SEC, n));
}

export function normalizeSubscribeMessageTemplate(raw: unknown): string {
    const text = String(raw ?? '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, SUBSCRIBE_MESSAGE_TEMPLATE_MAX);
    return text || DEFAULT_SUBSCRIBE_MESSAGE_TEMPLATE;
}

export function normalizeSubscribeMessageTemplates(
    raw: unknown,
    fallbackSingle?: unknown,
    fallbackDefault = DEFAULT_SUBSCRIBE_MESSAGE_TEMPLATE
): string[] {
    // `fallbackSingle` solo aplica si la lista viene vacía (legacy `msg` sin `msgs`).
    // Concatenarlo siempre duplicaba messageTemplate[0] y “revivía” el 5º slot al guardar/releer.
    const fromList = Array.isArray(raw) ? raw : [];
    const out: string[] = [];
    for (const item of fromList) {
        const text = String(item ?? '')
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, SUBSCRIBE_MESSAGE_TEMPLATE_MAX);
        if (!text) continue;
        out.push(text);
        if (out.length >= SUBSCRIBE_MESSAGE_TEMPLATES_MAX) break;
    }
    if (out.length > 0) return out;
    if (fallbackSingle != null && fallbackSingle !== '') {
        const text = String(fallbackSingle)
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, SUBSCRIBE_MESSAGE_TEMPLATE_MAX);
        if (text) return [text];
    }
    return [fallbackDefault];
}

export function normalizeSubscribeTierDisplay(raw: unknown): SubscribeTierDisplay {
    return String(raw ?? '').trim().toLowerCase() === 'raw' ? 'raw' : 'label';
}

export function normalizeSubscribeSubKind(raw: unknown): SubscribeSubKind {
    const v = String(raw ?? '').trim().toLowerCase();
    if (v === 'resub' || v === 'gift') return v;
    return 'new';
}

export function resolveSubscribeMessageTemplates(
    config: Pick<SubscribeAlertUrlConfig, 'messageTemplates' | 'messageTemplate'>,
    subKind: SubscribeSubKind = 'new'
): string[] {
    if (subKind === 'resub') {
        return normalizeSubscribeMessageTemplates(
            (config as SubscribeAlertUrlConfig).messageTemplatesResub,
            undefined,
            DEFAULT_SUBSCRIBE_RESUB_TEMPLATE
        );
    }
    if (subKind === 'gift') {
        return normalizeSubscribeMessageTemplates(
            (config as SubscribeAlertUrlConfig).messageTemplatesGift,
            undefined,
            DEFAULT_SUBSCRIBE_GIFT_TEMPLATE
        );
    }
    return normalizeSubscribeMessageTemplates(
        config.messageTemplates,
        config.messageTemplate,
        DEFAULT_SUBSCRIBE_MESSAGE_TEMPLATE
    );
}

export function isSubscribeSubKindEnabled(
    config: Pick<SubscribeAlertUrlConfig, 'alertNew' | 'alertResub' | 'alertGift'>,
    subKind: SubscribeSubKind
): boolean {
    if (subKind === 'resub') return config.alertResub !== false;
    if (subKind === 'gift') return config.alertGift !== false;
    return config.alertNew !== false;
}

export const SUBSCRIBE_MESSAGE_VAR_TOKENS: Record<SubscribeSubKind, readonly `{${SubscribeMessageVarKey}}`[]> =
    {
        new: ['{name}', '{user}', '{tier}', '{tier_label}', '{months}', '{gift}'],
        resub: [
            '{name}',
            '{user}',
            '{tier}',
            '{tier_label}',
            '{months}',
            '{streak}',
            '{duration}',
            '{message}',
            '{gift}'
        ],
        gift: [
            '{name}',
            '{user}',
            '{tier}',
            '{tier_label}',
            '{gifts}',
            '{cumulative_gifts}',
            '{gift}'
        ]
    };

export function resolveSubscribeImageUrls(
    config: Pick<SubscribeAlertUrlConfig, 'imageUrls' | 'imageUrl'>
): string[] {
    return normalizeImageUrls(config.imageUrls, config.imageUrl);
}

const SUBSCRIBE_IMAGE_SEQ_KEY = 'subscribe_image_seq_idx';
const SUBSCRIBE_MSG_SEQ_KEY = 'subscribe_msg_seq_idx';

function pickFromList(
    items: string[],
    pickMode: SubscribeAlertUrlConfig['imagePickMode'],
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

export function pickSubscribeImageUrl(
    config: Pick<SubscribeAlertUrlConfig, 'imageUrls' | 'imageUrl' | 'imagePickMode'>,
    storage: Pick<Storage, 'getItem' | 'setItem'> | null = typeof sessionStorage !== 'undefined'
        ? sessionStorage
        : null
): string {
    return pickFromList(resolveSubscribeImageUrls(config), config.imagePickMode, SUBSCRIBE_IMAGE_SEQ_KEY, storage);
}

export function pickSubscribeMessageTemplate(
    config: Pick<
        SubscribeAlertUrlConfig,
        | 'messageTemplates'
        | 'messageTemplate'
        | 'messageTemplatesResub'
        | 'messageTemplatesGift'
        | 'imagePickMode'
    >,
    subKind: SubscribeSubKind = 'new',
    storage: Pick<Storage, 'getItem' | 'setItem'> | null = typeof sessionStorage !== 'undefined'
        ? sessionStorage
        : null
): string {
    const seqKey = `${SUBSCRIBE_MSG_SEQ_KEY}:${subKind}`;
    const fallback =
        subKind === 'resub'
            ? DEFAULT_SUBSCRIBE_RESUB_TEMPLATE
            : subKind === 'gift'
              ? DEFAULT_SUBSCRIBE_GIFT_TEMPLATE
              : DEFAULT_SUBSCRIBE_MESSAGE_TEMPLATE;
    return (
        pickFromList(
            resolveSubscribeMessageTemplates(config, subKind),
            config.imagePickMode,
            seqKey,
            storage
        ) || fallback
    );
}

export type SubscribeMessageVars = {
    name?: string;
    user?: string;
    /** @deprecated alias of `user` — still resolved in templates as `{login}` */
    login?: string;
    tier?: number | string | null;
    tier_label?: string | null;
    months?: number | string | null;
    streak?: number | string | null;
    duration?: number | string | null;
    message?: string | null;
    gifts?: number | string | null;
    cumulative_gifts?: number | string | null;
    gift?: string | null;
};

function numOrQ(raw: number | string | null | undefined): string {
    if (raw == null || raw === '') return '?';
    const n = Number(raw);
    if (Number.isFinite(n)) return String(Math.max(0, Math.floor(n)));
    return String(raw).trim().slice(0, 12) || '?';
}

export function buildSubscribeMessageVars(
    event: {
        userName?: string;
        userLogin?: string;
        tier?: string;
        isGift?: boolean;
        months?: number;
        streak?: number;
        duration?: number;
        message?: string;
        gifts?: number;
        cumulativeGifts?: number;
    },
    tierDisplay: SubscribeTierDisplay = 'label'
): SubscribeMessageVars {
    const tierRaw = (event.tier || '').trim();
    return {
        name: event.userName || event.userLogin || '',
        user: event.userLogin || event.userName || '',
        tier: tierDisplay === 'raw' ? tierRaw || '?' : subscribeTierLabel(tierRaw),
        tier_label: subscribeTierLabel(tierRaw),
        months: event.months,
        streak: event.streak,
        duration: event.duration,
        message: event.message || '',
        gifts: event.gifts,
        cumulative_gifts: event.cumulativeGifts,
        gift: event.isGift ? 'gift' : 'paid'
    };
}

export function parseSubscribeMessageParts(
    template: string,
    vars: SubscribeMessageVars | string
): SubscribeMessagePart[] {
    const v: SubscribeMessageVars = typeof vars === 'string' ? { name: vars } : vars;
    const safeName = (v.name || v.user || v.login || '').trim().slice(0, 25) || '???';
    const safeUser = (v.user || v.login || v.name || '').trim().toLowerCase().slice(0, 25) || '???';
    const tierRaw = v.tier;
    const safeTier =
        tierRaw == null || tierRaw === ''
            ? '?'
            : String(tierRaw).trim().slice(0, 12) || '?';
    const safeTierLabel = (v.tier_label || subscribeTierLabel(v.tier) || '?').trim().slice(0, 16);
    const values: Record<SubscribeMessageVarKey, string> = {
        name: safeName,
        user: safeUser,
        tier: safeTier,
        tier_label: safeTierLabel,
        months: numOrQ(v.months),
        streak: numOrQ(v.streak),
        duration: numOrQ(v.duration),
        message: String(v.message ?? '')
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, 120),
        gifts: numOrQ(v.gifts),
        cumulative_gifts: numOrQ(v.cumulative_gifts),
        gift: (v.gift || 'paid').trim().slice(0, 12) || 'paid'
    };
    const tpl = String(template ?? '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, SUBSCRIBE_MESSAGE_TEMPLATE_MAX);
    const parts: SubscribeMessagePart[] = [];
    const re =
        /\{(name|user|login|tier_label|tier|months|streak|duration|message|gifts|cumulative_gifts|gift)\}/gi;
    let last = 0;
    let match: RegExpExecArray | null;
    while ((match = re.exec(tpl)) !== null) {
        if (match.index > last) {
            parts.push({ type: 'text', value: tpl.slice(last, match.index) });
        }
        const rawKey = match[1]!.toLowerCase();
        const key: SubscribeMessageVarKey =
            rawKey === 'login' ? 'user' : (rawKey as SubscribeMessageVarKey);
        parts.push({ type: 'var', key, value: values[key] });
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

export function formatSubscribeMessage(template: string, vars: SubscribeMessageVars | string): string {
    return parseSubscribeMessageParts(template, vars)
        .map((part) => part.value)
        .join('')
        .replace(/\s+/g, ' ')
        .trim();
}

export function parseSubscribeAlertUrlConfig(search = ''): SubscribeAlertUrlConfig {
    const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
    const cooldownRaw = params.get('cooldown');
    const cooldownSec =
        cooldownRaw == null
            ? DEFAULT_SUBSCRIBE_ALERT_URL.cooldownSec
            : Math.min(3600, Math.max(0, Math.floor(Number(cooldownRaw)) || 0));
    const reactionMode = normalizeSubscribeReactionMode(params.get('mode'));
    let legacyImageUrl = '';
    const imgRaw = params.get('img');
    if (imgRaw) {
        try {
            legacyImageUrl = String(decodeURIComponent(imgRaw)).trim();
        } catch {
            legacyImageUrl = imgRaw;
        }
    }
    let imageUrls: string[] = [];
    const imgsRaw = params.get('imgs');
    if (imgsRaw) {
        try {
            const padded = imgsRaw.replace(/-/g, '+').replace(/_/g, '/');
            const json = base64ToUtf8(padded);
            imageUrls = normalizeImageUrls(JSON.parse(json), legacyImageUrl);
        } catch {
            imageUrls = normalizeImageUrls(imgsRaw.split(/[|,]/), legacyImageUrl);
        }
    } else {
        imageUrls = normalizeImageUrls([], legacyImageUrl);
    }

    let messageTemplate = DEFAULT_SUBSCRIBE_MESSAGE_TEMPLATE;
    let messageTemplates = [DEFAULT_SUBSCRIBE_MESSAGE_TEMPLATE];
    let messageTemplatesResub = [DEFAULT_SUBSCRIBE_RESUB_TEMPLATE];
    let messageTemplatesGift = [DEFAULT_SUBSCRIBE_GIFT_TEMPLATE];
    const msgsRaw = params.get('msgs');
    const msgsResubRaw = params.get('msgsResub');
    const msgsGiftRaw = params.get('msgsGift');
    const msgRaw = params.get('msg');
    if (reactionMode === 'message') {
        if (msgsRaw) {
            try {
                const padded = msgsRaw.replace(/-/g, '+').replace(/_/g, '/');
                const json = base64ToUtf8(padded);
                messageTemplates = normalizeSubscribeMessageTemplates(JSON.parse(json), msgRaw);
            } catch {
                messageTemplates = normalizeSubscribeMessageTemplates([], msgRaw);
            }
        } else {
            messageTemplates = normalizeSubscribeMessageTemplates([], msgRaw);
        }
        messageTemplate = normalizeSubscribeMessageTemplate(messageTemplates[0]);
        if (msgsResubRaw) {
            try {
                const padded = msgsResubRaw.replace(/-/g, '+').replace(/_/g, '/');
                messageTemplatesResub = normalizeSubscribeMessageTemplates(
                    JSON.parse(base64ToUtf8(padded)),
                    undefined,
                    DEFAULT_SUBSCRIBE_RESUB_TEMPLATE
                );
            } catch {
                /* keep default */
            }
        }
        if (msgsGiftRaw) {
            try {
                const padded = msgsGiftRaw.replace(/-/g, '+').replace(/_/g, '/');
                messageTemplatesGift = normalizeSubscribeMessageTemplates(
                    JSON.parse(base64ToUtf8(padded)),
                    undefined,
                    DEFAULT_SUBSCRIBE_GIFT_TEMPLATE
                );
            } catch {
                /* keep default */
            }
        }
    } else if (msgRaw) {
        try {
            messageTemplate = normalizeOptionalMessage(decodeURIComponent(msgRaw));
        } catch {
            messageTemplate = normalizeOptionalMessage(msgRaw);
        }
        messageTemplates = [DEFAULT_SUBSCRIBE_MESSAGE_TEMPLATE];
    } else {
        messageTemplate = '';
    }

    const cardRaw = (params.get('card') || '').toLowerCase();
    let blockedLogins: string[] = [];
    const blockRaw = params.get('block');
    if (blockRaw) {
        try {
            const padded = blockRaw.replace(/-/g, '+').replace(/_/g, '/');
            blockedLogins = normalizeBlockedLogins(JSON.parse(base64ToUtf8(padded)));
        } catch {
            blockedLogins = normalizeBlockedLogins(blockRaw);
        }
    }

    return {
        cooldownSec,
        announceChat:
            params.get('chat') == null
                ? DEFAULT_SUBSCRIBE_ALERT_URL.announceChat
                : parseFlag(params.get('chat')),
        confetti: parseFlag(params.get('confetti')),
        confettiSound: normalizeConfettiSound(params.get('sound')),
        alertSound: normalizeConfettiSound(params.get('alert') ?? DEFAULT_SUBSCRIBE_ALERT_URL.alertSound),
        alertSoundVolume: normalizeAlertSoundVolume(
            params.get('alertVol'),
            DEFAULT_SUBSCRIBE_ALERT_URL.alertSoundVolume
        ),
        ...readAlertChrome(params, normalizeSubscribeCardStyle(cardRaw)),
        holdSec: normalizeSubscribeHoldSec(params.get('hold') || DEFAULT_SUBSCRIBE_ALERT_URL.holdSec),
        reactionMode,
        imageUrl: imageUrls[0] || '',
        imageUrls,
        imagePickMode: normalizeImagePickMode(params.get('imgPick')),
        messageTemplate,
        messageTemplates,
        messageTemplatesResub,
        messageTemplatesGift,
        alertNew: params.get('evNew') == null ? true : parseFlag(params.get('evNew')),
        alertResub: params.get('evResub') == null ? true : parseFlag(params.get('evResub')),
        alertGift: params.get('evGift') == null ? true : parseFlag(params.get('evGift')),
        showTierBadge: params.get('bTier') == null ? true : parseFlag(params.get('bTier')),
        showMonthsBadge: params.get('bMonths') == null ? true : parseFlag(params.get('bMonths')),
        showGiftBadge: params.get('bGift') == null ? true : parseFlag(params.get('bGift')),
        tierDisplay: normalizeSubscribeTierDisplay(params.get('tierDisp')),
        layoutAlign: normalizeLayoutAlign(params.get('align')),
        ...(() => {
            const legacyOx = params.get('ox');
            const legacyOy = params.get('oy');
            const legacy =
                legacyOx != null || legacyOy != null ? { x: legacyOx, y: legacyOy } : null;
            const textRaw =
                params.get('tox') != null || params.get('toy') != null
                    ? { x: params.get('tox') ?? legacyOx, y: params.get('toy') ?? legacyOy }
                    : legacy;
            const avatarRaw =
                params.get('aox') != null || params.get('aoy') != null
                    ? { x: params.get('aox'), y: params.get('aoy') }
                    : null;
            const imageRaw =
                params.get('iox') != null || params.get('ioy') != null
                    ? { x: params.get('iox'), y: params.get('ioy') }
                    : null;
            const layoutOffset = resolveBitsLayoutOffset(legacy ?? textRaw, params.get('align'));
            return migrateSubscribeLayerOffsets({
                layoutAlign: normalizeLayoutAlign(params.get('align')),
                layoutOffset,
                textOffset: textRaw
                    ? resolveBitsLayoutOffset(textRaw, params.get('align'))
                    : undefined,
                avatarOffset: avatarRaw
                    ? resolveBitsLayoutOffset(avatarRaw, params.get('align'))
                    : undefined,
                imageOffset: imageRaw
                    ? resolveBitsLayoutOffset(imageRaw, params.get('align'))
                    : undefined
            });
        })(),
        fontSize: normalizeBitsFontSize(params.get('fs')),
        fontFamily: normalizeBitsFontFamily(params.get('ff')),
        textBold:
            params.get('tb') == null
                ? DEFAULT_SUBSCRIBE_ALERT_URL.textBold
                : normalizeSubscribeBool(params.get('tb'), true),
        textItalic: normalizeSubscribeBool(params.get('ti'), false),
        textUnderline: normalizeSubscribeBool(params.get('tu'), false),
        textUppercase: normalizeSubscribeBool(params.get('tup'), false),
        textShadow: normalizeSubscribeBool(params.get('ts'), false),
        enterAnim: normalizeSubscribeAnim(params.get('enter'), DEFAULT_SUBSCRIBE_ALERT_URL.enterAnim),
        exitAnim: normalizeSubscribeAnim(params.get('exit'), DEFAULT_SUBSCRIBE_ALERT_URL.exitAnim),
        animSpeed: normalizeSubscribeAnimSpeed(params.get('animSpeed')),
        showAvatar: params.get('avatar') == null ? true : parseFlag(params.get('avatar')),
        avatarSize: normalizeSubscribeAvatarSize(params.get('avSize')),
        avatarShape: normalizeSubscribeAvatarShape(params.get('avShape')),
        textColor: normalizeSubscribeOverlayColor(params.get('tc')),
        cardBg: normalizeSubscribeOverlayColor(params.get('cb')),
        ignoreKnownBots: params.get('bots') == null ? true : parseFlag(params.get('bots')),
        blockedLogins
    };
}

export function appendSubscribeAlertParams(rawUrl: string, config: SubscribeAlertUrlConfig): string {
    if (!rawUrl) return '';
    try {
        const urlObj = new URL(
            rawUrl,
            typeof window !== 'undefined' ? window.location.origin : 'http://localhost'
        );
        urlObj.searchParams.set(
            'cooldown',
            String(Math.min(3600, Math.max(0, Math.floor(Number(config.cooldownSec)) || 0)))
        );
        // Default announceChat=true → omitir chat; off debe ser chat=0 (si se borra, el parse lo toma como on).
        if (config.announceChat) urlObj.searchParams.delete('chat');
        else urlObj.searchParams.set('chat', '0');
        if (config.confetti) urlObj.searchParams.set('confetti', '1');
        else urlObj.searchParams.delete('confetti');
        const sound = normalizeConfettiSound(config.confettiSound);
        if (sound !== 'none') urlObj.searchParams.set('sound', sound);
        else urlObj.searchParams.delete('sound');

        const alertSound = normalizeConfettiSound(config.alertSound);
        if (alertSound !== DEFAULT_SUBSCRIBE_ALERT_URL.alertSound) {
            urlObj.searchParams.set('alert', alertSound);
        } else {
            urlObj.searchParams.delete('alert');
        }
        const alertVol = normalizeAlertSoundVolume(config.alertSoundVolume);
        if (alertVol !== DEFAULT_SUBSCRIBE_ALERT_URL.alertSoundVolume) {
            urlObj.searchParams.set('alertVol', String(alertVol));
        } else {
            urlObj.searchParams.delete('alertVol');
        }

        writeAlertChrome(urlObj, {
            cardStyle: config.cardStyle,
            frameShape: config.frameShape,
            borderWidth: config.borderWidth,
            radiusPx: config.radiusPx,
            blurPx: config.blurPx,
            frameOpacity: config.frameOpacity,
            letterSpacing: config.letterSpacing,
            textOpacity: config.textOpacity,
            outlineWidth: config.outlineWidth
        });
        const hold = normalizeSubscribeHoldSec(config.holdSec);
        if (hold !== DEFAULT_SUBSCRIBE_ALERT_URL.holdSec) {
            urlObj.searchParams.set('hold', String(hold));
        } else {
            urlObj.searchParams.delete('hold');
        }

        const mode = normalizeSubscribeReactionMode(config.reactionMode);
        if (mode !== 'message') urlObj.searchParams.set('mode', mode);
        else urlObj.searchParams.delete('mode');

        const imageUrls = resolveSubscribeImageUrls(config);
        if (mode === 'image' && imageUrls.length > 0) {
            urlObj.searchParams.set('imgs', encodeJsonParam(imageUrls));
            urlObj.searchParams.set('img', encodeURIComponent(imageUrls[0]!));
            const pick = normalizeImagePickMode(config.imagePickMode);
            if (pick === 'sequential') urlObj.searchParams.set('imgPick', 'sequential');
            else urlObj.searchParams.delete('imgPick');
        } else {
            urlObj.searchParams.delete('imgs');
            urlObj.searchParams.delete('img');
            if (mode !== 'message') urlObj.searchParams.delete('imgPick');
        }

        if (mode === 'message') {
            const templates = resolveSubscribeMessageTemplates(config, 'new');
            urlObj.searchParams.set('msgs', encodeJsonParam(templates));
            urlObj.searchParams.set(
                'msg',
                encodeURIComponent(normalizeSubscribeMessageTemplate(templates[0] || config.messageTemplate))
            );
            const resub = resolveSubscribeMessageTemplates(config, 'resub');
            const gift = resolveSubscribeMessageTemplates(config, 'gift');
            urlObj.searchParams.set('msgsResub', encodeJsonParam(resub));
            urlObj.searchParams.set('msgsGift', encodeJsonParam(gift));
            const pick = normalizeImagePickMode(config.imagePickMode);
            if (pick === 'sequential') urlObj.searchParams.set('imgPick', 'sequential');
            else urlObj.searchParams.delete('imgPick');
        } else {
            urlObj.searchParams.delete('msgs');
            urlObj.searchParams.delete('msgsResub');
            urlObj.searchParams.delete('msgsGift');
            const caption = normalizeOptionalMessage(config.messageTemplate);
            if (caption) urlObj.searchParams.set('msg', encodeURIComponent(caption));
            else urlObj.searchParams.delete('msg');
        }

        if (config.alertNew === false) urlObj.searchParams.set('evNew', '0');
        else urlObj.searchParams.delete('evNew');
        if (config.alertResub === false) urlObj.searchParams.set('evResub', '0');
        else urlObj.searchParams.delete('evResub');
        if (config.alertGift === false) urlObj.searchParams.set('evGift', '0');
        else urlObj.searchParams.delete('evGift');
        if (config.showTierBadge === false) urlObj.searchParams.set('bTier', '0');
        else urlObj.searchParams.delete('bTier');
        if (config.showMonthsBadge === false) urlObj.searchParams.set('bMonths', '0');
        else urlObj.searchParams.delete('bMonths');
        if (config.showGiftBadge === false) urlObj.searchParams.set('bGift', '0');
        else urlObj.searchParams.delete('bGift');
        if (normalizeSubscribeTierDisplay(config.tierDisplay) === 'raw') {
            urlObj.searchParams.set('tierDisp', 'raw');
        } else {
            urlObj.searchParams.delete('tierDisp');
        }

        const align = normalizeLayoutAlign(config.layoutAlign);
        const layers = resolveSubscribeLayerOffsets(config);
        const fontSize = normalizeBitsFontSize(config.fontSize);
        const fontFamily = normalizeBitsFontFamily(config.fontFamily);
        if (align !== DEFAULT_SUBSCRIBE_ALERT_URL.layoutAlign) {
            urlObj.searchParams.set('align', align);
        } else {
            urlObj.searchParams.delete('align');
        }
        // Legacy ox/oy = text; capas propias tox/toy, aox/aoy, iox/ioy.
        if (!isDefaultSubscribeTextOffset(layers.text)) {
            urlObj.searchParams.set('ox', String(layers.text.x));
            urlObj.searchParams.set('oy', String(layers.text.y));
            urlObj.searchParams.set('tox', String(layers.text.x));
            urlObj.searchParams.set('toy', String(layers.text.y));
        } else {
            urlObj.searchParams.delete('ox');
            urlObj.searchParams.delete('oy');
            urlObj.searchParams.delete('tox');
            urlObj.searchParams.delete('toy');
        }
        const defaultAvatar = defaultAvatarOffsetFromText(layers.text);
        if (!offsetsNearlyEqual(layers.avatar, defaultAvatar)) {
            urlObj.searchParams.set('aox', String(layers.avatar.x));
            urlObj.searchParams.set('aoy', String(layers.avatar.y));
        } else {
            urlObj.searchParams.delete('aox');
            urlObj.searchParams.delete('aoy');
        }
        if (!offsetsNearlyEqual(layers.image, layers.text)) {
            urlObj.searchParams.set('iox', String(layers.image.x));
            urlObj.searchParams.set('ioy', String(layers.image.y));
        } else {
            urlObj.searchParams.delete('iox');
            urlObj.searchParams.delete('ioy');
        }
        if (fontSize !== DEFAULT_SUBSCRIBE_ALERT_URL.fontSize) {
            urlObj.searchParams.set('fs', fontSize);
        } else {
            urlObj.searchParams.delete('fs');
        }
        if (fontFamily !== DEFAULT_SUBSCRIBE_ALERT_URL.fontFamily) {
            urlObj.searchParams.set('ff', fontFamily);
        } else {
            urlObj.searchParams.delete('ff');
        }

        if (config.textBold === false) urlObj.searchParams.set('tb', '0');
        else urlObj.searchParams.delete('tb');
        if (config.textItalic) urlObj.searchParams.set('ti', '1');
        else urlObj.searchParams.delete('ti');
        if (config.textUnderline) urlObj.searchParams.set('tu', '1');
        else urlObj.searchParams.delete('tu');
        if (config.textUppercase) urlObj.searchParams.set('tup', '1');
        else urlObj.searchParams.delete('tup');
        if (config.textShadow) urlObj.searchParams.set('ts', '1');
        else urlObj.searchParams.delete('ts');

        const enter = normalizeSubscribeAnim(config.enterAnim, DEFAULT_SUBSCRIBE_ALERT_URL.enterAnim);
        const exit = normalizeSubscribeAnim(config.exitAnim, DEFAULT_SUBSCRIBE_ALERT_URL.exitAnim);
        const animSpeed = normalizeSubscribeAnimSpeed(config.animSpeed);
        if (enter !== DEFAULT_SUBSCRIBE_ALERT_URL.enterAnim) urlObj.searchParams.set('enter', enter);
        else urlObj.searchParams.delete('enter');
        if (exit !== DEFAULT_SUBSCRIBE_ALERT_URL.exitAnim) urlObj.searchParams.set('exit', exit);
        else urlObj.searchParams.delete('exit');
        if (animSpeed !== DEFAULT_SUBSCRIBE_ALERT_URL.animSpeed) {
            urlObj.searchParams.set('animSpeed', animSpeed);
        } else {
            urlObj.searchParams.delete('animSpeed');
        }

        if (!config.showAvatar) urlObj.searchParams.set('avatar', '0');
        else urlObj.searchParams.delete('avatar');
        const avSize = normalizeSubscribeAvatarSize(config.avatarSize);
        const avShape = normalizeSubscribeAvatarShape(config.avatarShape);
        if (avSize !== DEFAULT_SUBSCRIBE_ALERT_URL.avatarSize) urlObj.searchParams.set('avSize', avSize);
        else urlObj.searchParams.delete('avSize');
        if (avShape !== DEFAULT_SUBSCRIBE_ALERT_URL.avatarShape) {
            urlObj.searchParams.set('avShape', avShape);
        } else {
            urlObj.searchParams.delete('avShape');
        }

        const tc = normalizeSubscribeOverlayColor(config.textColor);
        const cb = normalizeSubscribeOverlayColor(config.cardBg);
        if (tc !== 'auto') urlObj.searchParams.set('tc', tc);
        else urlObj.searchParams.delete('tc');
        if (cb !== 'auto') urlObj.searchParams.set('cb', cb);
        else urlObj.searchParams.delete('cb');

        if (!config.ignoreKnownBots) urlObj.searchParams.set('bots', '0');
        else urlObj.searchParams.delete('bots');
        const blocked = normalizeBlockedLogins(config.blockedLogins);
        if (blocked.length > 0) urlObj.searchParams.set('block', encodeJsonParam(blocked));
        else urlObj.searchParams.delete('block');

        return urlObj.toString();
    } catch {
        return rawUrl;
    }
}
