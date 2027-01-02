import { useId, type ReactNode } from 'react';
import { ArrowUpRight, BookOpen, HelpCircle } from 'lucide-react';
import { useTranslation } from '@/core/i18n/I18nContext';
import { saveDocsReturnPath } from '@/core/config/paths';

interface InfoTooltipProps {
    text?: ReactNode;
    className?: string;
    /** `bottom` por defecto; usa `top` si hay espacio arriba. */
    placement?: 'top' | 'bottom';
    /** `end` abre el globo hacia la izquierda; `start` hacia la derecha. */
    align?: 'start' | 'end';
    /** Guía de la acción, cuando no se entiende solo con el panel. */
    docsHref?: string;
}

export function InfoTooltip({
    text,
    className,
    placement = 'bottom',
    align = 'end',
    docsHref
}: InfoTooltipProps) {
    const opensBelow = placement === 'bottom';
    const tipId = useId();
    const { t } = useTranslation();

    if (!text && !docsHref) return null;

    return (
        <span className={`group/info relative inline-flex${className ? ` ${className}` : ''}`}>
            <button
                type="button"
                aria-label={t.common.aria.moreInfo}
                aria-describedby={tipId}
                className="inline-flex size-5 cursor-help items-center justify-center border-0 bg-transparent p-0 text-text-muted transition-colors hover:text-primary focus-visible:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-bg-main"
            >
                <HelpCircle className="size-4" aria-hidden="true" />
            </button>
            <span
                className={`invisible absolute z-[200] w-[min(17.5rem,calc(100vw-2rem))] opacity-0 transition duration-150 group-hover/info:visible group-hover/info:opacity-100 group-focus-within/info:visible group-focus-within/info:opacity-100 ${
                    align === 'start' ? 'left-0' : 'right-0'
                } ${opensBelow ? 'top-full pt-1.5' : 'bottom-full pb-1.5'}`}
            >
                <span
                    id={tipId}
                    role="tooltip"
                    className="relative block rounded-xl border border-border-strong bg-bg-modal text-left text-[0.8125rem] leading-5 font-normal text-text-main shadow-[0_8px_24px_rgba(0,0,0,0.35)]"
                >
                    <span
                        aria-hidden="true"
                        className={`absolute size-2 rotate-45 border-border-strong bg-bg-modal ${
                            align === 'start' ? 'left-1.5' : 'right-1.5'
                        } ${opensBelow ? '-top-1 border-t border-l' : '-bottom-1 border-r border-b'}`}
                    />
                    {text ? <span className="block px-3 py-2.5">{text}</span> : null}
                    {docsHref ? (
                        <a
                            href={docsHref}
                            onClick={saveDocsReturnPath}
                            className={`flex items-center gap-2 rounded-b-xl border-border-subtle px-3 py-2 text-[0.75rem] text-text-muted transition-colors hover:bg-text-main/5 hover:text-text-main ${
                                text ? 'border-t' : 'rounded-xl'
                            }`}
                        >
                            <BookOpen className="size-3.5 shrink-0" aria-hidden />
                            <span className="min-w-0 flex-1">{t.common.docs}</span>
                            <ArrowUpRight className="size-3.5 shrink-0 opacity-70" aria-hidden />
                        </a>
                    ) : null}
                </span>
            </span>
        </span>
    );
}
