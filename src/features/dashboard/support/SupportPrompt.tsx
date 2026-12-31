import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import type { DashboardTab } from '@/core/config/config';
import { useTranslation } from '@/core/i18n/I18nContext';
import {
    onProductAction,
    recordProductAction,
    resetProductActions,
    SUPPORT_PROJECT_URL,
    SUPPORT_PROMPT_AFTER_ACTION_MS,
    SUPPORT_PROMPT_EVERY,
    SUPPORT_PROMPT_GESTURE_MS
} from './supportPromptStorage';

const PROMPT_OUT_MS = 320;

type PromptPhase = 'closed' | 'open' | 'leaving';

type SupportPromptProps = {
    userId: string;
    tab: DashboardTab;
    hidden?: boolean;
};

export function SupportPrompt({ userId, tab, hidden = false }: SupportPromptProps) {
    const { t } = useTranslation();
    const copy = t.common.supportPrompt;
    const [phase, setPhase] = useState<PromptPhase>('closed');
    const hiddenRef = useRef(hidden);
    const phaseRef = useRef(phase);
    hiddenRef.current = hidden;
    phaseRef.current = phase;

    useEffect(() => {
        let lastGesture = 0;
        let showTimer = 0;

        const stop = onProductAction(() => {
            if (hiddenRef.current || phaseRef.current !== 'closed') return;
            const now = Date.now();
            if (now - lastGesture < SUPPORT_PROMPT_GESTURE_MS) return;
            lastGesture = now;
            const count = recordProductAction(userId);
            if (count < SUPPORT_PROMPT_EVERY) return;
            window.clearTimeout(showTimer);
            showTimer = window.setTimeout(() => {
                if (hiddenRef.current || phaseRef.current !== 'closed') return;
                resetProductActions(userId);
                setPhase('open');
            }, SUPPORT_PROMPT_AFTER_ACTION_MS);
        });

        return () => {
            stop();
            window.clearTimeout(showTimer);
        };
    }, [userId]);

    useEffect(() => {
        if (phase !== 'leaving') return;
        const timer = window.setTimeout(() => setPhase('closed'), PROMPT_OUT_MS);
        return () => window.clearTimeout(timer);
    }, [phase]);

    if (phase === 'closed' || hidden) return null;

    const dismiss = () => {
        setPhase((current) => (current === 'open' ? 'leaving' : current));
    };

    const support = () => {
        setPhase((current) => (current === 'open' ? 'leaving' : current));
        window.open(SUPPORT_PROJECT_URL, '_blank', 'noopener,noreferrer');
    };

    const section = t.sidebar.items[tab];

    return (
        <div className="pointer-events-none fixed inset-x-0 top-0 z-[900] flex justify-center px-4 pt-4 lg:pl-[var(--lp-sidebar-w,220px)]">
            <div
                role="dialog"
                aria-labelledby="support-prompt-title"
                className={`flex w-full max-w-2xl flex-col gap-3 rounded-2xl border border-border-subtle bg-bg-modal py-3 pr-2 pl-3 shadow-[0_12px_32px_rgba(0,0,0,0.35)] motion-reduce:animate-none sm:flex-row sm:items-center sm:gap-4 ${
                    phase === 'leaving'
                        ? 'pointer-events-none motion-safe:animate-prompt-out-up'
                        : 'pointer-events-auto motion-safe:animate-prompt-in-down'
                }`}
            >
                <span className="h-9 w-1 shrink-0 rounded-full bg-primary" aria-hidden />
                <div className="min-w-0 flex-1 py-0.5">
                    <p id="support-prompt-title" className="text-[0.9375rem] font-semibold tracking-tight text-text-main">
                        {copy.title(section)}
                    </p>
                    <p className="mt-1 text-[0.8125rem] leading-relaxed text-text-muted">{copy.body}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                    <button
                        type="button"
                        onClick={dismiss}
                        className="rounded-lg px-2.5 py-1.5 text-[0.8125rem] font-medium text-text-muted transition hover:text-text-main"
                    >
                        {copy.later}
                    </button>
                    <button
                        type="button"
                        onClick={support}
                        className="rounded-lg bg-primary-btn px-3 py-1.5 text-[0.8125rem] font-semibold text-white transition hover:bg-primary-hover"
                    >
                        {copy.support}
                    </button>
                    <button
                        type="button"
                        onClick={dismiss}
                        className="rounded-lg p-1.5 text-text-muted hover:bg-white/[0.04] hover:text-text-main"
                        aria-label={t.common.aria.close}
                    >
                        <X className="size-3.5" aria-hidden />
                    </button>
                </div>
            </div>
        </div>
    );
}
