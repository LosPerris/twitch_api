import { Check, Loader2, AlertTriangle, Play, BookOpen } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';

const SHOW_MS = 8000;
const FADE_MS = 1000;
import { fadeIn, panelCard, responseCard } from '@/core/utils/tw';
import { InfoTooltip } from '@/shared/ui/InfoTooltip';
import { useTranslation } from '@/core/i18n/I18nContext';
import { appPath, saveDocsReturnPath } from '@/core/config/paths';
import { useCommandConfig } from '@/features/commands/hooks/useCommandStore';
import { CommandStep, CommandStepList } from './CommandSteps';

interface ApiTestCardProps {
    title: string;
    description: string;
    infoTooltip?: string;
    children: ReactNode;
    onTest: () => Promise<void>;
    result: {
        status: 'idle' | 'loading' | 'success' | 'error';
        message: string;
        docsHint?: 'errors' | 'limits' | null;
    };
    buttonLabel?: string;
    commandId?: string;
}

export function ApiTestCard({
    title,
    description,
    infoTooltip,
    children,
    onTest,
    result,
    buttonLabel,
    commandId
}: ApiTestCardProps) {
    const { t } = useTranslation();
    const [stored] = useCommandConfig(commandId || 'shoutout');
    const customStep = Boolean(
        commandId &&
            (stored.extraValues.reply === 'custom' ||
                (stored.extraValues.reply == null && stored.template.trim().length > 0))
    );
    const isActive = result.status === 'success' || result.status === 'error';
    const finalBtnLabel = buttonLabel || t.commands.apiTest.btnTest;

    const [remainingMs, setRemainingMs] = useState(0);

    useEffect(() => {
        if (!isActive) {
            setRemainingMs(0);
            return;
        }

        const start = performance.now();
        let frame = 0;
        const tick = (now: number) => {
            const left = Math.max(0, SHOW_MS - (now - start));
            setRemainingMs(left);
            if (left > 0) frame = requestAnimationFrame(tick);
        };

        setRemainingMs(SHOW_MS);
        frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
    }, [isActive, result.status, result.message]);

    const visible = remainingMs > 0;
    const opacity = remainingMs >= FADE_MS ? 1 : remainingMs / FADE_MS;
    const secondsLeft = Math.max(1, Math.ceil(remainingMs / 1000));
    const progress = remainingMs / SHOW_MS;

    const docsHref =
        result.docsHint === 'limits'
            ? appPath('/docs/limits')
            : result.docsHint === 'errors'
              ? appPath('/docs/extras/errores')
              : null;
    const docsLabel =
        result.docsHint === 'limits'
            ? t.commands.apiTest.docsLimits
            : result.docsHint === 'errors'
              ? t.commands.apiTest.docsErrors
              : null;

    return (
        <div className={`${panelCard} ${fadeIn} mb-4 p-4 [animation-delay:60ms]`}>
            <CommandStepList>
                <CommandStep
                    n={customStep ? 4 : 3}
                    title={title}
                    hint={description}
                    aside={infoTooltip ? <InfoTooltip text={infoTooltip} placement="bottom" /> : null}
                >
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            if (result.status === 'loading') return;
                            void onTest();
                        }}
                    >
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                            <div className="grid min-w-0 flex-1 grid-cols-1 gap-2 sm:grid-cols-2">{children}</div>
                            <button
                                type="submit"
                                disabled={result.status === 'loading'}
                                className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-primary-btn px-3 text-[0.75rem] font-medium text-white transition-colors hover:bg-primary-hover disabled:opacity-50"
                            >
                                {result.status === 'loading' ? (
                                    <Loader2 className="size-3.5 shrink-0 animate-spin" />
                                ) : (
                                    <Play className="size-3.5 shrink-0" />
                                )}
                                {result.status === 'loading' ? t.commands.apiTest.btnTesting : finalBtnLabel}
                            </button>
                        </div>

                        <div className="[overflow-anchor:none]">
                            <div
                                className={`${responseCard} !flex-col !items-stretch ${
                                    visible ? 'flex' : 'hidden'
                                } ${
                                    result.status === 'success'
                                        ? 'border-primary/30 bg-primary/10'
                                        : result.status === 'error'
                                          ? 'border-error/30 bg-error/15'
                                          : ''
                                }`}
                                style={{ opacity }}
                            >
                                <div className="flex items-center gap-3">
                                    {result.status === 'success' && (
                                        <Check className="size-4 shrink-0 text-primary" />
                                    )}
                                    {result.status === 'error' && (
                                        <AlertTriangle className="size-4 shrink-0 text-error" />
                                    )}
                                    <div
                                        className={`min-w-0 flex-1 break-words text-[0.8125rem] leading-snug ${
                                            result.status === 'error' ? 'text-error' : 'text-text-main'
                                        }`}
                                    >
                                        {result.message}
                                        {result.status === 'error' && docsHref && docsLabel ? (
                                            <a
                                                href={docsHref}
                                                onClick={saveDocsReturnPath}
                                                className="mt-1.5 inline-flex items-center gap-1.5 text-[0.75rem] font-medium text-brand-text underline-offset-2 hover:underline"
                                            >
                                                <BookOpen className="size-3.5 shrink-0" aria-hidden />
                                                {docsLabel}
                                            </a>
                                        ) : null}
                                    </div>
                                    <span className="shrink-0 text-[0.6875rem] tabular-nums text-text-muted">
                                        {t.commands.apiTest.hidesIn.replace('{s}', String(secondsLeft))}
                                    </span>
                                </div>
                                <div className="mt-2 h-0.5 overflow-hidden rounded-full bg-white/10">
                                    <div
                                        className={`h-full w-full origin-left ${
                                            result.status === 'error' ? 'bg-error' : 'bg-primary'
                                        }`}
                                        style={{ transform: `scaleX(${progress})` }}
                                    />
                                </div>
                            </div>
                        </div>
                    </form>
                </CommandStep>
            </CommandStepList>
        </div>
    );
}
