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
    normalizeFollowAnim,
    normalizeFollowAnimSpeed,
    normalizeFollowAvatarShape,
    normalizeFollowAvatarSize,
    defaultAvatarOffsetFromText,
    isDefaultFollowTextOffset,
    migrateFollowLayerOffsets,
    normalizeFollowBool,
    normalizeFollowCardStyle,
    resolveFollowChrome,
    normalizeFollowOverlayColor,
    offsetsNearlyEqual,
    resolveFollowLayerOffsets
} from '@/features/alerts/lib/followAlertExtras';
import {
    DEFAULT_FOLLOW_ALERT_URL,
    DEFAULT_FOLLOW_MESSAGE_TEMPLATE,
    FOLLOW_HOLD_MAX_SEC,
    FOLLOW_HOLD_MIN_SEC,
    FOLLOW_MESSAGE_TEMPLATE_MAX,
    FOLLOW_MESSAGE_TEMPLATES_MAX,
    type FollowAlertUrlConfig,
    type FollowReactionMode
} from '@/features/alerts/lib/followAlertTypes';

export type FollowMessageVarKey = 'name' | 'user' | 'count';
export type FollowMessagePart =
    | { type: 'text'; value: string }
    | { type: 'var'; key: FollowMessageVarKey; value: string };

/** @deprecated alias — use FollowMessagePart */
export type SpinBannerPart = FollowMessagePart;

export type {
    FollowAlertUrlConfig,
    FollowAnimMode,
    FollowAnimSpeed,
    FollowAvatarShape,
    FollowAvatarSize,
    FollowCardStyle,
    FollowOverlayColor,
    FollowReactionMode
} from '@/features/alerts/lib/followAlertTypes';
export {
    DEFAULT_FOLLOW_ALERT_URL,
    DEFAULT_FOLLOW_MESSAGE_TEMPLATE,
    FOLLOW_ALERT_PREF,
    FOLLOW_ALERT_PRESETS_PREF,
    FOLLOW_EVENT_MAX_AGE_MS,
    FOLLOW_HOLD_MAX_SEC,
    FOLLOW_HOLD_MIN_SEC,
    FOLLOW_IMAGE_URL_MAX,
    FOLLOW_IMAGE_URLS_MAX,
    FOLLOW_IMAGE_URLS_MIN,
    FOLLOW_MESSAGE_TEMPLATE_MAX,
    FOLLOW_MESSAGE_TEMPLATES_MAX,
    FOLLOW_MESSAGE_TEMPLATES_MIN,
    FOLLOW_PRESETS_MAX,
    FOLLOW_KNOWN_BOTS
} from '@/features/alerts/lib/followAlertTypes';

export {
    isValidBitsImageUrl as isValidFollowImageUrl,
    normalizeBitsFontFamily,
    normalizeBitsFontSize,
    normalizeImagePickMode,
    normalizeImageUrls,
    normalizeLayoutAlign,
    normalizeOptionalMessage,
    resolveBitsLayoutOffset as resolveFollowLayoutOffset
};

export {
    isFollowLoginBlocked,
    normalizeAlertSoundVolume,
    normalizeBlockedLogins,
    normalizeFollowAnim,
    normalizeFollowAnimSpeed,
    normalizeFollowAvatarShape,
    normalizeFollowAvatarSize,
    defaultAvatarOffsetFromText,
    followOffsetsForAlign,
    followTextDecorStyle,
    isDefaultFollowTextOffset,
    migrateFollowLayerOffsets,
    normalizeFollowBool,
    normalizeFollowCardStyle,
    followCardFromChrome,
    normalizeFollowFrameShape,
    resolveFollowChrome,
    normalizeFollowOverlayColor,
    offsetsNearlyEqual,
    resolveFollowLayerOffsets
} from '@/features/alerts/lib/followAlertExtras';

export type { FollowLayerId } from '@/features/alerts/lib/followAlertExtras';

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

