import { readAlertChrome, writeAlertChrome } from '@/features/alerts/lib/alertChrome';
import { normalizeConfettiSound } from '@/features/alerts/lib/bitsConfettiSound';
import {
    decodeBannerParam,
    encodeBannerParam,
    normalizeSpinBanner,
} from '@/features/alerts/lib/bitsRouletteBanner';
import {
    normalizeBitsFontFamily,
    normalizeBitsFontSize,
    normalizeImagePickMode,
    normalizeImageUrl,
    normalizeImageUrls,
    normalizeLayoutAlign,
    normalizeMessageTemplate,
    normalizeMessageTemplates,
    normalizeOptionalMessage,
    normalizePrizeOptions,
    normalizeReactionMode,
    normalizeWinnerHoldSec,
    resolveBitsImageUrls,
    resolveBitsLayoutOffset,
    resolveBitsMessageTemplates,
} from '@/features/alerts/lib/bitsRouletteNormalize';
import {
    BITS_ROULETTE_OPTIONS_HARD_MAX,
    DEFAULT_BITS_MESSAGE_TEMPLATE,
    DEFAULT_BITS_ROULETTE_URL,
    type BitsMatchMode,
    type BitsRouletteUrlConfig,
} from '@/features/alerts/lib/bitsRouletteTypes';

