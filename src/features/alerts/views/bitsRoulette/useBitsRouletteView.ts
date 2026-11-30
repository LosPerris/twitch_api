import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { API_ENDPOINTS } from '@/core/config/config';
import { apiFetch } from '@/core/auth';
import { useRequiredSession } from '@/core/session/useSession';
import { useTranslation } from '@/core/i18n/I18nContext';
import { useToast } from '@/shared/ui/toast/ToastProvider';
import { useToolFocus } from '@/features/dashboard/lib/ui/ToolFocusContext';
import {
    patchBitsRoulettePrefs,
    readBitsRoulettePrefs,
    writeBitsRoulettePrefs
} from '@/features/alerts/lib/bitsRoulettePrefs';
import {
    BITS_ROULETTE_OPTIONS_MIN,
    isValidBitsImageUrl,
    maxBitsRouletteOptionsForRole,
    normalizeImageUrl,
    normalizeMessageTemplate,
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

export function useBitsRouletteView(active: boolean) {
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
    const [threshold, setThreshold] = useState(initial.threshold);
    const [matchMode, setMatchMode] = useState<BitsMatchMode>(initial.matchMode);
    const [options, setOptions] = useState<string[]>(initial.options);
    const [cooldownSec, setCooldownSec] = useState(initial.cooldownSec);
    const [announceChat, setAnnounceChat] = useState(initial.announceChat);
    const [reactionMode, setReactionMode] = useState<BitsReactionMode>(initial.reactionMode);
    const [imageUrl, setImageUrl] = useState(initial.imageUrl);
    const [messageTemplate, setMessageTemplate] = useState(initial.messageTemplate);
    const [imageCaption, setImageCaption] = useState(
        initial.reactionMode === 'image'
            ? normalizeOptionalMessage(initial.messageTemplate)
            : ''
    );
    const [imageUrlDraft, setImageUrlDraft] = useState(initial.imageUrl);
    const [imageUrlError, setImageUrlError] = useState(false);
    const reactionGroupRef = useRef<HTMLDivElement>(null);
    const reactionBtnRefs = useRef<Array<HTMLButtonElement | null>>([]);
    const [reactionPill, setReactionPill] = useState<{
        top: number;
        left: number;
        width: number;
        height: number;
    } | null>(null);
    const [smoothReactionPill, setSmoothReactionPill] = useState(false);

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
                setThreshold(cfg.threshold);
                setMatchMode(cfg.matchMode);
                setOptions(cfg.options);
                setCooldownSec(cfg.cooldownSec);
                setAnnounceChat(cfg.announceChat);
                setReactionMode(cfg.reactionMode);
                setImageUrl(cfg.imageUrl);
                setImageUrlDraft(cfg.imageUrl);
                setMessageTemplate(cfg.messageTemplate);
                setImageCaption(
                    cfg.reactionMode === 'image'
                        ? normalizeOptionalMessage(cfg.messageTemplate)
                        : ''
                );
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
    }, [maxOptions]);

    const saveLocalConfig = () => {
        const prev = readBitsRoulettePrefs(session.userId, maxOptions);
        const cleaned = normalizePrizeOptions(options, maxOptions);
        let nextImageUrl = imageUrl;
        let nextMessage = normalizeMessageTemplate(messageTemplate);

        if (reactionMode === 'roulette') {
            if (cleaned.length < BITS_ROULETTE_OPTIONS_MIN) {
                showToast(aT.optionsMin, 'warning');
                return;
            }
        }
        if (reactionMode === 'image') {
            const normalized = normalizeImageUrl(imageUrlDraft);
            if (!normalized) {
                setImageUrlError(true);
                showToast(aT.imageUrlError, 'warning');
                return;
            }
            nextImageUrl = normalized;
            nextMessage = normalizeOptionalMessage(imageCaption);
            setImageUrl(normalized);
            setImageUrlDraft(normalized);
            setImageUrlError(false);
            setImageCaption(nextMessage);
        }

        const next: BitsRouletteUrlConfig = {
            ...prev,
            threshold,
            matchMode,
            options: cleaned,
            cooldownSec,
            announceChat,
            reactionMode,
            imageUrl: nextImageUrl,
            messageTemplate: nextMessage
        };
        setOptions(cleaned);
        setMessageTemplate(nextMessage);
        writeBitsRoulettePrefs(session.userId, next);
        showToast(aT.savedLocal, 'success');
    };

    const reactionModes: { id: BitsReactionMode; label: string }[] = [
        { id: 'roulette', label: aT.reactionModeRoulette },
        { id: 'message', label: aT.reactionModeMessage },
        { id: 'image', label: aT.reactionModeImage }
    ];

    useLayoutEffect(() => {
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
        const raf = window.requestAnimationFrame(() => setSmoothReactionPill(true));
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
        aT.reactionModeImage
    ]);

    const previewImageUrl = normalizeImageUrl(imageUrlDraft);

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
        setReactionMode(id);
        patchBitsRoulettePrefs(session.userId, { reactionMode: id }, maxOptions);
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

    const onImageUrlDraftChange = (value: string) => {
        setImageUrlDraft(value);
        setImageUrlError(value.trim().length > 0 && !isValidBitsImageUrl(value));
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
        messageTemplate,
        setMessageTemplate,
        imageUrlDraft,
        onImageUrlDraftChange,
        imageUrlError,
        imageCaption,
        setImageCaption,
        previewImageUrl,
        options,
        setOptions,
        toggleEnabled,
        saveLocalConfig,
        testSpin
    };
}