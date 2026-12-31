import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { API_ENDPOINTS } from '@/core/config/config';
import { apiFetch } from '@/core/auth';
import { useRequiredSession } from '@/core/session/useSession';
import { useTranslation } from '@/core/i18n/I18nContext';
import { useToast } from '@/shared/ui/toast/ToastProvider';
import { noteProductAction } from '@/features/dashboard/support/supportPromptStorage';
import { useToolFocus } from '@/features/dashboard/lib/ui/ToolFocusContext';
import {
    patchSubscribeAlertPrefs,
    readSubscribeAlertPrefs,
    writeSubscribeAlertPrefs
} from '@/features/alerts/lib/subscribeAlertPrefs';
import {
    DEFAULT_SUBSCRIBE_GIFT_TEMPLATE,
    DEFAULT_SUBSCRIBE_MESSAGE_TEMPLATE,
    DEFAULT_SUBSCRIBE_RESUB_TEMPLATE,
    SUBSCRIBE_IMAGE_URLS_MAX,
    SUBSCRIBE_IMAGE_URLS_MIN,
    SUBSCRIBE_MESSAGE_TEMPLATES_MAX,
    SUBSCRIBE_MESSAGE_TEMPLATES_MIN,
    isValidSubscribeImageUrl,
    normalizeSubscribeMessageTemplates,
    normalizeImageUrls,
    normalizeOptionalMessage,
    type SubscribeAlertUrlConfig,
    type SubscribeReactionMode,
    type SubscribeSubKind
} from '@/features/alerts/lib/subscribeAlertUrl';

interface SubscribeAlertSubscription {
    enabled: boolean;
    eventsubId: string | null;
}

type HomeDraft = {
    cooldownSec: number;
    reactionMode: SubscribeReactionMode;
    messageTemplates: string[];
    messageTemplatesResub: string[];
    messageTemplatesGift: string[];
    imageUrls: string[];
};

function imageUrlsFromConfig(cfg: SubscribeAlertUrlConfig): string[] {
    if (cfg.imageUrls.length > 0) return cfg.imageUrls;
    if (cfg.imageUrl) return [cfg.imageUrl];
    return [''];
}

function messageTemplatesFromConfig(cfg: SubscribeAlertUrlConfig): string[] {
    const list =
        cfg.messageTemplates?.length > 0
            ? cfg.messageTemplates
            : cfg.messageTemplate
              ? [cfg.messageTemplate]
              : [];
    return list.length > 0 ? list : [DEFAULT_SUBSCRIBE_MESSAGE_TEMPLATE];
}

function draftFromConfig(cfg: SubscribeAlertUrlConfig): HomeDraft {
    return {
        cooldownSec: cfg.cooldownSec,
        reactionMode: cfg.reactionMode,
        messageTemplates: messageTemplatesFromConfig(cfg),
        messageTemplatesResub:
            cfg.messageTemplatesResub?.length > 0
                ? cfg.messageTemplatesResub
                : [DEFAULT_SUBSCRIBE_RESUB_TEMPLATE],
        messageTemplatesGift:
            cfg.messageTemplatesGift?.length > 0
                ? cfg.messageTemplatesGift
                : [DEFAULT_SUBSCRIBE_GIFT_TEMPLATE],
        imageUrls: imageUrlsFromConfig(cfg)
    };
}

function draftKey(draft: HomeDraft): string {
    // reactionMode se aplica al instante; no forma parte del draft de Guardar.
    return JSON.stringify({
        cooldownSec: draft.cooldownSec,
        messageTemplates: draft.messageTemplates,
        messageTemplatesResub: draft.messageTemplatesResub,
        messageTemplatesGift: draft.messageTemplatesGift,
        imageUrls: draft.imageUrls
    });
}

function defaultTemplateForKind(kind: SubscribeSubKind): string {
    if (kind === 'resub') return DEFAULT_SUBSCRIBE_RESUB_TEMPLATE;
    if (kind === 'gift') return DEFAULT_SUBSCRIBE_GIFT_TEMPLATE;
    return DEFAULT_SUBSCRIBE_MESSAGE_TEMPLATE;
}

