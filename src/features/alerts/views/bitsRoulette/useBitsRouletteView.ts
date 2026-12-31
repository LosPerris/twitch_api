import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { API_ENDPOINTS } from '@/core/config/config';
import { apiFetch } from '@/core/auth';
import { useRequiredSession } from '@/core/session/useSession';
import { useTranslation } from '@/core/i18n/I18nContext';
import { useToast } from '@/shared/ui/toast/ToastProvider';
import { noteProductAction } from '@/features/dashboard/support/supportPromptStorage';
import { useToolFocus } from '@/features/dashboard/lib/ui/ToolFocusContext';
import {
    patchBitsRoulettePrefs,
    readBitsRoulettePrefs,
    writeBitsRoulettePrefs
} from '@/features/alerts/lib/bitsRoulettePrefs';
import {
    BITS_IMAGE_URLS_MAX,
    BITS_IMAGE_URLS_MIN,
    BITS_MESSAGE_TEMPLATES_MAX,
    BITS_MESSAGE_TEMPLATES_MIN,
    BITS_ROULETTE_OPTIONS_MIN,
    DEFAULT_BITS_MESSAGE_TEMPLATE,
    isValidBitsImageUrl,
    maxBitsRouletteOptionsForRole,
    normalizeImageUrls,
    normalizeMessageTemplates,
    normalizeOptionalMessage,
    normalizePrizeOptions,
    type BitsMatchMode,
    type BitsReactionMode,
    type BitsRouletteUrlConfig
} from '@/features/alerts/lib/bitsRouletteUrl';
import { useDashboardPanel } from '@/features/dashboard/providers/DashboardPanelProvider';

interface BitsAlertSubscription {
    enabled: boolean;
    eventsubId: string | null;
}

type HomeDraft = {
    threshold: number;
    matchMode: BitsMatchMode;
    options: string[];
    cooldownSec: number;
    reactionMode: BitsReactionMode;
    messageTemplates: string[];
    imageUrls: string[];
};

function imageUrlsFromConfig(cfg: BitsRouletteUrlConfig): string[] {
    if (cfg.imageUrls.length > 0) return cfg.imageUrls;
    if (cfg.imageUrl) return [cfg.imageUrl];
    return [''];
}

function messageTemplatesFromConfig(cfg: BitsRouletteUrlConfig): string[] {
    const list =
        cfg.messageTemplates?.length > 0
            ? cfg.messageTemplates
            : cfg.messageTemplate
              ? [cfg.messageTemplate]
              : [DEFAULT_BITS_MESSAGE_TEMPLATE];
    return list.length > 0 ? list : [DEFAULT_BITS_MESSAGE_TEMPLATE];
}

function draftFromConfig(cfg: BitsRouletteUrlConfig): HomeDraft {
    return {
        threshold: cfg.threshold,
        matchMode: cfg.matchMode,
        options: cfg.options,
        cooldownSec: cfg.cooldownSec,
        reactionMode: cfg.reactionMode,
        messageTemplates: messageTemplatesFromConfig(cfg),
        imageUrls: imageUrlsFromConfig(cfg)
    };
}

function draftKey(draft: HomeDraft): string {
    // reactionMode se aplica al instante; no forma parte del draft de Guardar.
    return JSON.stringify({
        threshold: draft.threshold,
        matchMode: draft.matchMode,
        options: draft.options,
        cooldownSec: draft.cooldownSec,
        messageTemplates: draft.messageTemplates,
        imageUrls: draft.imageUrls
    });
}

