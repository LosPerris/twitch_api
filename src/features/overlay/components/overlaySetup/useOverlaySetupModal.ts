import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRequiredSession } from '@/core/session/useSession';
import { fetchOverlayLink } from '@/features/overlay/lib/sync';
import {
    getOverlayPlatformGuide,
    type OverlayPlatform
} from '@/features/overlay/lib/overlaySetupGuide';
import type { OverlayTool } from '@/features/overlay/lib/types';
import { useToast } from '@/shared/ui/toast/ToastProvider';
import { useTranslation } from '@/core/i18n/I18nContext';
import { readScopedPref } from '@/core/session/localPrefs';
import {
    appendOverlayAppearanceParams,
    isOverlayScaleId,
    type OverlayScaleId
} from '@/features/overlay/lib/overlayAppearance';
import { appendBitsRouletteParams } from '@/features/alerts/lib/bitsRouletteUrl';
import { readBitsRoulettePrefs } from '@/features/alerts/lib/bitsRoulettePrefs';
import { appendFollowAlertParams } from '@/features/alerts/lib/followAlertUrl';
import { readFollowAlertPrefs } from '@/features/alerts/lib/followAlertPrefs';
import { appendSubscribeAlertParams } from '@/features/alerts/lib/subscribeAlertUrl';
import { readSubscribeAlertPrefs } from '@/features/alerts/lib/subscribeAlertPrefs';
import { appendRaidAlertParams } from '@/features/alerts/lib/raidAlertUrl';
import { readRaidAlertPrefs } from '@/features/alerts/lib/raidAlertPrefs';
import { appendTimersOverlayParams } from '@/features/tools/timers/lib/timersOverlayUrl';
import { readTimersOverlayPrefs } from '@/features/tools/timers/lib/timersOverlayPrefs';
import { copyText } from '@/core/utils/clipboard';
import { noteProductAction } from '@/features/dashboard/support/supportPromptStorage';
import {
    overlayColorPrefKey,
    overlayScalePrefKey
} from '@/features/overlay/components/overlaySetup/overlaySetupPrefs';

function readObsColor(tool: OverlayTool, userId: string | undefined): string {
    return readScopedPref(overlayColorPrefKey(tool), userId) || 'auto';
}

function readObsScale(tool: OverlayTool, userId: string | undefined): OverlayScaleId {
    const stored = readScopedPref(overlayScalePrefKey(tool), userId);
    return stored && isOverlayScaleId(stored) ? stored : 'md';
}

export function useOverlaySetupModal(open: boolean, tool: OverlayTool) {
    const session = useRequiredSession();
    const { showToast } = useToast();
    const { t } = useTranslation();
    const mT = t.overlay.setupModal;
    const gT = t.overlay.guide;
    const [platform, setPlatform] = useState<OverlayPlatform>('obs');
    const [rawUrl, setRawUrl] = useState('');
    const [loading, setLoading] = useState(false);
    const [copying, setCopying] = useState(false);
    const [copied, setCopied] = useState(false);
    const [obsScale, setObsScale] = useState<OverlayScaleId>(() =>
        readObsScale(tool, session.userId)
    );
    const [bitsMode, setBitsMode] = useState(() => readBitsRoulettePrefs(session.userId).reactionMode);
    const [followMode, setFollowMode] = useState(() => {
        if (tool === 'subscribe-alert') {
            return readSubscribeAlertPrefs(session.userId).reactionMode;
        }
        if (tool === 'raid-alert') {
            return readRaidAlertPrefs(session.userId).reactionMode;
        }
        return readFollowAlertPrefs(session.userId).reactionMode;
    });

    const guide = useMemo(
        () => getOverlayPlatformGuide(tool, platform, gT, obsScale, bitsMode, followMode),
        [tool, platform, gT, obsScale, bitsMode, followMode]
    );
    const toolLabel = gT.tools[tool] ?? tool;

    const buildFinalUrl = useCallback(
        (base: string) => {
            const color = readObsColor(tool, session.userId);
            const scale = readObsScale(tool, session.userId);
            let url = appendOverlayAppearanceParams(base, { color, scale });
            if (tool === 'bits-roulette') {
                url = appendBitsRouletteParams(url, readBitsRoulettePrefs(session.userId));
            }
            if (tool === 'follow-alert') {
                url = appendFollowAlertParams(url, readFollowAlertPrefs(session.userId));
            }
            if (tool === 'subscribe-alert') {
                url = appendSubscribeAlertParams(url, readSubscribeAlertPrefs(session.userId));
            }
            if (tool === 'raid-alert') {
                url = appendRaidAlertParams(url, readRaidAlertPrefs(session.userId));
            }
            if (tool === 'timers') {
                url = appendTimersOverlayParams(url, readTimersOverlayPrefs(session.userId));
            }
            return url;
        },
        [session.userId, tool]
    );

    const finalUrl = useMemo(
        () => (rawUrl ? buildFinalUrl(rawUrl) : ''),
        [rawUrl, buildFinalUrl]
    );

    const loadUrl = useCallback(async () => {
        setLoading(true);
        try {
            const bitsPrefs = readBitsRoulettePrefs(session.userId);
            const next = await fetchOverlayLink(
                tool,
                session,
                tool === 'bits-roulette' ? { prizes: bitsPrefs.options } : undefined
            );
            if (!next) {
                showToast(mT.generateError, 'error');
                setRawUrl('');
                return null;
            }
            setRawUrl(next);
            return next;
        } catch {
            showToast(mT.generateError, 'error');
            setRawUrl('');
            return null;
        } finally {
            setLoading(false);
        }
    }, [session, showToast, tool, mT.generateError]);

    useEffect(() => {
        if (!open) return;
        setPlatform('obs');
        setCopied(false);
        setObsScale(readObsScale(tool, session.userId));
        setBitsMode(readBitsRoulettePrefs(session.userId).reactionMode);
        setFollowMode(
            tool === 'subscribe-alert'
                ? readSubscribeAlertPrefs(session.userId).reactionMode
                : tool === 'raid-alert'
                  ? readRaidAlertPrefs(session.userId).reactionMode
                  : readFollowAlertPrefs(session.userId).reactionMode
        );
        void loadUrl();
        // Solo al abrir el modal.
        // eslint-disable-next-line react-hooks/exhaustive-deps -- open/tool gate
    }, [open, session.userId, tool]);

    useEffect(() => {
        if (!copied) return;
        const timer = window.setTimeout(() => setCopied(false), 2000);
        return () => window.clearTimeout(timer);
    }, [copied]);

    const copyUrl = async () => {
        if (copying) return;
        setCopying(true);
        try {
            let urlToCopy = finalUrl;
            if (tool === 'bits-roulette') {
                const next = await loadUrl();
                if (!next) {
                    showToast(mT.copyError, 'error');
                    return;
                }
                urlToCopy = buildFinalUrl(next);
            }
            if (!urlToCopy) {
                showToast(mT.copyError, 'error');
                return;
            }
            const ok = await copyText(urlToCopy);
            if (ok) {
                setCopied(true);
                showToast(mT.copySuccess, 'success');
                noteProductAction();
            } else {
                showToast(mT.copyError, 'error');
            }
        } finally {
            setCopying(false);
        }
    };

    return {
        t,
        mT,
        platform,
        setPlatform,
        loading,
        copying,
        copied,
        guide,
        toolLabel,
        finalUrl,
        copyUrl
    };
}
