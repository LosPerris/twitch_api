import * as cacheService from '../../core/database/cacheService';
import { CACHE_TTL_MATRIX } from '../../core/config/cacheTtl';
import { apiClient, getHeaders, handleTwitchError, recordSuccess } from './twitchClient';

export type TwitchGameInfo = {
    id: string;
    name: string;
    /** URL lista para <img> (width×height ya sustituidos). */
    boxArtUrl: string;
};

const BOX_ART_W = 144;
const BOX_ART_H = 192;

function sanitizeGameId(raw: unknown): string {
    const id = String(raw ?? '').replace(/\D/g, '');
    return id.length > 0 && id.length <= 20 ? id : '';
}

/** Solo CDN Twitch de box art / static. */
export function sanitizeTwitchBoxArtUrl(raw: unknown): string {
    const s = typeof raw === 'string' ? raw.trim() : '';
    if (!s || s.length > 512) return '';
    try {
        const u = new URL(s);
        if (u.protocol !== 'https:') return '';
        const host = u.hostname.toLowerCase();
        if (host !== 'static-cdn.jtvnw.net' && !host.endsWith('.jtvnw.net')) return '';
        if (!u.pathname.toLowerCase().includes('ttv-boxart')) return '';
        return u.toString();
    } catch {
        return '';
    }
}

function materializeBoxArtUrl(template: string, gameId: string): string {
    const fromTemplate = template
        .replace(/\{width\}/gi, String(BOX_ART_W))
        .replace(/\{height\}/gi, String(BOX_ART_H));
    const sanitized = sanitizeTwitchBoxArtUrl(fromTemplate);
    if (sanitized) return sanitized;
    const id = sanitizeGameId(gameId);
    if (!id) return '';
    return sanitizeTwitchBoxArtUrl(
        `https://static-cdn.jtvnw.net/ttv-boxart/${id}-${BOX_ART_W}x${BOX_ART_H}.jpg`
    );
}

/**
 * Helix Get Games — nombre + box art (cache 24h por id).
 * https://dev.twitch.tv/docs/api/reference#get-games
 */
export async function getGamesByIds(
    ids: string[],
    token: string
): Promise<Map<string, TwitchGameInfo>> {
    const out = new Map<string, TwitchGameInfo>();
    const unique = [...new Set(ids.map((id) => sanitizeGameId(id)).filter(Boolean))].slice(
        0,
        20
    );
    if (!unique.length || !token) return out;

    const missing: string[] = [];
    await Promise.all(
        unique.map(async (id) => {
            const cacheKey = `twitch:game:${id}`;
            try {
                const cached = (await cacheService.get(cacheKey)) as TwitchGameInfo | null;
                if (cached?.id && cached.name) {
                    out.set(id, {
                        id: cached.id,
                        name: cached.name,
                        boxArtUrl: sanitizeTwitchBoxArtUrl(cached.boxArtUrl) || cached.boxArtUrl
                    });
                    return;
                }
            } catch {
                /* ignore */
            }
            missing.push(id);
        })
    );

    if (!missing.length) return out;

    try {
        const headers = getHeaders(token);
        const qs = new URLSearchParams();
        for (const id of missing) qs.append('id', id);
        const response = await apiClient.get(
            `https://api.twitch.tv/helix/games?${qs.toString()}`,
            { headers }
        );
        recordSuccess();
        const rows = (response.data?.data || []) as Array<{
            id?: string;
            name?: string;
            box_art_url?: string;
        }>;
        await Promise.all(
            rows.map(async (row) => {
                const id = sanitizeGameId(row.id);
                if (!id) return;
                const name = String(row.name || '').trim().slice(0, 80);
                if (!name) return;
                const boxArtUrl = materializeBoxArtUrl(String(row.box_art_url || ''), id);
                const info: TwitchGameInfo = { id, name, boxArtUrl };
                out.set(id, info);
                try {
                    await cacheService.set(
                        `twitch:game:${id}`,
                        info,
                        CACHE_TTL_MATRIX.TWITCH_GAME.default
                    );
                } catch {
                    /* ignore */
                }
            })
        );
    } catch (error) {
        return handleTwitchError(error, `getGamesByIds(${missing.join(',')})`);
    }

    return out;
}

export async function resolveTwitchGameInfo(
    gameId: string | undefined,
    token: string
): Promise<TwitchGameInfo | null> {
    const id = sanitizeGameId(gameId);
    if (!id) return null;
    try {
        const map = await getGamesByIds([id], token);
        return map.get(id) ?? null;
    } catch {
        return null;
    }
}
