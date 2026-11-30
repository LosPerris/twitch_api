import {
    get as cacheGet,
    setStrict,
    setIfAbsent
} from '../../core/database/cacheService';
import { CACHE_TTL_MATRIX } from '../../core/config/cacheTtl';
import { logger } from '../../core/utils/logger';
import { normalizeTwitchCdnAvatarUrl } from '../../core/utils/validationHelpers';
import { overlayStateKey } from '../../core/overlay/keys';
import { broadcastOverlayState } from '../../core/overlay/overlayRealtime';
import * as apiService from '../twitch/twitch.service';
import { resolveClipPlaybackUrl } from '../twitch/twitchClipPlayback';
import {
    listShoutoutClipCandidates,
    resolveShoutoutDurationMs,
    sanitizeShoutoutOverlaySettings,
    sanitizeTwitchClipId,
    sanitizeTwitchClipPlaybackUrl,
    sanitizeTwitchGameId,
    clipThumbnailToMp4Url,
    shoutoutDedupKey,
    SHOUTOUT_CLIP_BATCH,
    SHOUTOUT_DEDUP_TTL_SEC
} from './shoutoutOverlay.logic';

export const SHOUTOUT_TOOL = 'shoutout' as const;

export interface ShoutoutOverlayLast {
    id: string;
    clipId: string;
    videoUrl?: string;
    login: string;
    displayName: string;
    avatarUrl?: string;
    gameName: string;
    gameId?: string;
    /** CDN Twitch — portada de categoría (Helix box_art_url). */
    boxArtUrl?: string;
    durationMs: number;
    at: number;
}

function truncate(s: string, max: number): string {
    return s.trim().slice(0, max);
}

async function resolveVideoForClip(clipId: string, thumbnailUrl?: string): Promise<string | null> {
    const fromGql = await resolveClipPlaybackUrl(clipId);
    if (fromGql) return fromGql;
    return sanitizeTwitchClipPlaybackUrl(clipThumbnailToMp4Url(thumbnailUrl || '')) || null;
}

/**
 * Tras responder el texto del !so: si el overlay está activo en el panel,
 * elige un clip (MP4 firmado) y lo empuja al estado OBS. Nunca lanza hacia el caller.
 */
export async function publishShoutoutOverlay(input: {
    userId: string;
    token: string;
    touser: string;
    gameName: string;
    /** Helix game_id del canal (o del clip). El overlay pide el box art a CDN Twitch. */
    gameId?: string;
    skipDedup?: boolean;
}): Promise<'published' | 'disabled' | 'deduped' | 'no_clips' | 'error'> {
    const userId = input.userId;
    const touser = truncate(input.touser, 25).toLowerCase();
    if (!userId || !touser) return 'error';

    const key = overlayStateKey(userId, SHOUTOUT_TOOL);
    let prev: Record<string, unknown> = {};
    try {
        const existing = await cacheGet(key);
        if (existing && typeof existing === 'object') prev = existing as Record<string, unknown>;
    } catch {
        /* ignore */
    }

    const settings = sanitizeShoutoutOverlaySettings(prev);
    if (!settings.enabled) return 'disabled';

    if (!input.skipDedup) {
        const claimed = await setIfAbsent(
            shoutoutDedupKey(userId, touser),
            '1',
            SHOUTOUT_DEDUP_TTL_SEC
        );
        if (claimed === 'exists') return 'deduped';
    }

    try {
        const [clips, userInfo] = await Promise.all([
            apiService.getClips(touser, SHOUTOUT_CLIP_BATCH, input.token),
            apiService.getUserInfo(touser, input.token).catch(() => null)
        ]);

        const candidates = listShoutoutClipCandidates(clips || [], settings.clipMode);
        let picked: {
            clipId: string;
            videoUrl?: string;
            duration: number;
            broadcasterName: string;
            gameId?: string;
        } | null = null;

        for (const clip of candidates) {
            const clipId = sanitizeTwitchClipId(clip.id);
            if (!clipId) continue;
            const videoUrl = await resolveVideoForClip(clipId, clip.thumbnail_url);
            if (!videoUrl) continue;
            picked = {
                clipId,
                videoUrl,
                duration: Number(clip.duration) || 30,
                broadcasterName: clip.broadcaster_name || touser,
                gameId: sanitizeTwitchGameId(clip.game_id)
            };
            break;
        }

        const at = Date.now();
        const displayName = truncate(
            userInfo?.display_name || picked?.broadcasterName || touser,
            25
        );
        const login = truncate(userInfo?.login || touser, 25);
        const avatarUrl = normalizeTwitchCdnAvatarUrl(userInfo?.profile_image_url || '');
        // Preferir categoría del clip (coincide con el video); canal como respaldo.
        const gameId =
            picked?.gameId || sanitizeTwitchGameId(input.gameId) || undefined;
        const gameInfo = gameId
            ? await apiService.resolveTwitchGameInfo(gameId, input.token)
            : null;
        const gameName = truncate(
            gameInfo?.name || input.gameName || 'Just Chatting',
            40
        );
        const boxArtUrl =
            apiService.sanitizeTwitchBoxArtUrl(gameInfo?.boxArtUrl) ||
            (gameId
                ? apiService.sanitizeTwitchBoxArtUrl(
                      `https://static-cdn.jtvnw.net/ttv-boxart/${gameId}-144x192.jpg`
                  )
                : '') ||
            undefined;

        if (!picked) {
            if (settings.fallback !== 'avatar' || !avatarUrl) return 'no_clips';
            const durationMs = resolveShoutoutDurationMs(12, settings.maxDurationSec);
            const lastShoutout: ShoutoutOverlayLast = {
                id: `${at}-avatar-${login}`,
                clipId: 'avatar',
                login,
                displayName,
                avatarUrl,
                gameName,
                ...(gameId ? { gameId } : {}),
                ...(boxArtUrl ? { boxArtUrl } : {}),
                durationMs,
                at
            };
            const nextState = {
                ...settings,
                lastShoutout,
                updatedAt: at
            };
            await setStrict(key, nextState, CACHE_TTL_MATRIX.OVERLAY_STATE.default);
            await broadcastOverlayState(userId, SHOUTOUT_TOOL, nextState);
            return 'published';
        }

        const durationMs = resolveShoutoutDurationMs(picked.duration, settings.maxDurationSec);
        const lastShoutout: ShoutoutOverlayLast = {
            id: `${at}-${picked.clipId}`,
            clipId: picked.clipId,
            ...(picked.videoUrl ? { videoUrl: picked.videoUrl } : {}),
            login,
            displayName,
            ...(avatarUrl ? { avatarUrl } : {}),
            gameName,
            ...(gameId ? { gameId } : {}),
            ...(boxArtUrl ? { boxArtUrl } : {}),
            durationMs,
            at
        };

        const nextState = {
            ...settings,
            lastShoutout,
            updatedAt: at
        };

        await setStrict(key, nextState, CACHE_TTL_MATRIX.OVERLAY_STATE.default);
        await broadcastOverlayState(userId, SHOUTOUT_TOOL, nextState);
        return 'published';
    } catch (e) {
        logger.warn('shoutout overlay: no se pudo publicar clip', e);
        return 'error';
    }
}
