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
    normalizeRaidAnim,
    normalizeRaidAnimSpeed,
    normalizeRaidAvatarShape,
    normalizeRaidAvatarSize,
    defaultAvatarOffsetFromText,
    isDefaultRaidTextOffset,
    migrateRaidLayerOffsets,
    normalizeRaidBool,
    normalizeRaidCardStyle,
    normalizeRaidOverlayColor,
    offsetsNearlyEqual,
    resolveRaidLayerOffsets
} from '@/features/alerts/lib/raidAlertExtras';
import {
    DEFAULT_RAID_ALERT_URL,
    DEFAULT_RAID_MESSAGE_TEMPLATE,
    RAID_HOLD_MAX_SEC,
    RAID_HOLD_MIN_SEC,
    RAID_MESSAGE_TEMPLATE_MAX,
    RAID_MESSAGE_TEMPLATES_MAX,
    type RaidAlertUrlConfig,
    type RaidReactionMode
} from '@/features/alerts/lib/raidAlertTypes';

export type RaidMessageVarKey = 'name' | 'user' | 'viewers';
export type RaidMessagePart =
    | { type: 'text'; value: string }
    | { type: 'var'; key: RaidMessageVarKey; value: string };

/** @deprecated alias — use RaidMessagePart */
export type SpinBannerPart = RaidMessagePart;

export type {
    RaidAlertUrlConfig,
    RaidAnimMode,
    RaidAnimSpeed,
    RaidAvatarShape,
    RaidAvatarSize,
    RaidCardStyle,
    RaidOverlayColor,
    RaidReactionMode
} from '@/features/alerts/lib/raidAlertTypes';
export {
    DEFAULT_RAID_ALERT_URL,
    DEFAULT_RAID_MESSAGE_TEMPLATE,
    RAID_ALERT_PREF,
    RAID_ALERT_PRESETS_PREF,
    RAID_EVENT_MAX_AGE_MS,
    RAID_HOLD_MAX_SEC,
    RAID_HOLD_MIN_SEC,
    RAID_IMAGE_URL_MAX,
    RAID_IMAGE_URLS_MAX,
    RAID_IMAGE_URLS_MIN,
    RAID_MESSAGE_TEMPLATE_MAX,
    RAID_MESSAGE_TEMPLATES_MAX,
    RAID_MESSAGE_TEMPLATES_MIN,
    RAID_PRESETS_MAX,
    RAID_KNOWN_BOTS
} from '@/features/alerts/lib/raidAlertTypes';

export {
    isValidBitsImageUrl as isValidRaidImageUrl,
    normalizeBitsFontFamily,
    normalizeBitsFontSize,
    normalizeImagePickMode,
    normalizeImageUrls,
    normalizeLayoutAlign,
    normalizeOptionalMessage,
    resolveBitsLayoutOffset as resolveRaidLayoutOffset
};

export {
    isRaidLoginBlocked,
    normalizeAlertSoundVolume,
    normalizeBlockedLogins,
    normalizeRaidAnim,
    normalizeRaidAnimSpeed,
    normalizeRaidAvatarShape,
    normalizeRaidAvatarSize,
    defaultAvatarOffsetFromText,
    raidOffsetsForAlign,
    raidTextDecorStyle,
    isDefaultRaidTextOffset,
    migrateRaidLayerOffsets,
    normalizeRaidBool,
    normalizeRaidCardStyle,
    normalizeRaidOverlayColor,
    offsetsNearlyEqual,
    resolveRaidLayerOffsets
} from '@/features/alerts/lib/raidAlertExtras';

export type { RaidLayerId } from '@/features/alerts/lib/raidAlertExtras';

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

export function normalizeRaidReactionMode(raw: unknown): RaidReactionMode {
    return String(raw ?? '').trim().toLowerCase() === 'image' ? 'image' : 'message';
}

export function normalizeRaidHoldSec(raw: unknown): number {
    const n = Math.floor(Number(raw));
    if (!Number.isFinite(n)) return DEFAULT_RAID_ALERT_URL.holdSec;
    return Math.min(RAID_HOLD_MAX_SEC, Math.max(RAID_HOLD_MIN_SEC, n));
}

