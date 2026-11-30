import * as cacheService from '../../core/database/cacheService';
import { resolveCache, ownerScopedCacheKey } from '../../core/config/cacheTtl';
import { apiClient, getHeaders } from './twitchClient';

export type ChatterEligibility = 'subs' | 'mods' | 'vips' | 'viewers';

type ChatterRow = {
    user_id: string;
    user_login: string;
    user_name: string;
    mod?: boolean;
    sub?: boolean;
    vip?: boolean;
};

const VALID_ELIGIBILITY = new Set<ChatterEligibility>(['subs', 'mods', 'vips', 'viewers']);

export function parseEligibilityQuery(raw?: string): 'all' | ChatterEligibility[] {
    if (!raw || raw === 'all') return 'all';

    const parts = raw
        .split(',')
        .map((s) => s.trim())
        .filter((s): s is ChatterEligibility => VALID_ELIGIBILITY.has(s as ChatterEligibility));

    if (parts.length === 0 || parts.length === 4) return 'all';
    return parts;
}

async function paginateHelixLogins(
    url: string,
    params: Record<string, string | number>,
    token: string,
    maxPages = 10
): Promise<string[]> {
    const logins: string[] = [];
    let cursor: string | undefined;
    let pages = 0;

    do {
        const response = await apiClient.get(url, {
            params: {
                ...params,
                first: 100,
                ...(cursor ? { after: cursor } : {})
            },
            headers: getHeaders(token)
        });

        const rows = response.data.data as { user_login?: string }[];
        for (const row of rows) {
            if (row.user_login) logins.push(row.user_login.toLowerCase());
        }

        cursor = response.data.pagination?.cursor;
        pages += 1;
    } while (cursor && pages < maxPages);

    return logins;
}

type EligibilityCacheOpts = {
    ownerId?: string;
    role?: string | null;
    customTtl?: number;
};

const getModeratorLogins = async (
    broadcasterId: string,
    token: string,
    cacheOpts?: EligibilityCacheOpts
): Promise<string[]> => {
    const cacheKey = ownerScopedCacheKey(cacheOpts?.ownerId, `cache:eligibility:mods:${broadcasterId}`);
    const cached = await cacheService.get<string[]>(cacheKey);
    if (cached) return cached;

    const logins = await paginateHelixLogins(
        'https://api.twitch.tv/helix/moderation/moderators',
        { broadcaster_id: broadcasterId },
        token
    );

    await cacheService.set(
        cacheKey,
        logins,
        resolveCache('ELIGIBILITY', cacheOpts?.role, cacheOpts?.customTtl)
    );
    return logins;
};

const getVipLogins = async (
    broadcasterId: string,
    token: string,
    cacheOpts?: EligibilityCacheOpts
): Promise<string[]> => {
    const cacheKey = ownerScopedCacheKey(cacheOpts?.ownerId, `cache:eligibility:vips:${broadcasterId}`);
    const cached = await cacheService.get<string[]>(cacheKey);
    if (cached) return cached;

    const logins = await paginateHelixLogins(
        'https://api.twitch.tv/helix/channels/vips',
        { broadcaster_id: broadcasterId },
        token
    );

    await cacheService.set(
        cacheKey,
        logins,
        resolveCache('ELIGIBILITY', cacheOpts?.role, cacheOpts?.customTtl)
    );
    return logins;
};

const getSubscriberLogins = async (
    broadcasterId: string,
    token: string,
    cacheOpts?: EligibilityCacheOpts
): Promise<string[]> => {
    const cacheKey = ownerScopedCacheKey(cacheOpts?.ownerId, `cache:eligibility:subs:${broadcasterId}`);
    const cached = await cacheService.get<string[]>(cacheKey);
    if (cached) return cached;

    const logins = await paginateHelixLogins(
        'https://api.twitch.tv/helix/subscriptions',
        { broadcaster_id: broadcasterId },
        token
    );

    await cacheService.set(
        cacheKey,
        logins,
        resolveCache('ELIGIBILITY', cacheOpts?.role, cacheOpts?.customTtl)
    );
    return logins;
};