export function useSubscribeAlertView(active: boolean, panelReady = true) {
    const session = useRequiredSession();
    const { t } = useTranslation();
    const aT = t.alerts.subscribeAlert;
    const { showToast } = useToast();
    const { focusMode } = useToolFocus();

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [testing, setTesting] = useState(false);
    const [enabled, setEnabled] = useState(false);
    const initial = useMemo(() => readSubscribeAlertPrefs(session.userId), [session.userId]);
    const [savedDraft, setSavedDraft] = useState<HomeDraft>(() => draftFromConfig(initial));
    const [cooldownSec, setCooldownSec] = useState(initial.cooldownSec);
    const [announceChat, setAnnounceChat] = useState(initial.announceChat);
    const [reactionMode, setReactionMode] = useState<SubscribeReactionMode>(initial.reactionMode);
    const [messageTemplates, setMessageTemplates] = useState(() =>
        messageTemplatesFromConfig(initial)
    );
    const [messageTemplatesResub, setMessageTemplatesResub] = useState(
        () => draftFromConfig(initial).messageTemplatesResub
    );
    const [messageTemplatesGift, setMessageTemplatesGift] = useState(
        () => draftFromConfig(initial).messageTemplatesGift
    );
    const [templateKind, setTemplateKind] = useState<SubscribeSubKind>('new');
    const [testSubKind, setTestSubKind] = useState<SubscribeSubKind>('new');
    const [imageUrls, setImageUrls] = useState(() => imageUrlsFromConfig(initial));
    const [imageUrlError, setImageUrlError] = useState(false);

    const reactionGroupRef = useRef<HTMLDivElement | null>(null);
    const reactionBtnRefs = useRef<(HTMLButtonElement | null)[]>([]);
    const [reactionPill, setReactionPill] = useState<{
        top: number;
        left: number;
        width: number;
        height: number;
    } | null>(null);
    const [smoothReactionPill, setSmoothReactionPill] = useState(false);
    const messageInputRefs = useRef<(HTMLInputElement | null)[]>([]);
    const focusedMessageIndexRef = useRef(0);

    const applyDraft = (draft: HomeDraft) => {
        setCooldownSec(draft.cooldownSec);
        setReactionMode(draft.reactionMode);
        setMessageTemplates(draft.messageTemplates);
        setMessageTemplatesResub(draft.messageTemplatesResub);
        setMessageTemplatesGift(draft.messageTemplatesGift);
        setImageUrls(draft.imageUrls.length > 0 ? draft.imageUrls : ['']);
        setImageUrlError(false);
    };

    const activeMessageTemplates =
        templateKind === 'resub'
            ? messageTemplatesResub
            : templateKind === 'gift'
              ? messageTemplatesGift
              : messageTemplates;

    const setActiveMessageTemplates = (updater: (prev: string[]) => string[]) => {
        if (templateKind === 'resub') setMessageTemplatesResub(updater);
        else if (templateKind === 'gift') setMessageTemplatesGift(updater);
        else setMessageTemplates(updater);
    };

    useEffect(() => {
        if (!active) return;
        let cancelled = false;
        void (async () => {
            try {
                const data = await apiFetch<{ subscription: SubscribeAlertSubscription }>(
                    API_ENDPOINTS.eventAlert('subscribe'),
                    session,
                    { method: 'GET' }
                );
                if (cancelled) return;
                setEnabled(Boolean(data.subscription?.enabled));
                const cfg = readSubscribeAlertPrefs(session.userId);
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
    }, [active, session.userId]);

    const currentDraft: HomeDraft = {
        cooldownSec,
        reactionMode,
        messageTemplates,
        messageTemplatesResub,
        messageTemplatesGift,
        imageUrls
    };
    const dirty = draftKey(currentDraft) !== draftKey(savedDraft);

    const reactionModes: { id: SubscribeReactionMode; label: string }[] = [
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
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [
        reactionMode,
        aT.reactionModeMessage,
        aT.reactionModeImage,
        loading,
        panelReady
    ]);

    const selectReactionMode = (mode: SubscribeReactionMode) => {
        if (mode === reactionMode) return;
        setReactionMode(mode);
        // El modo se aplica al instante; no cuenta como draft pendiente de Guardar.
        patchSubscribeAlertPrefs(session.userId, { reactionMode: mode });
        setSavedDraft((prev) => ({ ...prev, reactionMode: mode }));
    };

    const toggleAnnounceChat = () => {
        setAnnounceChat((prev) => {
            const next = !prev;
            const cfg = readSubscribeAlertPrefs(session.userId);
            writeSubscribeAlertPrefs(session.userId, {
                ...cfg,
                announceChat: next
            });
            showToast(next ? aT.announceChatOn : aT.announceChatOff, 'info');
            return next;
        });
    };

    const toggleEnabled = async (nextEnabled: boolean) => {
        setSaving(true);
        try {
            const data = await apiFetch<{
                subscription: SubscribeAlertSubscription;
                localOnly?: boolean;
                message?: string;
            }>(API_ENDPOINTS.eventAlert('subscribe'), session, {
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
                /permisos|permissions|permiss|subscribe/i.test(raw) &&
                /actualiz|update|atualiz/i.test(raw);
            showToast(needsPerms ? aT.permissionsNeeded : raw || aT.saveError, 'error');
        } finally {
            setSaving(false);
        }
    };

    const buildHomePrefsPatch = (): SubscribeAlertUrlConfig | null => {
        const prev = readSubscribeAlertPrefs(session.userId);
        let nextMessage = prev.messageTemplate;
        let nextMessageTemplates = prev.messageTemplates;
        let nextResub = prev.messageTemplatesResub;
        let nextGift = prev.messageTemplatesGift;
        let nextImageUrl = prev.imageUrl;
        let nextImageUrls = prev.imageUrls;

        if (reactionMode === 'message') {
            const normalized = normalizeSubscribeMessageTemplates(messageTemplates);
            const normalizedResub = normalizeSubscribeMessageTemplates(
                messageTemplatesResub,
                undefined,
                DEFAULT_SUBSCRIBE_RESUB_TEMPLATE
            );
            const normalizedGift = normalizeSubscribeMessageTemplates(
                messageTemplatesGift,
                undefined,
                DEFAULT_SUBSCRIBE_GIFT_TEMPLATE
            );
            if (normalized.length < SUBSCRIBE_MESSAGE_TEMPLATES_MIN) return null;
            nextMessageTemplates = normalized;
            nextResub = normalizedResub;
            nextGift = normalizedGift;
            nextMessage = normalized[0]!;
            setMessageTemplates(normalized);
            setMessageTemplatesResub(normalizedResub);
            setMessageTemplatesGift(normalizedGift);
        } else {
            const normalized = normalizeImageUrls(imageUrls);
            if (normalized.length < SUBSCRIBE_IMAGE_URLS_MIN) {
                setImageUrlError(true);
                return null;
            }
            nextImageUrls = normalized;
            nextImageUrl = normalized[0] || '';
            // Pie de imagen se edita en el overlay (como Bits); no pisarlo desde el home.
            nextMessage = normalizeOptionalMessage(prev.messageTemplate);
            setImageUrls(normalized);
            setImageUrlError(false);
        }

        return {
            ...prev,
            cooldownSec,
            announceChat: prev.announceChat,
            reactionMode,
            imageUrl: nextImageUrl,
            imageUrls: nextImageUrls,
            messageTemplate: nextMessage,
            messageTemplates: nextMessageTemplates,
            messageTemplatesResub: nextResub,
            messageTemplatesGift: nextGift
        };
    };

    const saveLocalConfig = () => {
        const next = buildHomePrefsPatch();
        if (!next) {
            if (reactionMode === 'message') showToast(aT.messageTemplatesMin, 'warning');
            else showToast(aT.imageUrlError, 'warning');
            return;
        }
        writeSubscribeAlertPrefs(session.userId, next);
        setSavedDraft(draftFromConfig(next));
        showToast(aT.saved, 'success', 'subscribe-alert-save');
        noteProductAction();
    };

    /** Escribe el draft home en prefs sin toast (para que la URL Overlay coincida). */
    const flushHomeDraftToPrefs = () => {
        if (!dirty) return;
        const next = buildHomePrefsPatch();
        if (!next) return;
        writeSubscribeAlertPrefs(session.userId, next);
        setSavedDraft(draftFromConfig(next));
    };

    const cancelLocalConfig = () => {
        applyDraft(savedDraft);
    };

    const applyPresetConfig = (cfg: SubscribeAlertUrlConfig) => {
        const draft = draftFromConfig(cfg);
        setSavedDraft(draft);
        applyDraft(draft);
        setAnnounceChat(cfg.announceChat);
        setReactionMode(cfg.reactionMode);
    };

    const onMessageTemplateChange = (index: number, value: string) => {
        setActiveMessageTemplates((prev) => prev.map((item, i) => (i === index ? value : item)));
    };

    const addMessageTemplate = () => {
        setActiveMessageTemplates((prev) =>
            prev.length >= SUBSCRIBE_MESSAGE_TEMPLATES_MAX
                ? prev
                : [...prev, defaultTemplateForKind(templateKind)]
        );
    };

    const removeMessageTemplate = (index: number) => {
        setActiveMessageTemplates((prev) => {
            if (prev.length <= SUBSCRIBE_MESSAGE_TEMPLATES_MIN) {
                return prev.map((item, i) =>
                    i === index ? defaultTemplateForKind(templateKind) : item
                );
            }
            return prev.filter((_, i) => i !== index);
        });
    };

    const insertMessageVar = (token: string) => {
        const list = activeMessageTemplates;
        const index = Math.min(
            Math.max(0, focusedMessageIndexRef.current),
            Math.max(0, list.length - 1)
        );
        const el = messageInputRefs.current[index];
        const current = list[index] || '';
        if (!el) {
            setActiveMessageTemplates((prev) =>
                prev.map((item, i) => (i === index ? `${item}${token}` : item))
            );
            return;
        }
        const start = el.selectionStart ?? current.length;
        const end = el.selectionEnd ?? current.length;
        const next = `${current.slice(0, start)}${token}${current.slice(end)}`;
        setActiveMessageTemplates((prev) => prev.map((item, i) => (i === index ? next : item)));
        requestAnimationFrame(() => {
            const pos = Math.min(start + token.length, next.length);
            el.focus();
            el.setSelectionRange(pos, pos);
        });
    };

    const onImageUrlChange = (index: number, value: string) => {
        setImageUrls((prev) => prev.map((item, i) => (i === index ? value : item)));
        setImageUrlError(value.trim().length > 0 && !isValidSubscribeImageUrl(value));
    };

    const addImageUrl = () => {
        setImageUrls((prev) => (prev.length >= SUBSCRIBE_IMAGE_URLS_MAX ? prev : [...prev, '']));
    };

    const removeImageUrl = (index: number) => {
        setImageUrls((prev) => {
            if (prev.length <= SUBSCRIBE_IMAGE_URLS_MIN) {
                return prev.map((item, i) => (i === index ? '' : item));
            }
            return prev.filter((_, i) => i !== index);
        });
        setImageUrlError(false);
    };

    const testInObs = async () => {
        if (!enabled) {
            showToast(aT.testDisabled, 'warning');
            return;
        }
        setTesting(true);
        try {
            await apiFetch(API_ENDPOINTS.ALERTS_SUBSCRIBE_TEST, session, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userName: 'test', subKind: testSubKind })
            });
            showToast(aT.testSent, 'success');
        } catch (err) {
            const raw = err instanceof Error ? err.message : '';
            showToast(raw || aT.testError, 'error');
        } finally {
            setTesting(false);
        }
    };

    return {
        active,
        aT,
        focusMode,
        loading,
        saving,
        testing,
        enabled,
        toggleEnabled,
        cooldownSec,
        setCooldownSec,
        announceChat,
        toggleAnnounceChat,
        reactionMode,
        selectReactionMode,
        reactionModes,
        reactionGroupRef,
        reactionBtnRefs,
        reactionPill,
        smoothReactionPill,
        messageTemplates: activeMessageTemplates,
        messageTemplatesNew: messageTemplates,
        messageTemplatesResub,
        messageTemplatesGift,
        templateKind,
        setTemplateKind,
        testSubKind,
        setTestSubKind,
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
        dirty,
        saveLocalConfig,
        flushHomeDraftToPrefs,
        cancelLocalConfig,
        applyPresetConfig,
        testInObs
    };
}
