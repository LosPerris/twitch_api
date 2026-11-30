/**
 * Política única de hosts/URLs de clips Twitch (Helix thumbnails + GQL/CloudFront).
 * Usado por shoutout overlay y resolución de playback — no acoplar a features de comandos.
 */

const CLIP_ID_RE = /^[A-Za-z0-9_-]{1,200}$/;
const PREVIEW_SUFFIX_RE = /-preview-[^/.]+\.(?:jpg|jpeg|png|webp)$/i;

/** Firmadas GQL llevan token+sig largos (CloudFront). */
export const TWITCH_CLIP_VIDEO_URL_MAX = 4096;

export function isTrustedClipMediaHost(host: string): boolean {
    const h = host.toLowerCase();
    return (
        h.endsWith('.twitch.tv') ||
        h.endsWith('.jtvnw.net') ||
        h.endsWith('.twitchcdn.net') ||
        h.endsWith('.cloudfront.net')
    );
}

export function sanitizeTwitchClipId(raw: unknown): string {
    const id = String(raw ?? '').trim();
    return CLIP_ID_RE.test(id) ? id : '';
}

/** Helix thumbnail → MP4 legacy (hoy suele 403; solo fallback). */
export function clipThumbnailToMp4Url(thumbnailUrl: string): string | null {
    if (!thumbnailUrl) return null;
    try {
        const url = new URL(thumbnailUrl);
        if (url.protocol !== 'https:' || !isTrustedClipMediaHost(url.hostname)) {
            return null;
        }
        let path = url.pathname;
        if (PREVIEW_SUFFIX_RE.test(path)) {
            path = path.replace(PREVIEW_SUFFIX_RE, '.mp4');
        } else if (/\/AT-cm/i.test(path) && /\.(?:jpg|jpeg|png|webp)$/i.test(path)) {
            path = path.replace(/\.(?:jpg|jpeg|png|webp)$/i, '.mp4');
        } else {
            return null;
        }
        url.pathname = path;
        url.search = '';
        url.hash = '';
        const out = url.toString();
        return out.length <= TWITCH_CLIP_VIDEO_URL_MAX ? out : null;
    } catch {
        return null;
    }
}

/** URL de reproducción (GQL firmada en CloudFront o CDN Twitch). */
export function sanitizeTwitchClipPlaybackUrl(raw: unknown): string {
    const url = String(raw ?? '').trim();
    if (!url || url.length > TWITCH_CLIP_VIDEO_URL_MAX || !url.startsWith('https://')) return '';
    try {
        const parsed = new URL(url);
        if (parsed.protocol !== 'https:' || !isTrustedClipMediaHost(parsed.hostname)) {
            return '';
        }
        const path = parsed.pathname.toLowerCase();
        if (!path.endsWith('.mp4') && !path.includes('.mp4')) return '';
        return parsed.toString().slice(0, TWITCH_CLIP_VIDEO_URL_MAX);
    } catch {
        return '';
    }
}
