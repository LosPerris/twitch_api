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
import { copyText } from '@/core/utils/clipboard';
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

    const guide = useMemo(
        () => getOverlayPlatformGuide(tool, platform, gT, obsScale, bitsMode),
        [tool, platform, gT, obsScale, bitsMode]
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
