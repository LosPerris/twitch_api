import { readScopedPref, writeScopedPref } from '@/core/session/localPrefs';
import { resolveAlertChrome } from '@/features/alerts/lib/alertChrome';
import { normalizeConfettiSound } from '@/features/alerts/lib/bitsConfettiSound';
import {
    DEFAULT_SUBSCRIBE_ALERT_URL,
    SUBSCRIBE_ALERT_PREF,
    normalizeAlertSoundVolume,
    normalizeBitsFontFamily,
    normalizeBitsFontSize,
    normalizeBlockedLogins,
    normalizeSubscribeAnim,
    normalizeSubscribeAnimSpeed,
    normalizeSubscribeAvatarShape,
    normalizeSubscribeAvatarSize,
    migrateSubscribeLayerOffsets,
    normalizeSubscribeBool,
    normalizeSubscribeHoldSec,
    normalizeSubscribeMessageTemplate,
    normalizeSubscribeMessageTemplates,
    normalizeSubscribeOverlayColor,
    normalizeSubscribeReactionMode,
    normalizeImagePickMode,
    normalizeImageUrls,
    normalizeLayoutAlign,
    normalizeOptionalMessage,
    type SubscribeAlertUrlConfig
} from '@/features/alerts/lib/subscribeAlertUrl';

/** Normaliza un partial (prefs crudas / presets viejos) al shape completo. */
export function normalizeSubscribeAlertConfig(
    parsed: Partial<SubscribeAlertUrlConfig> | null | undefined
): SubscribeAlertUrlConfig {
    if (!parsed) return { ...DEFAULT_SUBSCRIBE_ALERT_URL };
    const reactionMode = normalizeSubscribeReactionMode(parsed.reactionMode);
    const imageUrls = normalizeImageUrls(parsed.imageUrls, parsed.imageUrl);
    const messageTemplates = normalizeSubscribeMessageTemplates(
        parsed.messageTemplates,
        parsed.messageTemplate
    );
    const messageTemplatesResub = normalizeSubscribeMessageTemplates(
        parsed.messageTemplatesResub,
        undefined,
        DEFAULT_SUBSCRIBE_ALERT_URL.messageTemplatesResub[0]
    );
    const messageTemplatesGift = normalizeSubscribeMessageTemplates(
        parsed.messageTemplatesGift,
        undefined,
        DEFAULT_SUBSCRIBE_ALERT_URL.messageTemplatesGift[0]
    );
    return {
        cooldownSec: Math.min(
            3600,
            Math.max(0, Number(parsed.cooldownSec) || DEFAULT_SUBSCRIBE_ALERT_URL.cooldownSec)
        ),
        announceChat: parsed.announceChat !== false,
        confetti: parsed.confetti === true,
        confettiSound: normalizeConfettiSound(parsed.confettiSound),
        alertSound: normalizeConfettiSound(
            parsed.alertSound ?? DEFAULT_SUBSCRIBE_ALERT_URL.alertSound
        ),
        alertSoundVolume: normalizeAlertSoundVolume(
            parsed.alertSoundVolume,
            DEFAULT_SUBSCRIBE_ALERT_URL.alertSoundVolume
        ),
        ...resolveAlertChrome(parsed),
        holdSec: normalizeSubscribeHoldSec(parsed.holdSec),
        reactionMode,
        imageUrl: imageUrls[0] || '',
        imageUrls,
        imagePickMode: normalizeImagePickMode(parsed.imagePickMode),
        messageTemplates,
        messageTemplatesResub,
        messageTemplatesGift,
        messageTemplate:
            reactionMode === 'image'
                ? normalizeOptionalMessage(parsed.messageTemplate)
                : normalizeSubscribeMessageTemplate(messageTemplates[0] || parsed.messageTemplate),
        alertNew: parsed.alertNew !== false,
        alertResub: parsed.alertResub !== false,
        alertGift: parsed.alertGift !== false,
        showTierBadge: parsed.showTierBadge !== false,
        showMonthsBadge: parsed.showMonthsBadge !== false,
        showGiftBadge: parsed.showGiftBadge !== false,
        tierDisplay: parsed.tierDisplay === 'raw' ? 'raw' : 'label',
        layoutAlign: normalizeLayoutAlign(parsed.layoutAlign),
        ...migrateSubscribeLayerOffsets(parsed),
        fontSize: normalizeBitsFontSize(parsed.fontSize),
        fontFamily: normalizeBitsFontFamily(parsed.fontFamily),
        textBold: normalizeSubscribeBool(parsed.textBold, DEFAULT_SUBSCRIBE_ALERT_URL.textBold),
        textItalic: normalizeSubscribeBool(parsed.textItalic, false),
        textUnderline: normalizeSubscribeBool(parsed.textUnderline, false),
        textUppercase: normalizeSubscribeBool(parsed.textUppercase, false),
        textShadow: normalizeSubscribeBool(parsed.textShadow, false),
        enterAnim: normalizeSubscribeAnim(parsed.enterAnim, DEFAULT_SUBSCRIBE_ALERT_URL.enterAnim),
        exitAnim: normalizeSubscribeAnim(parsed.exitAnim, DEFAULT_SUBSCRIBE_ALERT_URL.exitAnim),
        animSpeed: normalizeSubscribeAnimSpeed(parsed.animSpeed),
        showAvatar: parsed.showAvatar !== false,
        avatarSize: normalizeSubscribeAvatarSize(parsed.avatarSize),
        avatarShape: normalizeSubscribeAvatarShape(parsed.avatarShape),
        textColor: normalizeSubscribeOverlayColor(parsed.textColor),
        cardBg: normalizeSubscribeOverlayColor(parsed.cardBg),
        ignoreKnownBots: parsed.ignoreKnownBots !== false,
        blockedLogins: normalizeBlockedLogins(parsed.blockedLogins)
    };
}

export function readSubscribeAlertPrefs(userId?: string): SubscribeAlertUrlConfig {
    try {
        const raw = readScopedPref(SUBSCRIBE_ALERT_PREF, userId);
        if (!raw) return { ...DEFAULT_SUBSCRIBE_ALERT_URL };
        return normalizeSubscribeAlertConfig(JSON.parse(raw) as Partial<SubscribeAlertUrlConfig>);
    } catch {
        return { ...DEFAULT_SUBSCRIBE_ALERT_URL };
    }
}

export function writeSubscribeAlertPrefs(userId: string | undefined, next: SubscribeAlertUrlConfig) {
    writeScopedPref(SUBSCRIBE_ALERT_PREF, userId, JSON.stringify(next));
}

export function patchSubscribeAlertPrefs(
    userId: string | undefined,
    patch: Partial<SubscribeAlertUrlConfig>
): SubscribeAlertUrlConfig {
    const next = normalizeSubscribeAlertConfig({ ...readSubscribeAlertPrefs(userId), ...patch });
    writeSubscribeAlertPrefs(userId, next);
    return next;
}
