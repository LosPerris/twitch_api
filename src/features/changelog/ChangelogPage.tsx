import { Fragment, useEffect, useState, type MouseEvent, type ReactNode } from 'react';
import { I18nProvider, getBcp47, useTranslation } from '@/core/i18n/I18nContext';
import { appPath, docsReturnPath, staticPath } from '@/core/config/paths';
import { CHANGELOG, type ChangelogCopy, type ChangelogLocale } from './changelog';

function localeOf(locale: string): ChangelogLocale {
    if (locale === 'en' || locale === 'pt') return locale;
    return 'es';
}

function formatDay(date: string, locale: string): string {
    const parsed = new Date(`${date}T12:00:00`);
    if (Number.isNaN(parsed.getTime())) return date;
    return parsed.toLocaleDateString(getBcp47(locale), {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });
}

function RichText({ text }: { text: string }) {
    const parts = text.split(/(`[^`]+`)/g);
    return parts.map((part, index) => {
        if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
            return (
                <code
                    key={index}
                    className="mx-0.5 inline-flex items-center rounded-md border border-border-subtle bg-bg-secondary px-1.5 py-px font-mono text-[0.8125rem] text-text-main"
                >
                    {part.slice(1, -1)}
                </code>
            );
        }
        return <Fragment key={index}>{part}</Fragment>;
    });
}

function text(copy: ChangelogCopy, locale: string): string {
    return copy[localeOf(locale)];
}

function ChangelogBody() {
    const { t, locale } = useTranslation();
    const cT = t.changelog;
    const [returnPath, setReturnPath] = useState(() => appPath('/'));

    useEffect(() => {
        setReturnPath(docsReturnPath());
    }, []);

    const handleBack = (e: MouseEvent<HTMLAnchorElement>) => {
        if (document.referrer && document.referrer.includes(window.location.hostname)) {
            e.preventDefault();
            window.history.back();
        }
    };

    return (
        <div className="flex flex-1 flex-col bg-bg-main text-text-main">
            <header className="border-b border-border-subtle">
                <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-5">
                    <a href={appPath('/')} className="flex items-center gap-2.5 no-underline">
                        <img
                            src={staticPath('/img/logo.svg')}
                            alt=""
                            className="size-7 object-contain"
                            draggable={false}
                        />
                        <span className="text-[0.95rem] font-semibold tracking-tight">LosPerris API</span>
                    </a>
                    <a
                        href={returnPath}
                        onClick={handleBack}
                        className="text-sm text-text-muted no-underline transition hover:text-text-main"
                    >
                        {cT.back}
                    </a>
                </div>
            </header>
            <div className="mx-auto w-full max-w-3xl flex-1 px-5 py-10 md:py-14">
                <p className="text-[11px] font-semibold tracking-[0.16em] text-primary uppercase">
                    {cT.kicker}
                </p>
                <h1 className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl">{cT.title}</h1>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-text-muted">{cT.intro}</p>
                <div className="mt-10 space-y-8">
                    {CHANGELOG.map((entry) => (
                        <article
                            key={entry.id}
                            id={entry.id}
                            className="scroll-mt-8 border-t border-border-subtle pt-8"
                        >
                            <p className="text-[12px] font-medium text-text-muted">
                                {formatDay(entry.date, locale)}
                            </p>
                            <h2 className="mt-1 text-xl font-semibold">{text(entry.title, locale)}</h2>
                            {entry.sections.map((section) => (
                                <Section
                                    key={text(section.title, locale)}
                                    title={text(section.title, locale)}
                                >
                                    {section.items.map((item) => (
                                        <li key={text(item, locale)} className="leading-relaxed">
                                            <RichText text={text(item, locale)} />
                                        </li>
                                    ))}
                                </Section>
                            ))}
                        </article>
                    ))}
                </div>
            </div>
        </div>
    );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
    return (
        <div className="mt-5">
            <h3 className="text-[11px] font-semibold tracking-[0.14em] text-primary uppercase">{title}</h3>
            <ul className="mt-2.5 list-disc space-y-2 pl-5 text-sm text-text-muted marker:text-text-muted">
                {children}
            </ul>
        </div>
    );
}

export function ChangelogPage() {
    return (
        <I18nProvider>
            <ChangelogBody />
        </I18nProvider>
    );
}
