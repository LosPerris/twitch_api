import axios from 'axios';
import { apiClient, checkCircuit, getHeaders, recordSuccess, handleTwitchError } from '../twitch/twitchClient';

export type ChannelEmote = {
    id: string;
    name: string;
    url: string;
    kind: 'user' | 'channel' | 'global';
};

export type TwitchEmoteList = {
    emotes: ChannelEmote[];
    /** El token no tiene user:read:emotes, así que falta Get User Emotes. */
    needsEmoteScope: boolean;
};

type HelixEmote = {
    id?: string;
    name?: string;
    emote_set_id?: string;
    format?: string[];
    scale?: string[];
    theme_mode?: string[];
};

type HelixPage = {
    data?: HelixEmote[];
    template?: string;
    pagination?: { cursor?: string };
};

const CDN_TEMPLATE = 'https://static-cdn.jtvnw.net/emoticons/v2/{{id}}/{{format}}/{{theme_mode}}/{{scale}}';

function emoteCdnUrl(template: string | undefined, emote: HelixEmote): string | null {
    const id = emote.id?.trim();
    if (!id) return null;
    const format = emote.format?.includes('animated') ? 'animated' : 'static';
    const theme = emote.theme_mode?.includes('dark') ? 'dark' : 'light';
    const scale = emote.scale?.includes('2.0') ? '2.0' : '1.0';
    const url = (template || CDN_TEMPLATE)
        .replace('{{id}}', id)
        .replace('{{format}}', format)
        .replace('{{theme_mode}}', theme)
        .replace('{{scale}}', scale);
    return url.startsWith('https://') ? url : null;
}

function mapEmotes(page: HelixPage | undefined, kind: ChannelEmote['kind']): ChannelEmote[] {
    return (page?.data || []).flatMap((emote) => {
        const name = emote.name?.trim();
        const url = emoteCdnUrl(page?.template, emote);
        if (!emote.id || !name || !url) return [];
        return [{ id: `${kind}-${emote.id}`, name, url, kind }];
    });
}

function helixStatus(error: unknown): number | undefined {
    return axios.isAxiosError(error) ? error.response?.status : undefined;
}

async function helixGet(token: string, url: string): Promise<HelixPage> {
    await checkCircuit();
    const response = await apiClient.get<HelixPage>(url, { headers: getHeaders(token) });
    recordSuccess();
    return response.data;
}

async function allPages(token: string, base: string, maxPages = 8): Promise<HelixPage[]> {
    const pages: HelixPage[] = [];
    let cursor = '';
    for (let i = 0; i < maxPages; i += 1) {
        const url = cursor ? `${base}${base.includes('?') ? '&' : '?'}after=${encodeURIComponent(cursor)}` : base;
        const page = await helixGet(token, url);
        pages.push(page);
        cursor = page.pagination?.cursor || '';
        if (!cursor) break;
    }
    return pages;
}

async function emotesForSets(token: string, setIds: string[]): Promise<HelixPage[]> {
    const pages: HelixPage[] = [];
    for (let i = 0; i < setIds.length; i += 25) {
        const qs = setIds
            .slice(i, i + 25)
            .map((id) => `emote_set_id=${encodeURIComponent(id)}`)
            .join('&');
        pages.push(await helixGet(token, `https://api.twitch.tv/helix/chat/emotes/set?${qs}`));
    }
    return pages;
}

function dedupe(groups: ChannelEmote[][]): ChannelEmote[] {
    const seen = new Set<string>();
    const out: ChannelEmote[] = [];
    for (const group of groups) {
        for (const emote of group) {
            const key = emote.id.replace(/^(user|channel|global)-/, '');
            if (seen.has(key)) continue;
            seen.add(key);
            out.push(emote);
        }
    }
    return out;
}

export async function listTwitchEmotes(token: string, userId: string): Promise<TwitchEmoteList> {
    try {
        const broadcaster = encodeURIComponent(userId);
        let needsEmoteScope = false;
        let userPages: HelixPage[] = [];
        try {
            userPages = await allPages(
                token,
                `https://api.twitch.tv/helix/chat/emotes/user?user_id=${broadcaster}&broadcaster_id=${broadcaster}`
            );
        } catch (error) {
            const status = helixStatus(error);
            if (status !== 401 && status !== 403) throw error;
            needsEmoteScope = true;
        }

        const [channelPages, globalPages] = await Promise.all([
            allPages(token, `https://api.twitch.tv/helix/chat/emotes?broadcaster_id=${broadcaster}`, 3),
            allPages(token, 'https://api.twitch.tv/helix/chat/emotes/global', 3)
        ]);

        const setIds = [
            ...new Set(
                channelPages.flatMap((page) =>
                    (page.data || []).map((emote) => emote.emote_set_id?.trim() || '').filter(Boolean)
                )
            )
        ];
        const setPages = setIds.length > 0 ? await emotesForSets(token, setIds) : [];
        const fromSets = setPages.flatMap((page) => mapEmotes(page, 'channel'));
        const channel =
            fromSets.length > 0 ? fromSets : channelPages.flatMap((page) => mapEmotes(page, 'channel'));

        return {
            needsEmoteScope,
            emotes: dedupe([
                channel,
                userPages.flatMap((page) => mapEmotes(page, 'user')),
                globalPages.flatMap((page) => mapEmotes(page, 'global'))
            ])
        };
    } catch (error) {
        return handleTwitchError(error, 'listTwitchEmotes');
    }
}
