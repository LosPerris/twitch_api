import { useEffect, useMemo, useState } from 'react';
import { Smile } from 'lucide-react';
import { API_ENDPOINTS } from '@/core/config/config';
import { apiFetch, reauthorizeTwitchPermissions } from '@/core/auth';
import { useRequiredSession } from '@/core/session/useSession';
import { useTranslation } from '@/core/i18n/I18nContext';
import { readScopedPref, writeScopedPref } from '@/core/session/localPrefs';
import { Modal } from '@/shared/ui/modals/ModalShell';

type ChatEmote = {
    id: string;
    name: string;
    url: string;
};

type PickedEmote = { name: string; url: string };

type EmoteList = { emotes: ChatEmote[]; needsEmoteScope: boolean; at: number };

const EMOTE_CACHE_PREF = 'chat_emotes';
const EMOTE_CACHE_MS = 7 * 24 * 60 * 60 * 1000;

const emoteCache = new Map<string, EmoteList>();
const emoteInflight = new Map<string, Promise<EmoteList>>();

function freshEmoteList(userId: string): EmoteList | null {
    const now = Date.now();
    const memory = emoteCache.get(userId);
    if (memory && now - memory.at < EMOTE_CACHE_MS) return memory;
    const raw = readScopedPref(EMOTE_CACHE_PREF, userId);
    if (!raw) return null;
    try {
        const parsed = JSON.parse(raw) as EmoteList;
        if (!Array.isArray(parsed.emotes) || typeof parsed.at !== 'number') return null;
        if (now - parsed.at >= EMOTE_CACHE_MS) return null;
        emoteCache.set(userId, parsed);
        return parsed;
    } catch {
        return null;
    }
}

function storeEmoteList(userId: string, list: EmoteList) {
    emoteCache.set(userId, list);
    writeScopedPref(EMOTE_CACHE_PREF, userId, JSON.stringify(list));
}

function loadChannelEmotes(
    userId: string,
    session: Parameters<typeof apiFetch>[1]
): Promise<EmoteList> {
    const cached = freshEmoteList(userId);
    if (cached) return Promise.resolve(cached);
    const pending = emoteInflight.get(userId);
    if (pending) return pending;
    const request = apiFetch<{ emotes: ChatEmote[]; needsEmoteScope?: boolean }>(
        API_ENDPOINTS.TIMERS_EMOTES,
        session
    )
        .then((data) => {
            const list: EmoteList = {
                emotes: Array.isArray(data.emotes) ? data.emotes : [],
                needsEmoteScope: data.needsEmoteScope === true,
                at: Date.now()
            };
            storeEmoteList(userId, list);
            emoteInflight.delete(userId);
            return list;
        })
        .catch((error: unknown) => {
            emoteInflight.delete(userId);
            throw error;
        });
    emoteInflight.set(userId, request);
    return request;
}

type ChatEmotePickerProps = {
    open: boolean;
    onClose: () => void;
    onInsert: (emote: PickedEmote) => void;
};

export function ChatEmotePicker({ open, onClose, onInsert }: ChatEmotePickerProps) {
    const { t } = useTranslation();
    const copy = t.alerts.emotePicker;
    const session = useRequiredSession();
    const [emotes, setEmotes] = useState<ChatEmote[]>([]);
    const [loading, setLoading] = useState(false);
    const [failed, setFailed] = useState(false);
    const [needsScope, setNeedsScope] = useState(false);
    const [query, setQuery] = useState('');

    useEffect(() => {
        if (!open) return;
        const userId = session.userId;
        if (!userId) return;
        const cached = freshEmoteList(userId);
        if (cached) {
            setEmotes(cached.emotes);
            setNeedsScope(cached.needsEmoteScope);
            setFailed(false);
            setLoading(false);
            return;
        }
        let cancelled = false;
        setLoading(true);
        setFailed(false);
        void loadChannelEmotes(userId, session)
            .then((list) => {
                if (cancelled) return;
                setEmotes(list.emotes);
                setNeedsScope(list.needsEmoteScope);
            })
            .catch(() => {
                if (!cancelled) {
                    setEmotes([]);
                    setFailed(true);
                }
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, [open, session]);

    const visible = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return emotes;
        return emotes.filter((emote) => emote.name.toLowerCase().includes(q));
    }, [emotes, query]);

    return (
        <Modal open={open} onClose={onClose} title={copy.title}>
            <div className="space-y-3">
                <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={copy.search}
                    aria-label={copy.search}
                    className="w-full rounded-lg border border-border-subtle bg-bg-secondary px-2.5 py-1.5 text-[0.8rem] text-text-main"
                />
                <p className="text-[0.65rem] leading-snug text-text-muted">{copy.hint}</p>
                {needsScope ? (
                    <p className="text-[0.7rem] leading-snug text-text-muted">
                        {copy.scopeHint}{' '}
                        <button
                            type="button"
                            onClick={() => void reauthorizeTwitchPermissions()}
                            className="text-text-main underline decoration-white/25 underline-offset-2 hover:decoration-text-main"
                        >
                            {copy.scopeAction}
                        </button>
                    </p>
                ) : null}
                {loading ? (
                    <p className="text-[0.75rem] text-text-muted">{copy.loading}</p>
                ) : failed ? (
                    <p className="text-[0.75rem] text-text-muted">{copy.error}</p>
                ) : visible.length === 0 ? (
                    <p className="text-[0.75rem] text-text-muted">{copy.empty}</p>
                ) : (
                    <div className="grid max-h-[24rem] grid-cols-4 gap-2 overflow-y-auto pe-2 [scrollbar-gutter:stable] sm:grid-cols-6">
                        {visible.map((emote, index) => (
                            <button
                                key={emote.id}
                                type="button"
                                onClick={() => {
                                    onInsert({ name: emote.name, url: emote.url });
                                    onClose();
                                }}
                                title={emote.name}
                                className="flex flex-col items-center gap-1 rounded-lg border border-border-subtle bg-bg-secondary px-1 py-2 text-text-muted hover:border-border-strong hover:text-text-main"
                            >
                                <img
                                    src={emote.url}
                                    alt=""
                                    width={36}
                                    height={36}
                                    loading={index >= 24 ? 'lazy' : 'eager'}
                                    decoding="async"
                                    className="h-9 w-9 object-contain"
                                />
                                <span className="w-full truncate text-center text-[0.6rem]">
                                    {emote.name}
                                </span>
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </Modal>
    );
}

export function ChatEmoteInsertButton({
    onInsert
}: {
    onInsert: (emote: PickedEmote) => void;
}) {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);
    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(true)}
                className="inline-flex items-center gap-1 rounded border border-primary/30 bg-primary/15 px-1.5 py-0.5 text-[0.7rem] font-medium text-brand-text transition-colors hover:border-primary/50 hover:bg-primary/25"
            >
                <Smile className="size-3" aria-hidden />
                {t.alerts.emotePicker.open}
            </button>
            <ChatEmotePicker
                open={open}
                onClose={() => setOpen(false)}
                onInsert={onInsert}
            />
        </>
    );
}
