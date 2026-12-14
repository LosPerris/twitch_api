import { readScopedPref, writeScopedPref } from '@/core/session/localPrefs';
import { resolveAlertChrome } from '@/features/alerts/lib/alertChrome';
import { normalizeConfettiSound } from '@/features/alerts/lib/bitsConfettiSound';
import {
    DEFAULT_RAID_ALERT_URL,
    RAID_ALERT_PREF,
    normalizeAlertSoundVolume,
    normalizeBitsFontFamily,
    normalizeBitsFontSize,
    normalizeBlockedLogins,
    normalizeRaidAnim,
    normalizeRaidAnimSpeed,
    normalizeRaidAvatarShape,
    normalizeRaidAvatarSize,
    migrateRaidLayerOffsets,
    normalizeRaidBool,
    normalizeRaidHoldSec,
    normalizeRaidMessageTemplate,
    normalizeRaidMessageTemplates,
    normalizeRaidOverlayColor,
    normalizeRaidReactionMode,
    normalizeImagePickMode,
    normalizeImageUrls,
    normalizeLayoutAlign,
    normalizeOptionalMessage,
    type RaidAlertUrlConfig
} from '@/features/alerts/lib/raidAlertUrl';

/** Normaliza un partial (prefs crudas / presets viejos) al shape completo. */
export function normalizeRaidAlertConfig(
    parsed: Partial<RaidAlertUrlConfig> | null | undefined
): RaidAlertUrlConfig {
    if (!parsed) return { ...DEFAULT_RAID_ALERT_URL };
    const reactionMode = normalizeRaidReactionMode(parsed.reactionMode);
    const imageUrls = normalizeImageUrls(parsed.imageUrls, parsed.imageUrl);
    const messageTemplates = normalizeRaidMessageTemplates(
        parsed.messageTemplates,
        parsed.messageTemplate
    );
    return {
        cooldownSec: Math.min(
            3600,
            Math.max(0, Number(parsed.cooldownSec) || DEFAULT_RAID_ALERT_URL.cooldownSec)
        ),
        announceChat: parsed.announceChat !== false,
        confetti: parsed.confetti === true,
        confettiSound: normalizeConfettiSound(parsed.confettiSound),
        alertSound: normalizeConfettiSound(
            parsed.alertSound ?? DEFAULT_RAID_ALERT_URL.alertSound
        ),
        alertSoundVolume: normalizeAlertSoundVolume(
            parsed.alertSoundVolume,
            DEFAULT_RAID_ALERT_URL.alertSoundVolume
        ),
        ...resolveAlertChrome(parsed),
        holdSec: normalizeRaidHoldSec(parsed.holdSec),
        reactionMode,
        imageUrl: imageUrls[0] || '',
        imageUrls,
        imagePickMode: normalizeImagePickMode(parsed.imagePickMode),
        messageTemplates,
        messageTemplate:
            reactionMode === 'image'
                ? normalizeOptionalMessage(parsed.messageTemplate)
                : normalizeRaidMessageTemplate(messageTemplates[0] || parsed.messageTemplate),
        layoutAlign: normalizeLayoutAlign(parsed.layoutAlign),
        ...migrateRaidLayerOffsets(parsed),
        fontSize: normalizeBitsFontSize(parsed.fontSize),
        fontFamily: normalizeBitsFontFamily(parsed.fontFamily),
        textBold: normalizeRaidBool(parsed.textBold, DEFAULT_RAID_ALERT_URL.textBold),
        textItalic: normalizeRaidBool(parsed.textItalic, false),
        textUnderline: normalizeRaidBool(parsed.textUnderline, false),
        textUppercase: normalizeRaidBool(parsed.textUppercase, false),
        textShadow: normalizeRaidBool(parsed.textShadow, false),
        enterAnim: normalizeRaidAnim(parsed.enterAnim, DEFAULT_RAID_ALERT_URL.enterAnim),
        exitAnim: normalizeRaidAnim(parsed.exitAnim, DEFAULT_RAID_ALERT_URL.exitAnim),
        animSpeed: normalizeRaidAnimSpeed(parsed.animSpeed),
        showAvatar: parsed.showAvatar !== false,
        showViewersBadge: parsed.showViewersBadge !== false,
        avatarSize: normalizeRaidAvatarSize(parsed.avatarSize),
        avatarShape: normalizeRaidAvatarShape(parsed.avatarShape),
        textColor: normalizeRaidOverlayColor(parsed.textColor),
        cardBg: normalizeRaidOverlayColor(parsed.cardBg),
        ignoreKnownBots: parsed.ignoreKnownBots !== false,
        blockedLogins: normalizeBlockedLogins(parsed.blockedLogins)
    };
}

export function readRaidAlertPrefs(userId?: string): RaidAlertUrlConfig {
    try {
        const raw = readScopedPref(RAID_ALERT_PREF, userId);
        if (!raw) return { ...DEFAULT_RAID_ALERT_URL };
        return normalizeRaidAlertConfig(JSON.parse(raw) as Partial<RaidAlertUrlConfig>);
    } catch {
        return { ...DEFAULT_RAID_ALERT_URL };
    }
}

export function writeRaidAlertPrefs(userId: string | undefined, next: RaidAlertUrlConfig) {
    writeScopedPref(RAID_ALERT_PREF, userId, JSON.stringify(next));
}

export function patchRaidAlertPrefs(
    userId: string | undefined,
    patch: Partial<RaidAlertUrlConfig>
): RaidAlertUrlConfig {
    const next = normalizeRaidAlertConfig({ ...readRaidAlertPrefs(userId), ...patch });
    writeRaidAlertPrefs(userId, next);
    return next;
}
