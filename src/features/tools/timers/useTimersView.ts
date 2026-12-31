import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { API_ENDPOINTS } from '@/core/config/config';
import { apiFetch } from '@/core/auth';
import { useRequiredSession } from '@/core/session/useSession';
import { useTranslation } from '@/core/i18n/I18nContext';
import { useToast } from '@/shared/ui/toast/ToastProvider';
import { noteProductAction } from '@/features/dashboard/support/supportPromptStorage';
import { useToolFocus } from '@/features/dashboard/lib/ui/ToolFocusContext';
import { useTmiChat } from '@/features/chat/hooks/useTmiChat';
import { normalizeChatKeyword } from '@/features/tools/lib/normalizeChatKeyword';
import type { TimersApiState, TimerRates } from '@/features/tools/timers/timersTypes';

function remainingFromState(state: TimersApiState, now: number): number {
    if (state.running && state.endsAt != null) {
        return Math.max(0, state.endsAt - now);
    }
    return Math.max(0, state.pausedRemainingMs ?? state.remainingMs ?? 0);
}

export function useTimersView(active: boolean) {
    const session = useRequiredSession();
    const { t } = useTranslation();
    const aT = t.tools.timers;
    const { showToast } = useToast();
    const { focusMode } = useToolFocus();

    const [loading, setLoading] = useState(true);
    const [loadFailed, setLoadFailed] = useState(false);
    const [saving, setSaving] = useState(false);
    const [state, setState] = useState<TimersApiState | null>(null);
    const [now, setNow] = useState(() => Date.now());
    const [draftRates, setDraftRates] = useState<TimerRates | null>(null);
    const [initialMinutes, setInitialMinutes] = useState(60);
    const [maxMinutes, setMaxMinutes] = useState(24 * 60);
    const [addKeyword, setAddKeyword] = useState('addtime');
    const [removeKeyword, setRemoveKeyword] = useState('removetime');

    const applyState = useCallback((next: TimersApiState) => {
        setState(next);
        setDraftRates(next.rates);
        setInitialMinutes(next.initialMinutes);
        setMaxMinutes(next.maxMinutes);
        setAddKeyword(next.addKeyword);
        setRemoveKeyword(next.removeKeyword);
    }, []);

    const reload = useCallback(async () => {
        const data = await apiFetch<{ state: TimersApiState }>(API_ENDPOINTS.TIMERS, session, {
            method: 'GET'
        });
        applyState(data.state);
        return data.state;
    }, [applyState, session]);

    useEffect(() => {
        if (!active) return;
        let cancelled = false;
        void (async () => {
            try {
                setLoadFailed(false);
                await reload();
            } catch {
                if (!cancelled) {
                    setLoadFailed(true);
                    showToast(aT.loadError, 'error');
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [active, reload, showToast, aT.loadError]);

    useEffect(() => {
        if (!active || !state?.running) return;
        const id = window.setInterval(() => setNow(Date.now()), 250);
        return () => window.clearInterval(id);
    }, [active, state?.running]);

    const remainingMs = useMemo(
        () => (state ? remainingFromState(state, now) : 0),
        [state, now]
    );

    const toggleEnabled = async (enabled: boolean) => {
        setSaving(true);
        try {
            const data = await apiFetch<{ state: TimersApiState; message?: string }>(
                API_ENDPOINTS.TIMERS_ENABLED,
                session,
                {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ enabled })
                }
            );
            applyState(data.state);
            showToast(enabled ? aT.enabledOn : aT.enabledOff, 'success');
            if (data.message) showToast(data.message, 'info');
        } catch {
            showToast(aT.saveError, 'error');
        } finally {
            setSaving(false);
        }
    };

    const saveConfig = async () => {
        if (!draftRates) return;
        setSaving(true);
        try {
            const data = await apiFetch<{ state: TimersApiState }>(
                API_ENDPOINTS.TIMERS_CONFIG,
                session,
                {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        initialMinutes,
                        maxMinutes,
                        addKeyword,
                        removeKeyword,
                        rates: draftRates
                    })
                }
            );
            applyState(data.state);
            showToast(aT.saved, 'success');
            noteProductAction();
        } catch {
            showToast(aT.saveError, 'error');
        } finally {
            setSaving(false);
        }
    };

    const postAction = async (url: string) => {
        const data = await apiFetch<{ state: TimersApiState }>(url, session, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: '{}'
        });
        applyState(data.state);
    };

    const start = () =>
        void postAction(API_ENDPOINTS.TIMERS_START).catch(() => showToast(aT.saveError, 'error'));
    const pause = () =>
        void postAction(API_ENDPOINTS.TIMERS_PAUSE).catch(() => showToast(aT.saveError, 'error'));
    const reset = () =>
        void postAction(API_ENDPOINTS.TIMERS_RESET).catch(() => showToast(aT.saveError, 'error'));

    const addMinutes = useCallback(
        async (minutes: number, source: 'manual' | 'chat' | 'test' = 'manual', userName?: string) => {
            const data = await apiFetch<{ state: TimersApiState }>(
                API_ENDPOINTS.TIMERS_ADD_TIME,
                session,
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ minutes, source, userName })
                }
            );
            applyState(data.state);
        },
        [applyState, session]
    );

    const keywordsRef = useRef({ add: 'addtime', remove: 'removetime' });
    keywordsRef.current = { add: addKeyword, remove: removeKeyword };
    const channel = session.login || '';

    useTmiChat('timers-listener', {
        channel,
        session,
        enabled: Boolean(active && state?.enabled && channel),
        onMessage: (_ch, tags, message) => {
            const text = message.trim();
            if (!text.startsWith('!')) return;
            const login = (tags.username || '').toLowerCase();
            const badges =
                tags.badges && typeof tags.badges === 'object' ? tags.badges : null;
            const isBroadcaster =
                Boolean(badges?.broadcaster) || login === channel.toLowerCase();
            const isMod = Boolean(tags.mod) || isBroadcaster;
            if (!isMod) return;

            const parts = text.slice(1).split(/\s+/);
            const cmd = normalizeChatKeyword(parts[0] || '', '!addtime');
            const mins = Math.floor(Number(parts[1]));
            if (!Number.isFinite(mins) || mins <= 0) return;

            const addKey = normalizeChatKeyword(keywordsRef.current.add, '!addtime');
            const removeKey = normalizeChatKeyword(keywordsRef.current.remove, '!removetime');
            void (async () => {
                try {
                    if (cmd === addKey) {
                        await addMinutes(mins, 'chat', tags.username);
                        showToast(aT.chatAdded(mins, tags['display-name'] || tags.username || login), 'success');
                    } else if (cmd === removeKey) {
                        await addMinutes(-mins, 'chat', tags.username);
                        showToast(aT.chatRemoved(mins, tags['display-name'] || tags.username || login), 'info');
                    }
                } catch {
                    /* ignore */
                }
            })();
        }
    });

    const retryLoad = () => {
        setLoading(true);
        setLoadFailed(false);
        void (async () => {
            try {
                await reload();
            } catch {
                setLoadFailed(true);
                showToast(aT.loadError, 'error');
            } finally {
                setLoading(false);
            }
        })();
    };

    return {
        active,
        aT,
        focusMode,
        loading,
        loadFailed,
        retryLoad,
        saving,
        state,
        remainingMs,
        draftRates,
        setDraftRates,
        initialMinutes,
        setInitialMinutes,
        maxMinutes,
        setMaxMinutes,
        addKeyword,
        setAddKeyword,
        removeKeyword,
        setRemoveKeyword,
        toggleEnabled,
        saveConfig,
        start,
        pause,
        reset,
        addMinutes
    };
}
