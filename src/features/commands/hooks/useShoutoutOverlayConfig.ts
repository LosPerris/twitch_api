import { useCallback, useEffect, useRef, useState } from 'react';
import { API_ENDPOINTS } from '@/core/config/config';
import { useRequiredSession } from '@/core/session/useSession';
import { withApiCredentials } from '@/core/auth/apiCredentials';
import { authHeaders, apiFetch } from '@/core/auth';
import { publishOverlayState } from '@/features/overlay/lib/sync';
import type { AnyOverlayState, ShoutoutOverlayState } from '@/features/overlay/lib/types';
import {
    normalizeShoutoutOverlayState,
    shoutoutSettingsPayload
} from '@/features/commands/lib/shoutoutOverlayPrefs';
import { useTranslation } from '@/core/i18n/I18nContext';
import { useToast } from '@/shared/ui/toast/ToastProvider';
import { noteProductAction } from '@/features/dashboard/support/supportPromptStorage';

export function useShoutoutOverlayConfig() {
    const session = useRequiredSession();
    const { t } = useTranslation();
    const { showToast } = useToast();
    const overlayT = t.commands.views.shoutout.overlay;

    const [overlay, setOverlay] = useState<ShoutoutOverlayState>(() =>
        normalizeShoutoutOverlayState(null)
    );
    const [ready, setReady] = useState(false);
    const [saving, setSaving] = useState(false);
    const [testing, setTesting] = useState(false);
    const [testUser, setTestUser] = useState('');
    const overlayRef = useRef(overlay);
    overlayRef.current = overlay;
    const saveTimer = useRef<number | null>(null);
    const messageInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        let cancelled = false;
        void (async () => {
            try {
                const res = await fetch(
                    `${API_ENDPOINTS.OVERLAY_STATE}shoutout/`,
                    withApiCredentials({
                        method: 'GET',
                        headers: { ...authHeaders(session, { preferApiKey: true }) }
                    })
                );
                if (!res.ok) return;
                const data = (await res.json()) as { state?: unknown };
                if (cancelled) return;
                setOverlay(normalizeShoutoutOverlayState(data.state));
            } catch { /* ignore */ } finally {
                if (!cancelled) setReady(true);
            }
        })();
        return () => {
            cancelled = true;
            if (saveTimer.current) window.clearTimeout(saveTimer.current);
        };
    }, [session]);

    const persist = useCallback(
        (next: ShoutoutOverlayState, immediate = false) => {
            const settings = shoutoutSettingsPayload(next);
            const local: ShoutoutOverlayState = {
                ...settings,
                lastShoutout: next.lastShoutout
            };
            setOverlay(local);
            overlayRef.current = local;
            if (saveTimer.current) window.clearTimeout(saveTimer.current);
            const run = async () => {
                setSaving(true);
                try {
                    // Sin lastShoutout: el backend conserva el clip actual y no lo re-lanza.
                    await publishOverlayState('shoutout', settings as AnyOverlayState, session);
                    noteProductAction();
                } finally {
                    setSaving(false);
                }
            };
            if (immediate) {
                void run();
                return;
            }
            saveTimer.current = window.setTimeout(() => void run(), 400);
        },
        [session]
    );

    const patch = useCallback(
        (partial: Partial<ShoutoutOverlayState>, immediate = false) => {
            persist({ ...overlayRef.current, ...partial }, immediate);
        },
        [persist]
    );

    const runOverlayTest = async () => {
        const touser = testUser.trim().toLowerCase().replace(/^@/, '');
        const fakePlaceholders = new Set([
            'canal_con_clips',
            'channel_with_clips',
            'canal_com_clips',
            'touser',
            '{user}',
            'user'
        ]);
        if (!touser || fakePlaceholders.has(touser)) {
            showToast(overlayT.testMissingUser, 'error');
            return;
        }
        if (!overlay.enabled) {
            showToast(overlayT.testDisabled, 'error');
            return;
        }
        setTesting(true);
        try {
            await apiFetch(API_ENDPOINTS.SHOUTOUT_OVERLAY_TEST, session, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ touser })
            });
            showToast(overlayT.testOk, 'success');
        } catch (err) {
            const msg = err instanceof Error ? err.message : overlayT.testError;
            showToast(msg || overlayT.testError, 'error');
        } finally {
            setTesting(false);
        }
    };

    const busy = !ready;
    const controlsOff = busy || !overlay.enabled;

    return {
        session,
        overlayT,
        overlay,
        saving,
        testing,
        testUser,
        setTestUser,
        patch,
        runOverlayTest,
        overlayRef,
        messageInputRef,
        busy,
        controlsOff
    };
}