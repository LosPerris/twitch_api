import axios from 'axios';
import { get as cacheGet, set as cacheSet } from '../../core/database/cacheService';
import { logger } from '../../core/utils/logger';
import { sanitizeTwitchClipPlaybackUrl } from './clipMediaUrl';

/**
 * Client-ID público del front de Twitch (no es secreto de app).
 * Las persisted queries GQL de clips lo esperan; el Client-ID de Helix suele fallar.
 */
const TWITCH_WEB_CLIENT_ID = 'kimne78kx3ncx6brgo4mv6wki5h1ko';

/** Hash actual (streamlink) — con platform:web. */
const CLIP_TOKEN_HASH_PRIMARY =
    '993d9a5131f15a37bd16f32342c44ed1e0b1a9b968c6afdb662d2cddd595f6c5';
/** Hash legacy — fallback si Twitch depreca el primary. */
const CLIP_TOKEN_HASH_FALLBACK =
    '36b89d2507fce29e5ca551df756d27c1cfe079e2609642b4390aa4c35796eb11';

const PLAYBACK_CACHE_TTL_SEC = 20 * 60;
const PREFERRED_QUALITIES = ['720', '480', '360', '1080', '160'];

type ClipQuality = { quality?: string; sourceURL?: string; frameRate?: number };
type ClipTokenPayload = {
    data?: {
        clip?: {
            playbackAccessToken?: { signature?: string; value?: string };
            videoQualities?: ClipQuality[];
        } | null;
    };
};

function playbackCacheKey(slug: string): string {
    return `cache:clip:playback:${slug.toLowerCase()}`;
}

function pickQualityUrl(qualities: ClipQuality[]): string | null {
    const usable = qualities.filter((q) => typeof q.sourceURL === 'string' && q.sourceURL.trim());
    if (!usable.length) return null;
    for (const pref of PREFERRED_QUALITIES) {
        const hit = usable.find((q) => String(q.quality || '') === pref);
        if (hit?.sourceURL) return hit.sourceURL.trim();
    }
    return usable[0].sourceURL!.trim();
}

async function fetchClipPlaybackRaw(
    slug: string,
    hash: string,
    withPlatform: boolean
): Promise<string | null> {
    const body = {
        operationName: 'VideoAccessToken_Clip',
        variables: withPlatform ? { slug, platform: 'web' } : { slug },
        extensions: {
            persistedQuery: { version: 1, sha256Hash: hash }
        }
    };

    const res = await axios.post<ClipTokenPayload>('https://gql.twitch.tv/gql', body, {
        headers: {
            'Content-Type': 'application/json',
            'Client-ID': TWITCH_WEB_CLIENT_ID
        },
        timeout: 8_000,
        validateStatus: (s) => s >= 200 && s < 500
    });

    if (res.status >= 400) return null;

    const clip = res.data?.data?.clip;
    if (!clip) return null;
    const sourceUrl = pickQualityUrl(clip.videoQualities || []);
    const sig = clip.playbackAccessToken?.signature?.trim();
    const token = clip.playbackAccessToken?.value?.trim();
    if (!sourceUrl || !sig || !token) return null;

    const url = new URL(sourceUrl);
    url.searchParams.set('sig', sig);
    url.searchParams.set('token', token);
    return sanitizeTwitchClipPlaybackUrl(url.toString()) || null;
}

/**
 * Resuelve MP4 firmado de un clip (GQL VideoAccessToken_Clip).
 * Las URLs legacy thumbnail→.mp4 suelen 403; esto es lo que usan overlays modernos.
 */
export async function resolveClipPlaybackUrl(slug: string): Promise<string | null> {
    const id = slug.trim();
    if (!id || id.length > 200) return null;

    try {
        const cached = await cacheGet<string>(playbackCacheKey(id));
        if (typeof cached === 'string' && sanitizeTwitchClipPlaybackUrl(cached)) {
            return cached;
        }
    } catch {
        /* ignore */
    }

    const attempts: Array<{ hash: string; withPlatform: boolean }> = [
        { hash: CLIP_TOKEN_HASH_PRIMARY, withPlatform: true },
        { hash: CLIP_TOKEN_HASH_FALLBACK, withPlatform: false },
        { hash: CLIP_TOKEN_HASH_FALLBACK, withPlatform: true }
    ];

    for (const attempt of attempts) {
        try {
            const url = await fetchClipPlaybackRaw(id, attempt.hash, attempt.withPlatform);
            if (!url) continue;
            try {
                await cacheSet(playbackCacheKey(id), url, PLAYBACK_CACHE_TTL_SEC);
            } catch {
                /* ignore */
            }
            return url;
        } catch (e) {
            logger.debug('clip playback GQL attempt failed', {
                slug: id.slice(0, 40),
                hash: attempt.hash.slice(0, 8),
                err: e instanceof Error ? e.message : 'unknown'
            });
        }
    }

    return null;
}