export function normalizeRaidMessageTemplate(raw: unknown): string {
    const text = String(raw ?? '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, RAID_MESSAGE_TEMPLATE_MAX);
    return text || DEFAULT_RAID_MESSAGE_TEMPLATE;
}

export function normalizeRaidMessageTemplates(raw: unknown, fallbackSingle?: unknown): string[] {
    // `fallbackSingle` solo si la lista está vacía (legacy `msg` sin `msgs`).
    const fromList = Array.isArray(raw) ? raw : [];
    const out: string[] = [];
    for (const item of fromList) {
        const text = String(item ?? '')
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, RAID_MESSAGE_TEMPLATE_MAX);
        if (!text) continue;
        out.push(text);
        if (out.length >= RAID_MESSAGE_TEMPLATES_MAX) break;
    }
    if (out.length > 0) return out;
    if (fallbackSingle != null && fallbackSingle !== '') {
        const text = String(fallbackSingle)
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, RAID_MESSAGE_TEMPLATE_MAX);
        if (text) return [text];
    }
    return [DEFAULT_RAID_MESSAGE_TEMPLATE];
}

export function resolveRaidMessageTemplates(
    config: Pick<RaidAlertUrlConfig, 'messageTemplates' | 'messageTemplate'>
): string[] {
    return normalizeRaidMessageTemplates(config.messageTemplates, config.messageTemplate);
}

export function resolveRaidImageUrls(
    config: Pick<RaidAlertUrlConfig, 'imageUrls' | 'imageUrl'>
): string[] {
    return normalizeImageUrls(config.imageUrls, config.imageUrl);
}

const RAID_IMAGE_SEQ_KEY = 'raid_image_seq_idx';
const RAID_MSG_SEQ_KEY = 'raid_msg_seq_idx';