export function useBitsRouletteView(active: boolean, panelReady = true) {
    const session = useRequiredSession();
    const { profile } = useDashboardPanel();
    const { t } = useTranslation();
    const aT = t.alerts.bitsRoulette;
    const { showToast } = useToast();
    const { focusMode } = useToolFocus();

    const maxOptions = useMemo(() => {
        if (typeof profile?.maxBitsRouletteOptions === 'number') {
            return profile.maxBitsRouletteOptions;
        }
        return maxBitsRouletteOptionsForRole(profile?.role);
    }, [profile?.maxBitsRouletteOptions, profile?.role]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [testing, setTesting] = useState(false);
    const [enabled, setEnabled] = useState(false);
    const initial = useMemo(
        () => readBitsRoulettePrefs(session.userId, maxOptions),
        [session.userId, maxOptions]
    );
    const [savedDraft, setSavedDraft] = useState<HomeDraft>(() => draftFromConfig(initial));
    const [threshold, setThreshold] = useState(initial.threshold);
    const [matchMode, setMatchMode] = useState<BitsMatchMode>(initial.matchMode);
    const [options, setOptions] = useState<string[]>(initial.options);
    const [cooldownSec, setCooldownSec] = useState(initial.cooldownSec);
    const [announceChat, setAnnounceChat] = useState(initial.announceChat);
    const [reactionMode, setReactionMode] = useState<BitsReactionMode>(initial.reactionMode);
    const [messageTemplates, setMessageTemplates] = useState<string[]>(() =>
        messageTemplatesFromConfig(initial)
    );
    const [imageUrls, setImageUrls] = useState<string[]>(() => imageUrlsFromConfig(initial));
    const [imageUrlError, setImageUrlError] = useState(false);
    const messageInputRefs = useRef<Array<HTMLInputElement | null>>([]);
    const focusedMessageIndexRef = useRef(0);
    const reactionGroupRef = useRef<HTMLDivElement>(null);
    const reactionBtnRefs = useRef<Array<HTMLButtonElement | null>>([]);
    const [reactionPill, setReactionPill] = useState<{
        top: number;
        left: number;
        width: number;
        height: number;
    } | null>(null);
    const [smoothReactionPill, setSmoothReactionPill] = useState(false);

    const applyDraft = (draft: HomeDraft) => {
        setThreshold(draft.threshold);
        setMatchMode(draft.matchMode);
        setOptions(draft.options);
        setCooldownSec(draft.cooldownSec);
        setReactionMode(draft.reactionMode);
        setMessageTemplates(
            draft.messageTemplates.length > 0
                ? draft.messageTemplates
                : [DEFAULT_BITS_MESSAGE_TEMPLATE]
        );
        setImageUrls(draft.imageUrls.length > 0 ? draft.imageUrls : ['']);
        setImageUrlError(false);
    };

    useEffect(() => {
        if (!active) return;
        let cancelled = false;
        void (async () => {
            try {
                const data = await apiFetch<{ subscription: BitsAlertSubscription }>(
                    API_ENDPOINTS.ALERTS_BITS_ROULETTE,
                    session,
                    { method: 'GET' }
                );
                if (cancelled) return;
                setEnabled(Boolean(data.subscription?.enabled));
                const cfg = readBitsRoulettePrefs(session.userId, maxOptions);
                const draft = draftFromConfig(cfg);
                setSavedDraft(draft);
                applyDraft(draft);
                setAnnounceChat(cfg.announceChat);
            } catch {
                if (!cancelled) showToast(aT.loadError, 'error');
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();
        return () => {
            cancelled = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [active, session.userId, maxOptions]);

    useEffect(() => {
        setOptions((prev) => {
            if (prev.length <= maxOptions) return prev;
            return prev.slice(0, maxOptions);
        });
        setSavedDraft((prev) =>
            prev.options.length <= maxOptions
                ? prev
                : { ...prev, options: prev.options.slice(0, maxOptions) }
        );
    }, [maxOptions]);

    const currentDraft: HomeDraft = {
        threshold,
        matchMode,
        options,
        cooldownSec,
        reactionMode,
        messageTemplates,
        imageUrls
    };

    const dirty = draftKey(currentDraft) !== draftKey(savedDraft);

    const saveLocalConfig = () => {
        const prev = readBitsRoulettePrefs(session.userId, maxOptions);
        const cleaned = normalizePrizeOptions(options, maxOptions);
        let nextImageUrl = prev.imageUrl;
        let nextImageUrls = prev.imageUrls;
        let nextMessage = prev.messageTemplate;
        let nextMessageTemplates = prev.messageTemplates;
        let nextOptions = prev.options;

        if (reactionMode === 'roulette') {
            if (cleaned.length < BITS_ROULETTE_OPTIONS_MIN) {
                showToast(aT.optionsMin, 'warning');
                return;
            }
            nextOptions = cleaned;
        } else if (cleaned.length >= BITS_ROULETTE_OPTIONS_MIN) {
            nextOptions = cleaned;
        }

        if (reactionMode === 'message') {
            const normalized = normalizeMessageTemplates(messageTemplates);
            if (normalized.length < BITS_MESSAGE_TEMPLATES_MIN) {
                showToast(aT.messageTemplatesMin, 'warning');
                return;
            }
            nextMessageTemplates = normalized;
            nextMessage = normalized[0] || DEFAULT_BITS_MESSAGE_TEMPLATE;
            setMessageTemplates(normalized);
        } else if (reactionMode === 'image') {
            const normalized = normalizeImageUrls(imageUrls);
            if (normalized.length < BITS_IMAGE_URLS_MIN) {
                setImageUrlError(true);
                showToast(aT.imageUrlError, 'warning');
                return;
            }
            nextImageUrls = normalized;
            nextImageUrl = normalized[0] || '';
            nextMessage = normalizeOptionalMessage(prev.messageTemplate);
            setImageUrls(normalized);
            setImageUrlError(false);
        }

        const next: BitsRouletteUrlConfig = {
            ...prev,
            threshold,
            matchMode,
            options: nextOptions,
            cooldownSec,
            announceChat: prev.announceChat,
            reactionMode,
            imageUrl: nextImageUrl,
            imageUrls: nextImageUrls,
            imagePickMode: prev.imagePickMode,
            messageTemplate: nextMessage,
            messageTemplates: nextMessageTemplates
        };

        writeBitsRoulettePrefs(session.userId, next);
        const saved = draftFromConfig(next);
        setSavedDraft(saved);
        if (reactionMode === 'roulette') {
            setOptions(nextOptions);
        }
        showToast(aT.saved, 'success', 'bits-roulette-save');
        noteProductAction();
    };

    const cancelLocalConfig = () => {
        applyDraft(savedDraft);
    };

    const reactionModes: { id: BitsReactionMode; label: string }[] = [
        { id: 'roulette', label: aT.reactionModeRoulette },
        { id: 'message', label: aT.reactionModeMessage },
        { id: 'image', label: aT.reactionModeImage }
    ];

    useLayoutEffect(() => {
        // Tras skeleton / volver del overlay el tablist se monta de nuevo: hay que remedir.
        if (loading || !panelReady) {
            setReactionPill(null);
            setSmoothReactionPill(false);
            return;
        }

        const group = reactionGroupRef.current;
        if (!group) return;

        const measure = () => {
            const idx = reactionModes.findIndex((opt) => opt.id === reactionMode);
            const btn = reactionBtnRefs.current[idx];
            if (!btn) return;
            setReactionPill({
                top: btn.offsetTop,
                left: btn.offsetLeft,
                width: btn.offsetWidth,
                height: btn.offsetHeight
            });
        };

        measure();
        const raf = window.requestAnimationFrame(() => {
            measure();
            setSmoothReactionPill(true);
        });
        const ro = new ResizeObserver(measure);
        ro.observe(group);
        return () => {
            window.cancelAnimationFrame(raf);
            ro.disconnect();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps -- labels estables; pill sigue reactionMode
    }, [
        reactionMode,
        aT.reactionModeRoulette,
        aT.reactionModeMessage,
        aT.reactionModeImage,
        loading,
        panelReady
    ]);

    const previewImageUrls = normalizeImageUrls(imageUrls);

    const toggleEnabled = async (nextEnabled: boolean) => {
        setSaving(true);
        try {
            const data = await apiFetch<{
                subscription: BitsAlertSubscription;
                localOnly?: boolean;
                message?: string;
            }>(API_ENDPOINTS.ALERTS_BITS_ROULETTE, session, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ enabled: nextEnabled })
            });
            setEnabled(Boolean(data.subscription?.enabled));
            if (data.localOnly && data.message) {
                showToast(data.message, 'info');
            } else {
                showToast(nextEnabled ? aT.enabledOn : aT.enabledOff, 'success');
            }
        } catch (err) {
            const raw = err instanceof Error ? err.message : '';
            const needsPerms =
                /permisos|permissions|permiss|bits/i.test(raw) &&
                /actualiz|update|atualiz/i.test(raw);
            showToast(needsPerms ? aT.permissionsError : raw || aT.saveError, 'error');
        } finally {
            setSaving(false);
        }
    };

    const testSpin = async () => {
        setTesting(true);
        try {
            await apiFetch(API_ENDPOINTS.ALERTS_BITS_ROULETTE_TEST, session, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ bits: threshold })
            });
            showToast(aT.testOk, 'success');
        } catch (err) {
            const msg = err instanceof Error ? err.message : aT.testError;
            showToast(msg, 'error');
        } finally {
            setTesting(false);
        }
    };

    const selectReactionMode = (id: BitsReactionMode) => {
        if (id === reactionMode) return;
        setReactionMode(id);
        // El modo se aplica al instante; no cuenta como draft pendiente de Guardar.
        patchBitsRoulettePrefs(session.userId, { reactionMode: id }, maxOptions);
        setSavedDraft((prev) => ({ ...prev, reactionMode: id }));
    };

    const toggleAnnounceChat = () => {
        setAnnounceChat((prev) => {
            const next = !prev;
            const cfg = readBitsRoulettePrefs(session.userId, maxOptions);
            writeBitsRoulettePrefs(session.userId, {
                ...cfg,
                announceChat: next
            });
            showToast(next ? aT.announceChatOn : aT.announceChatOff, 'info');
            return next;
        });
    };

    const onImageUrlChange = (index: number, value: string) => {
        setImageUrls((prev) => prev.map((item, i) => (i === index ? value : item)));
        setImageUrlError(value.trim().length > 0 && !isValidBitsImageUrl(value));
    };

    const addImageUrl = () => {
        setImageUrls((prev) => (prev.length >= BITS_IMAGE_URLS_MAX ? prev : [...prev, '']));
    };

    const removeImageUrl = (index: number) => {
        setImageUrls((prev) => {
            if (prev.length <= BITS_IMAGE_URLS_MIN) {
                return prev.map((item, i) => (i === index ? '' : item));
            }
            return prev.filter((_, i) => i !== index);
        });
        setImageUrlError(false);
    };

    const onMessageTemplateChange = (index: number, value: string) => {
        setMessageTemplates((prev) => prev.map((item, i) => (i === index ? value : item)));
    };

    const addMessageTemplate = () => {
        setMessageTemplates((prev) =>
            prev.length >= BITS_MESSAGE_TEMPLATES_MAX
                ? prev
                : [...prev, DEFAULT_BITS_MESSAGE_TEMPLATE]
        );
    };

    const removeMessageTemplate = (index: number) => {
        setMessageTemplates((prev) => {
            if (prev.length <= BITS_MESSAGE_TEMPLATES_MIN) {
                return prev.map((item, i) =>
                    i === index ? DEFAULT_BITS_MESSAGE_TEMPLATE : item
                );
            }
            return prev.filter((_, i) => i !== index);
        });
    };

    const insertMessageVar = (token: string) => {
        const index = Math.min(
            Math.max(0, focusedMessageIndexRef.current),
            Math.max(0, messageTemplates.length - 1)
        );
        const el = messageInputRefs.current[index];
        const current = messageTemplates[index] || '';
        if (!el) {
            setMessageTemplates((prev) =>
                prev.map((item, i) => (i === index ? `${item}${token}` : item))
            );
            return;
        }
        const start = el.selectionStart ?? current.length;
        const end = el.selectionEnd ?? current.length;
        const next = `${current.slice(0, start)}${token}${current.slice(end)}`;
        setMessageTemplates((prev) => prev.map((item, i) => (i === index ? next : item)));
        requestAnimationFrame(() => {
            const pos = Math.min(start + token.length, next.length);
            el.focus();
            el.setSelectionRange(pos, pos);
        });
    };

    return {
        active,
        aT,
        focusMode,
        profile,
        maxOptions,
        loading,
        saving,
        testing,
        enabled,
        dirty,
        threshold,
        setThreshold,
        matchMode,
        setMatchMode,
        cooldownSec,
        setCooldownSec,
        announceChat,
        toggleAnnounceChat,
        reactionMode,
        reactionModes,
        selectReactionMode,
        reactionGroupRef,
        reactionBtnRefs,
        reactionPill,
        smoothReactionPill,
        messageTemplates,
        onMessageTemplateChange,
        addMessageTemplate,
        removeMessageTemplate,
        insertMessageVar,
        messageInputRefs,
        focusedMessageIndexRef,
        imageUrls,
        onImageUrlChange,
        addImageUrl,
        removeImageUrl,
        imageUrlError,
        previewImageUrls,
        options,
        setOptions,
        toggleEnabled,
        saveLocalConfig,
        cancelLocalConfig,
        testSpin
    };
}
