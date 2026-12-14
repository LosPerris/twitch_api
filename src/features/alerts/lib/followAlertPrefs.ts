import { readScopedPref, writeScopedPref } from '@/core/session/localPrefs';
import { normalizeConfettiSound } from '@/features/alerts/lib/bitsConfettiSound';
import {
    DEFAULT_FOLLOW_ALERT_URL,
    FOLLOW_ALERT_PREF,
    normalizeAlertSoundVolume,
    normalizeBitsFontFamily,
    normalizeBitsFontSize,
    normalizeBlockedLogins,
    normalizeFollowAnim,
    normalizeFollowAnimSpeed,
    normalizeFollowAvatarShape,
    normalizeFollowAvatarSize,
    migrateFollowLayerOffsets,
    normalizeFollowBool,
    resolveFollowChrome,
    normalizeFollowHoldSec,
    normalizeFollowMessageTemplate,
    normalizeFollowMessageTemplates,
    normalizeFollowOverlayColor,
    normalizeFollowReactionMode,
    normalizeImagePickMode,
    normalizeImageUrls,
    normalizeLayoutAlign,
    normalizeOptionalMessage,
    type FollowAlertUrlConfig
} from '@/features/alerts/lib/followAlertUrl';

/** Normaliza un partial (prefs crudas / presets viejos) al shape completo. */
export function normalizeFollowAlertConfig(
    parsed: Partial<FollowAlertUrlConfig> | null | undefined
): FollowAlertUrlConfig {
    if (!parsed) return { ...DEFAULT_FOLLOW_ALERT_URL };
    const reactionMode = normalizeFollowReactionMode(parsed.reactionMode);
    const imageUrls = normalizeImageUrls(parsed.imageUrls, parsed.imageUrl);
    const messageTemplates = normalizeFollowMessageTemplates(
        parsed.messageTemplates,
        parsed.messageTemplate
    );
    return {
        cooldownSec: Math.min(
            3600,
            Math.max(0, Number(parsed.cooldownSec) || DEFAULT_FOLLOW_ALERT_URL.cooldownSec)
        ),
        announceChat: parsed.announceChat !== false,
        confetti: parsed.confetti === true,
        confettiSound: normalizeConfettiSound(parsed.confettiSound),
        alertSound: normalizeConfettiSound(
            parsed.alertSound ?? DEFAULT_FOLLOW_ALERT_URL.alertSound
        ),
        alertSoundVolume: normalizeAlertSoundVolume(
            parsed.alertSoundVolume,
            DEFAULT_FOLLOW_ALERT_URL.alertSoundVolume
        ),
        ...resolveFollowChrome(parsed),
        holdSec: normalizeFollowHoldSec(parsed.holdSec),
        reactionMode,
        imageUrl: imageUrls[0] || '',
        imageUrls,
        imagePickMode: normalizeImagePickMode(parsed.imagePickMode),
        messageTemplates,
        messageTemplate:
            reactionMode === 'image'
                ? normalizeOptionalMessage(parsed.messageTemplate)
                : normalizeFollowMessageTemplate(messageTemplates[0] || parsed.messageTemplate),
        layoutAlign: normalizeLayoutAlign(parsed.layoutAlign),
        ...migrateFollowLayerOffsets(parsed),
        fontSize: normalizeBitsFontSize(parsed.fontSize),
        fontFamily: normalizeBitsFontFamily(parsed.fontFamily),
        textBold: normalizeFollowBool(parsed.textBold, DEFAULT_FOLLOW_ALERT_URL.textBold),
        textItalic: normalizeFollowBool(parsed.textItalic, false),
        textUnderline: normalizeFollowBool(parsed.textUnderline, false),
        textUppercase: normalizeFollowBool(parsed.textUppercase, false),
        textShadow: normalizeFollowBool(parsed.textShadow, false),
        enterAnim: normalizeFollowAnim(parsed.enterAnim, DEFAULT_FOLLOW_ALERT_URL.enterAnim),
        exitAnim: normalizeFollowAnim(parsed.exitAnim, DEFAULT_FOLLOW_ALERT_URL.exitAnim),
        animSpeed: normalizeFollowAnimSpeed(parsed.animSpeed),
        showAvatar: parsed.showAvatar !== false,
        avatarSize: normalizeFollowAvatarSize(parsed.avatarSize),
        avatarShape: normalizeFollowAvatarShape(parsed.avatarShape),
        textColor: normalizeFollowOverlayColor(parsed.textColor),
        cardBg: normalizeFollowOverlayColor(parsed.cardBg),
        ignoreKnownBots: parsed.ignoreKnownBots !== false,
        blockedLogins: normalizeBlockedLogins(parsed.blockedLogins)
    };
}

export function readFollowAlertPrefs(userId?: string): FollowAlertUrlConfig {
    try {
        const raw = readScopedPref(FOLLOW_ALERT_PREF, userId);
        if (!raw) return { ...DEFAULT_FOLLOW_ALERT_URL };
        return normalizeFollowAlertConfig(JSON.parse(raw) as Partial<FollowAlertUrlConfig>);
    } catch {
        return { ...DEFAULT_FOLLOW_ALERT_URL };
    }
}

export function writeFollowAlertPrefs(userId: string | undefined, next: FollowAlertUrlConfig) {
    writeScopedPref(FOLLOW_ALERT_PREF, userId, JSON.stringify(next));
}

export function patchFollowAlertPrefs(
    userId: string | undefined,
    patch: Partial<FollowAlertUrlConfig>
): FollowAlertUrlConfig {
    const next = normalizeFollowAlertConfig({ ...readFollowAlertPrefs(userId), ...patch });
    writeFollowAlertPrefs(userId, next);
    return next;
}