function parseFlag(raw: string | null): boolean {
    const v = (raw || '').toLowerCase();
    return v === '1' || v === 'true';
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

export function parseBitsRouletteUrlConfig(
    search = '',
    maxOptions = BITS_ROULETTE_OPTIONS_HARD_MAX
): BitsRouletteUrlConfig {
    const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
    const threshold = Math.min(
        100_000,
        Math.max(
            1,
            Number(params.get('bits') || params.get('threshold')) ||
                DEFAULT_BITS_ROULETTE_URL.threshold
        )
    );
    const matchRaw = (params.get('match') || 'exact').toLowerCase();
    const matchMode: BitsMatchMode = matchRaw === 'min' ? 'min' : 'exact';
    const cooldownSec = Math.min(
        3600,
        Math.max(5, Number(params.get('cooldown')) || DEFAULT_BITS_ROULETTE_URL.cooldownSec)
    );

    let options = [...DEFAULT_BITS_ROULETTE_URL.options];
    const prizesRaw = params.get('prizes') || params.get('options');
    if (prizesRaw) {
        try {
            const padded = prizesRaw.replace(/-/g, '+').replace(/_/g, '/');
            const json = base64ToUtf8(padded);
            options = normalizePrizeOptions(JSON.parse(json), maxOptions);
        } catch {
            options = normalizePrizeOptions(prizesRaw.split(/[|,]/), maxOptions);
        }
    } else {
        options = normalizePrizeOptions(options, maxOptions);
    }

    const cardRaw = (params.get('card') || '').toLowerCase();
    const legacyCard = cardRaw === 'solid' ? 'solid' : cardRaw === 'none' ? 'none' : 'glass';

    const reactionMode = normalizeReactionMode(params.get('mode'));
    let legacyImageUrl = '';
    const imgRaw = params.get('img');
    if (imgRaw) {
        try {
            legacyImageUrl = normalizeImageUrl(decodeURIComponent(imgRaw));
        } catch {
            legacyImageUrl = normalizeImageUrl(imgRaw);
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
    const imageUrl = imageUrls[0] || '';
    const imagePickMode = normalizeImagePickMode(params.get('imgPick'));
    let messageTemplate = DEFAULT_BITS_MESSAGE_TEMPLATE;
    let messageTemplates = [DEFAULT_BITS_MESSAGE_TEMPLATE];
    const msgsRaw = params.get('msgs');
    const msgRaw = params.get('msg');
    if (reactionMode === 'message') {
        if (msgsRaw) {
            try {
                const padded = msgsRaw.replace(/-/g, '+').replace(/_/g, '/');
                const json = base64ToUtf8(padded);
                messageTemplates = normalizeMessageTemplates(JSON.parse(json), msgRaw);
            } catch {
                messageTemplates = normalizeMessageTemplates([], msgRaw);
            }
        } else {
            messageTemplates = normalizeMessageTemplates([], msgRaw);
        }
        messageTemplate = normalizeMessageTemplate(messageTemplates[0]);
    } else if (msgRaw) {
        try {
            const decoded = decodeURIComponent(msgRaw);
            messageTemplate =
                reactionMode === 'image'
                    ? normalizeOptionalMessage(decoded)
                    : normalizeMessageTemplate(decoded);
        } catch {
            messageTemplate =
                reactionMode === 'image'
                    ? normalizeOptionalMessage(msgRaw)
                    : normalizeMessageTemplate(msgRaw);
        }
        messageTemplates =
            reactionMode === 'image'
                ? [DEFAULT_BITS_MESSAGE_TEMPLATE]
                : normalizeMessageTemplates([], messageTemplate);
    } else if (reactionMode === 'image') {
        messageTemplate = '';
    }

    return {
        threshold,
        matchMode,
        options,
        cooldownSec,
        announceChat: parseFlag(params.get('chat')),
        showDonor: parseFlag(params.get('donor')),
        confetti: parseFlag(params.get('confetti')),
        confettiSound: normalizeConfettiSound(params.get('sound')),
        ...readAlertChrome(params, legacyCard),
        winnerHoldSec: normalizeWinnerHoldSec(
            params.get('hold') || DEFAULT_BITS_ROULETTE_URL.winnerHoldSec
        ),
        spinBanner: decodeBannerParam(params.get('banner')),
        reactionMode,
        imageUrl,
        imageUrls,
        imagePickMode,
        messageTemplate,
        messageTemplates,
        layoutAlign: normalizeLayoutAlign(params.get('align')),
        layoutOffset: resolveBitsLayoutOffset(
            (() => {
                const ox = params.get('ox');
                const oy = params.get('oy');
                if (ox == null && oy == null) return null;
                return { x: ox, y: oy };
            })(),
            params.get('align')
        ),
        fontSize: normalizeBitsFontSize(params.get('fs')),
        fontFamily: normalizeBitsFontFamily(params.get('ff'))
    };
}

export function encodeMessageTemplatesParam(templates: string[]): string {
    const cleaned = normalizeMessageTemplates(templates);
    const json = JSON.stringify(cleaned);
    const b64 = utf8ToBase64(json);
    return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function encodeImageUrlsParam(urls: string[]): string {
    const cleaned = normalizeImageUrls(urls);
    const json = JSON.stringify(cleaned);
    const b64 = utf8ToBase64(json);
    return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function encodePrizesParam(options: string[]): string {
    const cleaned = normalizePrizeOptions(options);
    const json = JSON.stringify(cleaned);
    const b64 = utf8ToBase64(json);
    return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function appendBitsRouletteParams(
    rawUrl: string,
    config: BitsRouletteUrlConfig
): string {
    if (!rawUrl) return '';
    try {
        const urlObj = new URL(
            rawUrl,
            typeof window !== 'undefined' ? window.location.origin : 'http://localhost'
        );
        urlObj.searchParams.set('bits', String(config.threshold));
        urlObj.searchParams.set('match', config.matchMode);
        urlObj.searchParams.set('prizes', encodePrizesParam(config.options));
        if (config.cooldownSec !== DEFAULT_BITS_ROULETTE_URL.cooldownSec) {
            urlObj.searchParams.set('cooldown', String(config.cooldownSec));
        } else {
            urlObj.searchParams.delete('cooldown');
        }
        if (config.announceChat) urlObj.searchParams.set('chat', '1');
        else urlObj.searchParams.delete('chat');
        if (config.showDonor) urlObj.searchParams.set('donor', '1');
        else urlObj.searchParams.delete('donor');
        if (config.confetti) urlObj.searchParams.set('confetti', '1');
        else urlObj.searchParams.delete('confetti');
        const sound = normalizeConfettiSound(config.confettiSound);
        if (sound !== 'none') urlObj.searchParams.set('sound', sound);
        else urlObj.searchParams.delete('sound');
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
        const hold = normalizeWinnerHoldSec(config.winnerHoldSec);
        if (hold !== DEFAULT_BITS_ROULETTE_URL.winnerHoldSec) {
            urlObj.searchParams.set('hold', String(hold));
        } else {
            urlObj.searchParams.delete('hold');
        }
        const banner = normalizeSpinBanner(config.spinBanner);
        if (banner) urlObj.searchParams.set('banner', encodeBannerParam(banner));
        else urlObj.searchParams.delete('banner');
        const mode = normalizeReactionMode(config.reactionMode);
        if (mode !== 'roulette') urlObj.searchParams.set('mode', mode);
        else urlObj.searchParams.delete('mode');
        const imageUrls = resolveBitsImageUrls(config);
        if (mode === 'image' && imageUrls.length > 0) {
            urlObj.searchParams.set('imgs', encodeImageUrlsParam(imageUrls));
            urlObj.searchParams.set('img', encodeURIComponent(imageUrls[0]!));
            const pick = normalizeImagePickMode(config.imagePickMode);
            if (pick === 'sequential') urlObj.searchParams.set('imgPick', 'sequential');
            else urlObj.searchParams.delete('imgPick');
        } else {
            urlObj.searchParams.delete('imgs');
            urlObj.searchParams.delete('img');
            urlObj.searchParams.delete('imgPick');
        }
        if (mode === 'message') {
            const templates = resolveBitsMessageTemplates(config);
            urlObj.searchParams.set('msgs', encodeMessageTemplatesParam(templates));
            urlObj.searchParams.set(
                'msg',
                encodeURIComponent(normalizeMessageTemplate(templates[0] || config.messageTemplate))
            );
            const pick = normalizeImagePickMode(config.imagePickMode);
            if (pick === 'sequential') urlObj.searchParams.set('imgPick', 'sequential');
            else urlObj.searchParams.delete('imgPick');
        } else if (mode === 'image') {
            urlObj.searchParams.delete('msgs');
            const caption = normalizeOptionalMessage(config.messageTemplate);
            if (caption) urlObj.searchParams.set('msg', encodeURIComponent(caption));
            else urlObj.searchParams.delete('msg');
        } else {
            urlObj.searchParams.delete('msgs');
            urlObj.searchParams.delete('msg');
        }

        const align = normalizeLayoutAlign(config.layoutAlign);
        const offset = resolveBitsLayoutOffset(config.layoutOffset, align);
        const fontSize = normalizeBitsFontSize(config.fontSize);
        const fontFamily = normalizeBitsFontFamily(config.fontFamily);
        if (align !== DEFAULT_BITS_ROULETTE_URL.layoutAlign) {
            urlObj.searchParams.set('align', align);
        } else {
            urlObj.searchParams.delete('align');
        }
        if (
            Math.abs(offset.x - DEFAULT_BITS_ROULETTE_URL.layoutOffset.x) > 0.05 ||
            Math.abs(offset.y - DEFAULT_BITS_ROULETTE_URL.layoutOffset.y) > 0.05
        ) {
            urlObj.searchParams.set('ox', String(offset.x));
            urlObj.searchParams.set('oy', String(offset.y));
        } else {
            urlObj.searchParams.delete('ox');
            urlObj.searchParams.delete('oy');
        }
        if (fontSize !== DEFAULT_BITS_ROULETTE_URL.fontSize) {
            urlObj.searchParams.set('fs', fontSize);
        } else {
            urlObj.searchParams.delete('fs');
        }
        if (fontFamily !== DEFAULT_BITS_ROULETTE_URL.fontFamily) {
            urlObj.searchParams.set('ff', fontFamily);
        } else {
            urlObj.searchParams.delete('ff');
        }

        return urlObj.toString();
    } catch {
        return rawUrl;
    }
}

export function matchesBitsThreshold(
    bits: number,
    threshold: number,
    matchMode: BitsMatchMode
): boolean {
    if (!Number.isFinite(bits) || bits < 1) return false;
    if (matchMode === 'exact') return bits === threshold;
    return bits >= threshold;
}