export const annotateChatterRoles = async (
    chatters: ChatterRow[],
    broadcasterId: string,
    token: string
): Promise<ChatterRow[]> => {
    const [modsResult, vipsResult, subsResult] = await Promise.allSettled([
        getModeratorLogins(broadcasterId, token),
        getVipLogins(broadcasterId, token),
        getSubscriberLogins(broadcasterId, token)
    ]);

    const modLogins = modsResult.status === 'fulfilled' ? modsResult.value : [];
    const vipLogins = vipsResult.status === 'fulfilled' ? vipsResult.value : [];
    const subLogins = subsResult.status === 'fulfilled' ? subsResult.value : [];

    const modSet = new Set(modLogins);
    const vipSet = new Set(vipLogins);
    const subSet = new Set(subLogins);

    return chatters.map((c) => {
        const login = c.user_login.toLowerCase();
        return {
            ...c,
            mod: modSet.has(login),
            vip: vipSet.has(login),
            sub: subSet.has(login)
        };
    });
};

export const filterChattersByEligibility = async (
    chatters: ChatterRow[],
    broadcasterId: string,
    token: string,
    eligibility: 'all' | ChatterEligibility[]
): Promise<ChatterRow[]> => {
    if (eligibility === 'all') return chatters;

    const needMods = eligibility.includes('mods');
    const needVips = eligibility.includes('vips');
    const needSubs = eligibility.includes('subs');
    const needViewers = eligibility.includes('viewers');

    const [modLogins, vipLogins, subLogins] = await Promise.all([
        needMods || needViewers ? getModeratorLogins(broadcasterId, token) : Promise.resolve([]),
        needVips || needViewers ? getVipLogins(broadcasterId, token) : Promise.resolve([]),
        needSubs || needViewers ? getSubscriberLogins(broadcasterId, token) : Promise.resolve([])
    ]);

    const modSet = new Set(modLogins);
    const vipSet = new Set(vipLogins);
    const subSet = new Set(subLogins);

    return chatters.filter((c) => {
        const login = c.user_login.toLowerCase();
        const isMod = modSet.has(login);
        const isVip = vipSet.has(login);
        const isSub = subSet.has(login);
        const isViewer = !isMod && !isVip && !isSub;

        if (needMods && isMod) return true;
        if (needVips && isVip) return true;
        if (needSubs && isSub) return true;
        if (needViewers && isViewer) return true;
        return false;
    });
};

/**
 * Combina filtrado + anotación de roles en UNA sola carga de mods/vips/subs.
 * Evita el doble fetch que ocurría cuando filterChattersByEligibility y
 * annotateChatterRoles se encadenaban (6 consultas de caché → 3).
 *
 * Usar esta función en lugar de encadenar las dos anteriores.
 */
export const filterAndAnnotateChatters = async (
    chatters: ChatterRow[],
    broadcasterId: string,
    token: string,
    eligibility: 'all' | ChatterEligibility[],
    cacheOpts?: EligibilityCacheOpts
): Promise<ChatterRow[]> => {
    // Cargamos los tres sets de roles SIEMPRE, tanto para filtrar como para anotar.
    // Como cada get* tiene caché de Redis, el coste real es 0-3 llamadas a KV.
    const [modsResult, vipsResult, subsResult] = await Promise.allSettled([
        getModeratorLogins(broadcasterId, token, cacheOpts),
        getVipLogins(broadcasterId, token, cacheOpts),
        getSubscriberLogins(broadcasterId, token, cacheOpts)
    ]);

    const modSet = new Set(modsResult.status === 'fulfilled' ? modsResult.value : []);
    const vipSet = new Set(vipsResult.status === 'fulfilled' ? vipsResult.value : []);
    const subSet = new Set(subsResult.status === 'fulfilled' ? subsResult.value : []);

    const annotate = (c: ChatterRow): ChatterRow => {
        const login = c.user_login.toLowerCase();
        return { ...c, mod: modSet.has(login), vip: vipSet.has(login), sub: subSet.has(login) };
    };

    if (eligibility === 'all') {
        return chatters.map(annotate);
    }

    const needMods = eligibility.includes('mods');
    const needVips = eligibility.includes('vips');
    const needSubs = eligibility.includes('subs');
    const needViewers = eligibility.includes('viewers');

    return chatters.reduce<ChatterRow[]>((acc, c) => {
        const login = c.user_login.toLowerCase();
        const isMod = modSet.has(login);
        const isVip = vipSet.has(login);
        const isSub = subSet.has(login);
        const isViewer = !isMod && !isVip && !isSub;

        if (
            (needMods && isMod) ||
            (needVips && isVip) ||
            (needSubs && isSub) ||
            (needViewers && isViewer)
        ) {
            acc.push(annotate(c));
        }
        return acc;
    }, []);
};