export function normalizeFollowReactionMode(raw: unknown): FollowReactionMode {
    return String(raw ?? '').trim().toLowerCase() === 'image' ? 'image' : 'message';
}

export function normalizeFollowHoldSec(raw: unknown): number {
    const n = Math.floor(Number(raw));
    if (!Number.isFinite(n)) return DEFAULT_FOLLOW_ALERT_URL.holdSec;
    return Math.min(FOLLOW_HOLD_MAX_SEC, Math.max(FOLLOW_HOLD_MIN_SEC, n));
}

export function normalizeFollowMessageTemplate(raw: unknown): string {
    const text = String(raw ?? '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, FOLLOW_MESSAGE_TEMPLATE_MAX);
    return text || DEFAULT_FOLLOW_MESSAGE_TEMPLATE;
}

export function normalizeFollowMessageTemplates(raw: unknown, fallbackSingle?: unknown): string[] {
    // `fallbackSingle` solo si la lista está vacía (legacy `msg` sin `msgs`).
    const fromList = Array.isArray(raw) ? raw : [];
    const out: string[] = [];
    for (const item of fromList) {
        const text = String(item ?? '')
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, FOLLOW_MESSAGE_TEMPLATE_MAX);
        if (!text) continue;
        out.push(text);
        if (out.length >= FOLLOW_MESSAGE_TEMPLATES_MAX) break;
    }
    if (out.length > 0) return out;
    if (fallbackSingle != null && fallbackSingle !== '') {
        const text = String(fallbackSingle)
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, FOLLOW_MESSAGE_TEMPLATE_MAX);
        if (text) return [text];
    }
    return [DEFAULT_FOLLOW_MESSAGE_TEMPLATE];
}

export function resolveFollowMessageTemplates(
    config: Pick<FollowAlertUrlConfig, 'messageTemplates' | 'messageTemplate'>
): string[] {
    return normalizeFollowMessageTemplates(config.messageTemplates, config.messageTemplate);
}

export function resolveFollowImageUrls(
    config: Pick<FollowAlertUrlConfig, 'imageUrls' | 'imageUrl'>
): string[] {
    return normalizeImageUrls(config.imageUrls, config.imageUrl);
}

const FOLLOW_IMAGE_SEQ_KEY = 'follow_image_seq_idx';
const FOLLOW_MSG_SEQ_KEY = 'follow_msg_seq_idx';

