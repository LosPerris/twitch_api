import type { ShoutoutOverlayLast, ShoutoutOverlayState } from '@/features/overlay/lib/types';
import { emptyShoutoutOverlayState } from '@/features/overlay/lib/types';
import {
    clampAccentColor,
    clampOverlayColor,
    clampExitDelaySec,
    clampHudOpacity,
    clampMaxDurationSec,
    clampMessage,
    clampScalePercent,
    clampVolume,
    parseAnim,
    parseAnimSpeed,
    parseAvatarShape,
    parseAvatarSize,
    parseClipMode,
    parseCornerRadius,
    parseFallback,
    parseFontSize,
    parseFrameAlign,
    parseFrameStyle,
    parseHudPosition,
    resolveHudOffset,
    DEFAULT_LOGO_OFFSET,
    DEFAULT_NAME_OFFSET,
    DEFAULT_MESSAGE_OFFSET,
    DEFAULT_BOX_ART_OFFSET
} from '@/features/commands/lib/shoutoutOverlaySchema';

/** Normaliza estado desde KV / panel (defaults seguros). */
export function normalizeShoutoutOverlayState(raw: unknown): ShoutoutOverlayState {
    const base = emptyShoutoutOverlayState();
    if (!raw || typeof raw !== 'object') return base;
    const o = raw as Record<string, unknown>;
    const hudPosition = parseHudPosition(o.hudPosition);
    const logoPosition = parseHudPosition(o.logoPosition ?? o.hudPosition);
    const namePosition = parseHudPosition(o.namePosition ?? o.hudPosition);
    const messagePosition = parseHudPosition(o.messagePosition ?? o.hudPosition);
    const boxArtPosition = parseHudPosition(o.boxArtPosition ?? 'br');
    return {
        enabled: o.enabled === true,
        clipMode: parseClipMode(o.clipMode),
        volume: clampVolume(o.volume),
        maxDurationSec: clampMaxDurationSec(o.maxDurationSec),
        fallback: parseFallback(o.fallback),
        showLogo: o.showLogo !== false,
        showGame: o.showGame !== false,
        showBoxArt: o.showBoxArt !== false,
        showMessage: o.showMessage !== false,
        message:
            o.message === undefined || o.message === null
                ? base.message
                : clampMessage(o.message),
        accentColor: clampAccentColor(o.accentColor),
        nameColor: clampOverlayColor(o.nameColor),
        gameColor: clampOverlayColor(o.gameColor),
        messageTextColor: clampOverlayColor(o.messageTextColor),
        chipColor: clampOverlayColor(o.chipColor),
        messageBgColor: clampOverlayColor(o.messageBgColor),
        enterAnim: parseAnim(o.enterAnim, 'slide'),
        exitAnim: parseAnim(o.exitAnim, 'fade'),
        animSpeed: parseAnimSpeed(o.animSpeed),
        showProgress: o.showProgress !== false,
        hudPosition,
        logoPosition,
        namePosition,
        messagePosition,
        boxArtPosition,
        logoOffset: resolveHudOffset(o.logoOffset, logoPosition, 'tl', DEFAULT_LOGO_OFFSET),
        nameOffset: resolveHudOffset(o.nameOffset, namePosition, 'tl', DEFAULT_NAME_OFFSET),
        messageOffset: resolveHudOffset(
            o.messageOffset,
            messagePosition,
            'tl',
            DEFAULT_MESSAGE_OFFSET
        ),
        boxArtOffset: resolveHudOffset(
            o.boxArtOffset,
            boxArtPosition,
            'br',
            DEFAULT_BOX_ART_OFFSET
        ),
        boxArtSize: parseAvatarSize(o.boxArtSize),
        scalePercent: clampScalePercent(o.scalePercent),
        exitDelaySec: clampExitDelaySec(o.exitDelaySec),
        avatarSize: parseAvatarSize(o.avatarSize),
        avatarShape: parseAvatarShape(o.avatarShape),
        hudOpacity: clampHudOpacity(o.hudOpacity),
        fontSize: parseFontSize(o.fontSize),
        frameAlign: parseFrameAlign(o.frameAlign),
        frameStyle: parseFrameStyle(o.frameStyle),
        cornerRadius: parseCornerRadius(o.cornerRadius),
        shadow: o.shadow !== false,
        lastShoutout:
            o.lastShoutout && typeof o.lastShoutout === 'object'
                ? (o.lastShoutout as ShoutoutOverlayLast)
                : null,
        updatedAt: typeof o.updatedAt === 'number' ? o.updatedAt : Date.now()
    };
}