function pickFromList(
    items: string[],
    pickMode: RaidAlertUrlConfig['imagePickMode'],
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

export function pickRaidImageUrl(
    config: Pick<RaidAlertUrlConfig, 'imageUrls' | 'imageUrl' | 'imagePickMode'>,
    storage: Pick<Storage, 'getItem' | 'setItem'> | null = typeof sessionStorage !== 'undefined'
        ? sessionStorage
        : null
): string {
    return pickFromList(resolveRaidImageUrls(config), config.imagePickMode, RAID_IMAGE_SEQ_KEY, storage);
}

export function pickRaidMessageTemplate(
    config: Pick<RaidAlertUrlConfig, 'messageTemplates' | 'messageTemplate' | 'imagePickMode'>,
    storage: Pick<Storage, 'getItem' | 'setItem'> | null = typeof sessionStorage !== 'undefined'
        ? sessionStorage
        : null
): string {
    return (
        pickFromList(
            resolveRaidMessageTemplates(config),
            config.imagePickMode,
            RAID_MSG_SEQ_KEY,
            storage
        ) || DEFAULT_RAID_MESSAGE_TEMPLATE
    );
}

export type RaidMessageVars = {
    name?: string;
    user?: string;
    /** @deprecated alias of `user` — still resolved in templates as `{login}` */
    login?: string;
    viewers?: number | string | null;
};

export function parseRaidMessageParts(
    template: string,
    vars: RaidMessageVars | string
): RaidMessagePart[] {
    const v: RaidMessageVars = typeof vars === 'string' ? { name: vars } : vars;
    const safeName = (v.name || v.user || v.login || '').trim().slice(0, 25) || '???';
    const safeUser = (v.user || v.login || v.name || '').trim().toLowerCase().slice(0, 25) || '???';
    const viewersRaw = v.viewers;
    const safeViewers =
        viewersRaw == null || viewersRaw === ''
            ? '?'
            : String(Math.max(0, Math.floor(Number(viewersRaw)) || 0));
    const tpl = String(template ?? '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, RAID_MESSAGE_TEMPLATE_MAX);
    const parts: RaidMessagePart[] = [];
    const re = /\{(name|user|login|viewers)\}/gi;
    let last = 0;
    let match: RegExpExecArray | null;
    while ((match = re.exec(tpl)) !== null) {
        if (match.index > last) {
            parts.push({ type: 'text', value: tpl.slice(last, match.index) });
        }
        const rawKey = match[1]!.toLowerCase();
        const key: RaidMessageVarKey = rawKey === 'login' ? 'user' : (rawKey as RaidMessageVarKey);
        const value = key === 'name' ? safeName : key === 'user' ? safeUser : safeViewers;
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

export function formatRaidMessage(template: string, vars: RaidMessageVars | string): string {
    return parseRaidMessageParts(template, vars)
        .map((part) => part.value)
        .join('')
        .replace(/\s+/g, ' ')
        .trim();
}

export function parseRaidAlertUrlConfig(search = ''): RaidAlertUrlConfig {
    const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
    const cooldownRaw = params.get('cooldown');
    const cooldownSec =
        cooldownRaw == null
            ? DEFAULT_RAID_ALERT_URL.cooldownSec
            : Math.min(3600, Math.max(0, Math.floor(Number(cooldownRaw)) || 0));
    const reactionMode = normalizeRaidReactionMode(params.get('mode'));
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

    let messageTemplate = DEFAULT_RAID_MESSAGE_TEMPLATE;
    let messageTemplates = [DEFAULT_RAID_MESSAGE_TEMPLATE];
    const msgsRaw = params.get('msgs');
    const msgRaw = params.get('msg');
    if (reactionMode === 'message') {
        if (msgsRaw) {
            try {
                const padded = msgsRaw.replace(/-/g, '+').replace(/_/g, '/');
                const json = base64ToUtf8(padded);
                messageTemplates = normalizeRaidMessageTemplates(JSON.parse(json), msgRaw);
            } catch {
                messageTemplates = normalizeRaidMessageTemplates([], msgRaw);
            }
        } else {
            messageTemplates = normalizeRaidMessageTemplates([], msgRaw);
        }
        messageTemplate = normalizeRaidMessageTemplate(messageTemplates[0]);
    } else if (msgRaw) {
        try {
            messageTemplate = normalizeOptionalMessage(decodeURIComponent(msgRaw));
        } catch {
            messageTemplate = normalizeOptionalMessage(msgRaw);
        }
        messageTemplates = [DEFAULT_RAID_MESSAGE_TEMPLATE];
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
                ? DEFAULT_RAID_ALERT_URL.announceChat
                : parseFlag(params.get('chat')),
        confetti: parseFlag(params.get('confetti')),
        confettiSound: normalizeConfettiSound(params.get('sound')),
        alertSound: normalizeConfettiSound(params.get('alert') ?? DEFAULT_RAID_ALERT_URL.alertSound),
        alertSoundVolume: normalizeAlertSoundVolume(
            params.get('alertVol'),
            DEFAULT_RAID_ALERT_URL.alertSoundVolume
        ),
        ...readAlertChrome(params, normalizeRaidCardStyle(cardRaw)),
        holdSec: normalizeRaidHoldSec(params.get('hold') || DEFAULT_RAID_ALERT_URL.holdSec),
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
            return migrateRaidLayerOffsets({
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
                ? DEFAULT_RAID_ALERT_URL.textBold
                : normalizeRaidBool(params.get('tb'), true),
        textItalic: normalizeRaidBool(params.get('ti'), false),
        textUnderline: normalizeRaidBool(params.get('tu'), false),
        textUppercase: normalizeRaidBool(params.get('tup'), false),
        textShadow: normalizeRaidBool(params.get('ts'), false),
        enterAnim: normalizeRaidAnim(params.get('enter'), DEFAULT_RAID_ALERT_URL.enterAnim),
        exitAnim: normalizeRaidAnim(params.get('exit'), DEFAULT_RAID_ALERT_URL.exitAnim),
        animSpeed: normalizeRaidAnimSpeed(params.get('animSpeed')),
        showAvatar: params.get('avatar') == null ? true : parseFlag(params.get('avatar')),
        showViewersBadge: params.get('bViewers') == null ? true : parseFlag(params.get('bViewers')),
        avatarSize: normalizeRaidAvatarSize(params.get('avSize')),
        avatarShape: normalizeRaidAvatarShape(params.get('avShape')),
        textColor: normalizeRaidOverlayColor(params.get('tc')),
        cardBg: normalizeRaidOverlayColor(params.get('cb')),
        ignoreKnownBots: params.get('bots') == null ? true : parseFlag(params.get('bots')),
        blockedLogins
    };
}

export function appendRaidAlertParams(rawUrl: string, config: RaidAlertUrlConfig): string {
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
        if (alertSound !== DEFAULT_RAID_ALERT_URL.alertSound) {
            urlObj.searchParams.set('alert', alertSound);
        } else {
            urlObj.searchParams.delete('alert');
        }
        const alertVol = normalizeAlertSoundVolume(config.alertSoundVolume);
        if (alertVol !== DEFAULT_RAID_ALERT_URL.alertSoundVolume) {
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
        const hold = normalizeRaidHoldSec(config.holdSec);
        if (hold !== DEFAULT_RAID_ALERT_URL.holdSec) {
            urlObj.searchParams.set('hold', String(hold));
        } else {
            urlObj.searchParams.delete('hold');
        }

        const mode = normalizeRaidReactionMode(config.reactionMode);
        if (mode !== 'message') urlObj.searchParams.set('mode', mode);
        else urlObj.searchParams.delete('mode');

        const imageUrls = resolveRaidImageUrls(config);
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
            const templates = resolveRaidMessageTemplates(config);
            urlObj.searchParams.set('msgs', encodeJsonParam(templates));
            urlObj.searchParams.set(
                'msg',
                encodeURIComponent(normalizeRaidMessageTemplate(templates[0] || config.messageTemplate))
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
        const layers = resolveRaidLayerOffsets(config);
        const fontSize = normalizeBitsFontSize(config.fontSize);
        const fontFamily = normalizeBitsFontFamily(config.fontFamily);
        if (align !== DEFAULT_RAID_ALERT_URL.layoutAlign) {
            urlObj.searchParams.set('align', align);
        } else {
            urlObj.searchParams.delete('align');
        }
        // Legacy ox/oy = text; capas propias tox/toy, aox/aoy, iox/ioy.
        if (!isDefaultRaidTextOffset(layers.text)) {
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
        if (fontSize !== DEFAULT_RAID_ALERT_URL.fontSize) {
            urlObj.searchParams.set('fs', fontSize);
        } else {
            urlObj.searchParams.delete('fs');
        }
        if (fontFamily !== DEFAULT_RAID_ALERT_URL.fontFamily) {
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

        const enter = normalizeRaidAnim(config.enterAnim, DEFAULT_RAID_ALERT_URL.enterAnim);
        const exit = normalizeRaidAnim(config.exitAnim, DEFAULT_RAID_ALERT_URL.exitAnim);
        const animSpeed = normalizeRaidAnimSpeed(config.animSpeed);
        if (enter !== DEFAULT_RAID_ALERT_URL.enterAnim) urlObj.searchParams.set('enter', enter);
        else urlObj.searchParams.delete('enter');
        if (exit !== DEFAULT_RAID_ALERT_URL.exitAnim) urlObj.searchParams.set('exit', exit);
        else urlObj.searchParams.delete('exit');
        if (animSpeed !== DEFAULT_RAID_ALERT_URL.animSpeed) {
            urlObj.searchParams.set('animSpeed', animSpeed);
        } else {
            urlObj.searchParams.delete('animSpeed');
        }

        if (!config.showAvatar) urlObj.searchParams.set('avatar', '0');
        else urlObj.searchParams.delete('avatar');
        if (config.showViewersBadge === false) urlObj.searchParams.set('bViewers', '0');
        else urlObj.searchParams.delete('bViewers');
        const avSize = normalizeRaidAvatarSize(config.avatarSize);
        const avShape = normalizeRaidAvatarShape(config.avatarShape);
        if (avSize !== DEFAULT_RAID_ALERT_URL.avatarSize) urlObj.searchParams.set('avSize', avSize);
        else urlObj.searchParams.delete('avSize');
        if (avShape !== DEFAULT_RAID_ALERT_URL.avatarShape) {
            urlObj.searchParams.set('avShape', avShape);
        } else {
            urlObj.searchParams.delete('avShape');
        }

        const tc = normalizeRaidOverlayColor(config.textColor);
        const cb = normalizeRaidOverlayColor(config.cardBg);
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