function pickFromList(
    items: string[],
    pickMode: FollowAlertUrlConfig['imagePickMode'],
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

export function pickFollowImageUrl(
    config: Pick<FollowAlertUrlConfig, 'imageUrls' | 'imageUrl' | 'imagePickMode'>,
    storage: Pick<Storage, 'getItem' | 'setItem'> | null = typeof sessionStorage !== 'undefined'
        ? sessionStorage
        : null
): string {
    return pickFromList(resolveFollowImageUrls(config), config.imagePickMode, FOLLOW_IMAGE_SEQ_KEY, storage);
}

export function pickFollowMessageTemplate(
    config: Pick<FollowAlertUrlConfig, 'messageTemplates' | 'messageTemplate' | 'imagePickMode'>,
    storage: Pick<Storage, 'getItem' | 'setItem'> | null = typeof sessionStorage !== 'undefined'
        ? sessionStorage
        : null
): string {
    return (
        pickFromList(
            resolveFollowMessageTemplates(config),
            config.imagePickMode,
            FOLLOW_MSG_SEQ_KEY,
            storage
        ) || DEFAULT_FOLLOW_MESSAGE_TEMPLATE
    );
}

export type FollowMessageVars = {
    name?: string;
    user?: string;
    /** @deprecated alias of `user` — still resolved in templates as `{login}` */
    login?: string;
    count?: number | string | null;
};

export function parseFollowMessageParts(
    template: string,
    vars: FollowMessageVars | string
): FollowMessagePart[] {
    const v: FollowMessageVars = typeof vars === 'string' ? { name: vars } : vars;
    const safeName = (v.name || v.user || v.login || '').trim().slice(0, 25) || '???';
    const safeUser = (v.user || v.login || v.name || '').trim().toLowerCase().slice(0, 25) || '???';
    const countRaw = v.count;
    const safeCount =
        countRaw == null || countRaw === ''
            ? '?'
            : String(Math.floor(Number(countRaw)) || countRaw).slice(0, 12);
    const tpl = String(template ?? '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, FOLLOW_MESSAGE_TEMPLATE_MAX);
    const parts: FollowMessagePart[] = [];
    const re = /\{(name|user|login|count)\}/gi;
    let last = 0;
    let match: RegExpExecArray | null;
    while ((match = re.exec(tpl)) !== null) {
        if (match.index > last) {
            parts.push({ type: 'text', value: tpl.slice(last, match.index) });
        }
        const rawKey = match[1]!.toLowerCase();
        const key: FollowMessageVarKey = rawKey === 'login' ? 'user' : (rawKey as FollowMessageVarKey);
        const value = key === 'name' ? safeName : key === 'user' ? safeUser : safeCount;
        parts.push({ type: 'var', key, value });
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

export function formatFollowMessage(template: string, vars: FollowMessageVars | string): string {
    return parseFollowMessageParts(template, vars)
        .map((part) => part.value)
        .join('')
        .replace(/\s+/g, ' ')
        .trim();
}

export function parseFollowAlertUrlConfig(search = ''): FollowAlertUrlConfig {
    const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
    const cooldownRaw = params.get('cooldown');
    const cooldownSec =
        cooldownRaw == null
            ? DEFAULT_FOLLOW_ALERT_URL.cooldownSec
            : Math.min(3600, Math.max(0, Math.floor(Number(cooldownRaw)) || 0));
    const reactionMode = normalizeFollowReactionMode(params.get('mode'));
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

    let messageTemplate = DEFAULT_FOLLOW_MESSAGE_TEMPLATE;
    let messageTemplates = [DEFAULT_FOLLOW_MESSAGE_TEMPLATE];
    const msgsRaw = params.get('msgs');
    const msgRaw = params.get('msg');
    if (reactionMode === 'message') {
        if (msgsRaw) {
            try {
                const padded = msgsRaw.replace(/-/g, '+').replace(/_/g, '/');
                const json = base64ToUtf8(padded);
                messageTemplates = normalizeFollowMessageTemplates(JSON.parse(json), msgRaw);
            } catch {
                messageTemplates = normalizeFollowMessageTemplates([], msgRaw);
            }
        } else {
            messageTemplates = normalizeFollowMessageTemplates([], msgRaw);
        }
        messageTemplate = normalizeFollowMessageTemplate(messageTemplates[0]);
    } else if (msgRaw) {
        try {
            messageTemplate = normalizeOptionalMessage(decodeURIComponent(msgRaw));
        } catch {
            messageTemplate = normalizeOptionalMessage(msgRaw);
        }
        messageTemplates = [DEFAULT_FOLLOW_MESSAGE_TEMPLATE];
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
                ? DEFAULT_FOLLOW_ALERT_URL.announceChat
                : parseFlag(params.get('chat')),
        confetti: parseFlag(params.get('confetti')),
        confettiSound: normalizeConfettiSound(params.get('sound')),
        alertSound: normalizeConfettiSound(params.get('alert') ?? DEFAULT_FOLLOW_ALERT_URL.alertSound),
        alertSoundVolume: normalizeAlertSoundVolume(
            params.get('alertVol'),
            DEFAULT_FOLLOW_ALERT_URL.alertSoundVolume
        ),
        ...resolveFollowChrome({
            cardStyle: normalizeFollowCardStyle(cardRaw),
            frameShape: (params.get('shape') as FollowAlertUrlConfig['frameShape']) || undefined,
            borderWidth: params.get('bw') == null ? undefined : Number(params.get('bw')),
            radiusPx: params.get('rp') == null ? undefined : Number(params.get('rp')),
            blurPx: params.get('blurpx') == null ? undefined : Number(params.get('blurpx')),
            frameOpacity: params.get('fop') == null ? undefined : Number(params.get('fop')),
            letterSpacing: params.get('ls') == null ? undefined : Number(params.get('ls')),
            textOpacity: params.get('topc') == null ? undefined : Number(params.get('topc')),
            outlineWidth: params.get('ow') == null ? undefined : Number(params.get('ow'))
        }),
        holdSec: normalizeFollowHoldSec(params.get('hold') || DEFAULT_FOLLOW_ALERT_URL.holdSec),
        reactionMode,
        imageUrl: imageUrls[0] || '',
        imageUrls,
        imagePickMode: normalizeImagePickMode(params.get('imgPick')),
        messageTemplate,
        messageTemplates,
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
            return migrateFollowLayerOffsets({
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
                ? DEFAULT_FOLLOW_ALERT_URL.textBold
                : normalizeFollowBool(params.get('tb'), true),
        textItalic: normalizeFollowBool(params.get('ti'), false),
        textUnderline: normalizeFollowBool(params.get('tu'), false),
        textUppercase: normalizeFollowBool(params.get('tup'), false),
        textShadow: normalizeFollowBool(params.get('ts'), false),
        enterAnim: normalizeFollowAnim(params.get('enter'), DEFAULT_FOLLOW_ALERT_URL.enterAnim),
        exitAnim: normalizeFollowAnim(params.get('exit'), DEFAULT_FOLLOW_ALERT_URL.exitAnim),
        animSpeed: normalizeFollowAnimSpeed(params.get('animSpeed')),
        showAvatar: params.get('avatar') == null ? true : parseFlag(params.get('avatar')),
        avatarSize: normalizeFollowAvatarSize(params.get('avSize')),
        avatarShape: normalizeFollowAvatarShape(params.get('avShape')),
        textColor: normalizeFollowOverlayColor(params.get('tc')),
        cardBg: normalizeFollowOverlayColor(params.get('cb')),
        ignoreKnownBots: params.get('bots') == null ? true : parseFlag(params.get('bots')),
        blockedLogins
    };
}

export function appendFollowAlertParams(rawUrl: string, config: FollowAlertUrlConfig): string {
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
        if (alertSound !== DEFAULT_FOLLOW_ALERT_URL.alertSound) {
            urlObj.searchParams.set('alert', alertSound);
        } else {
            urlObj.searchParams.delete('alert');
        }
        const alertVol = normalizeAlertSoundVolume(config.alertSoundVolume);
        if (alertVol !== DEFAULT_FOLLOW_ALERT_URL.alertSoundVolume) {
            urlObj.searchParams.set('alertVol', String(alertVol));
        } else {
            urlObj.searchParams.delete('alertVol');
        }

        const chrome = resolveFollowChrome(config);
        if (chrome.cardStyle === 'solid' || chrome.cardStyle === 'none') {
            urlObj.searchParams.set('card', chrome.cardStyle);
        } else {
            urlObj.searchParams.delete('card');
        }
        const d = DEFAULT_FOLLOW_ALERT_URL;
        const setNum = (key: string, value: number, fallback: number) => {
            if (value !== fallback) urlObj.searchParams.set(key, String(value));
            else urlObj.searchParams.delete(key);
        };
        if (chrome.frameShape !== d.frameShape) urlObj.searchParams.set('shape', chrome.frameShape);
        else urlObj.searchParams.delete('shape');
        setNum('bw', chrome.borderWidth, d.borderWidth);
        setNum('rp', chrome.radiusPx, d.radiusPx);
        setNum('blurpx', chrome.blurPx, d.blurPx);
        setNum('fop', chrome.frameOpacity, d.frameOpacity);
        setNum('ls', chrome.letterSpacing, d.letterSpacing);
        setNum('topc', chrome.textOpacity, d.textOpacity);
        setNum('ow', chrome.outlineWidth, d.outlineWidth);
        const hold = normalizeFollowHoldSec(config.holdSec);
        if (hold !== DEFAULT_FOLLOW_ALERT_URL.holdSec) {
            urlObj.searchParams.set('hold', String(hold));
        } else {
            urlObj.searchParams.delete('hold');
        }

        const mode = normalizeFollowReactionMode(config.reactionMode);
        if (mode !== 'message') urlObj.searchParams.set('mode', mode);
        else urlObj.searchParams.delete('mode');

        const imageUrls = resolveFollowImageUrls(config);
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
            const templates = resolveFollowMessageTemplates(config);
            urlObj.searchParams.set('msgs', encodeJsonParam(templates));
            urlObj.searchParams.set(
                'msg',
                encodeURIComponent(normalizeFollowMessageTemplate(templates[0] || config.messageTemplate))
            );
            const pick = normalizeImagePickMode(config.imagePickMode);
            if (pick === 'sequential') urlObj.searchParams.set('imgPick', 'sequential');
            else urlObj.searchParams.delete('imgPick');
        } else {
            urlObj.searchParams.delete('msgs');
            const caption = normalizeOptionalMessage(config.messageTemplate);
            if (caption) urlObj.searchParams.set('msg', encodeURIComponent(caption));
            else urlObj.searchParams.delete('msg');
        }

        const align = normalizeLayoutAlign(config.layoutAlign);
        const layers = resolveFollowLayerOffsets(config);
        const fontSize = normalizeBitsFontSize(config.fontSize);
        const fontFamily = normalizeBitsFontFamily(config.fontFamily);
        if (align !== DEFAULT_FOLLOW_ALERT_URL.layoutAlign) {
            urlObj.searchParams.set('align', align);
        } else {
            urlObj.searchParams.delete('align');
        }
        // Legacy ox/oy = text; capas propias tox/toy, aox/aoy, iox/ioy.
        if (!isDefaultFollowTextOffset(layers.text)) {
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
        if (fontSize !== DEFAULT_FOLLOW_ALERT_URL.fontSize) {
            urlObj.searchParams.set('fs', fontSize);
        } else {
            urlObj.searchParams.delete('fs');
        }
        if (fontFamily !== DEFAULT_FOLLOW_ALERT_URL.fontFamily) {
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

        const enter = normalizeFollowAnim(config.enterAnim, DEFAULT_FOLLOW_ALERT_URL.enterAnim);
        const exit = normalizeFollowAnim(config.exitAnim, DEFAULT_FOLLOW_ALERT_URL.exitAnim);
        const animSpeed = normalizeFollowAnimSpeed(config.animSpeed);
        if (enter !== DEFAULT_FOLLOW_ALERT_URL.enterAnim) urlObj.searchParams.set('enter', enter);
        else urlObj.searchParams.delete('enter');
        if (exit !== DEFAULT_FOLLOW_ALERT_URL.exitAnim) urlObj.searchParams.set('exit', exit);
        else urlObj.searchParams.delete('exit');
        if (animSpeed !== DEFAULT_FOLLOW_ALERT_URL.animSpeed) {
            urlObj.searchParams.set('animSpeed', animSpeed);
        } else {
            urlObj.searchParams.delete('animSpeed');
        }

        if (!config.showAvatar) urlObj.searchParams.set('avatar', '0');
        else urlObj.searchParams.delete('avatar');
        const avSize = normalizeFollowAvatarSize(config.avatarSize);
        const avShape = normalizeFollowAvatarShape(config.avatarShape);
        if (avSize !== DEFAULT_FOLLOW_ALERT_URL.avatarSize) urlObj.searchParams.set('avSize', avSize);
        else urlObj.searchParams.delete('avSize');
        if (avShape !== DEFAULT_FOLLOW_ALERT_URL.avatarShape) {
            urlObj.searchParams.set('avShape', avShape);
        } else {
            urlObj.searchParams.delete('avShape');
        }

        const tc = normalizeFollowOverlayColor(config.textColor);
        const cb = normalizeFollowOverlayColor(config.cardBg);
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