/** Solo settings del panel — sin lastShoutout, para no re-disparar el clip en OBS. */
export function shoutoutSettingsPayload(
    state: ShoutoutOverlayState
): Omit<ShoutoutOverlayState, 'lastShoutout' | 'updatedAt'> & {
    updatedAt: number;
} {
    return {
        enabled: state.enabled,
        clipMode: state.clipMode,
        volume: clampVolume(state.volume),
        maxDurationSec: clampMaxDurationSec(state.maxDurationSec),
        fallback: parseFallback(state.fallback),
        showLogo: state.showLogo !== false,
        showGame: state.showGame !== false,
        showBoxArt: state.showBoxArt !== false,
        showMessage: state.showMessage !== false,
        message: clampMessage(state.message),
        accentColor: clampAccentColor(state.accentColor),
        nameColor: clampOverlayColor(state.nameColor),
        gameColor: clampOverlayColor(state.gameColor),
        messageTextColor: clampOverlayColor(state.messageTextColor),
        chipColor: clampOverlayColor(state.chipColor),
        messageBgColor: clampOverlayColor(state.messageBgColor),
        enterAnim: parseAnim(state.enterAnim, 'slide'),
        exitAnim: parseAnim(state.exitAnim, 'fade'),
        animSpeed: parseAnimSpeed(state.animSpeed),
        showProgress: state.showProgress !== false,
        hudPosition: parseHudPosition(state.hudPosition),
        logoPosition: parseHudPosition(state.logoPosition ?? state.hudPosition),
        namePosition: parseHudPosition(state.namePosition ?? state.hudPosition),
        messagePosition: parseHudPosition(state.messagePosition ?? state.hudPosition),
        boxArtPosition: parseHudPosition(state.boxArtPosition ?? 'br'),
        logoOffset: resolveHudOffset(
            state.logoOffset,
            state.logoPosition,
            'tl',
            DEFAULT_LOGO_OFFSET
        ),
        nameOffset: resolveHudOffset(
            state.nameOffset,
            state.namePosition,
            'tl',
            DEFAULT_NAME_OFFSET
        ),
        messageOffset: resolveHudOffset(
            state.messageOffset,
            state.messagePosition,
            'tl',
            DEFAULT_MESSAGE_OFFSET
        ),
        boxArtOffset: resolveHudOffset(
            state.boxArtOffset,
            state.boxArtPosition,
            'br',
            DEFAULT_BOX_ART_OFFSET
        ),
        boxArtSize: parseAvatarSize(state.boxArtSize),
        scalePercent: clampScalePercent(state.scalePercent),
        exitDelaySec: clampExitDelaySec(state.exitDelaySec),
        avatarSize: parseAvatarSize(state.avatarSize),
        avatarShape: parseAvatarShape(state.avatarShape),
        hudOpacity: clampHudOpacity(state.hudOpacity),
        fontSize: parseFontSize(state.fontSize),
        frameAlign: parseFrameAlign(state.frameAlign),
        frameStyle: parseFrameStyle(state.frameStyle),
        cornerRadius: parseCornerRadius(state.cornerRadius),
        shadow: state.shadow !== false,
        updatedAt: Date.now()
    };
}