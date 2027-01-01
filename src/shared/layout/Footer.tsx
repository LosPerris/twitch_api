import { Fragment } from 'react';
import { appPath, legalPath } from '@/core/config/paths';
import { APP_BOTTOM_BAR, sidebarFooterOffset } from '@/core/utils/tw';

const GITHUB_REPO_URL = 'https://github.com/LosPerris/twitch_api';

const LEGAL_LINKS = [
    { href: legalPath('terminos'), label: 'Términos' },
    { href: legalPath('privacidad'), label: 'Privacidad' },
    { href: '/docs', label: 'API Docs' },
    { href: appPath('/changelog/'), label: 'Cambios' },
    { href: GITHUB_REPO_URL, label: 'GitHub', external: true }
] as const;

interface FooterProps {
    isDashboard?: boolean;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    [key: string]: any;
}

export function Footer({ isDashboard = false }: FooterProps) {
    const year = new Date().getFullYear();

    return (
        <footer
            className={`app-footer mt-auto flex w-full items-center bg-bg-main ${
                isDashboard
                    ? `${APP_BOTTOM_BAR} max-lg:h-auto max-lg:py-4 ${sidebarFooterOffset}`
                    : 'shrink-0 border-t border-border-subtle py-6'
            }`}
        >
            <div className="mx-auto flex w-full max-w-[1200px] flex-col items-center gap-2 px-6 text-[0.75rem] md:flex-row md:items-center md:justify-between md:gap-4">
                <p className="flex shrink-0 items-center justify-center gap-1.5 font-medium text-text-main md:justify-start">
                    <span>
                        &copy; {year}{' '}
                        <span className="font-bold text-text-main">LosPerrisAPI</span>
                    </span>
                </p>

                <p className="min-w-0 flex-1 text-center leading-snug text-text-muted">
                    Creado para la comunidad. No afiliado con Twitch o Amazon.
                </p>

                <nav
                    className="flex shrink-0 items-center justify-center gap-x-3 md:justify-end"
                    aria-label="Enlaces legales"
                >
                    {LEGAL_LINKS.map((link, i) => (
                        <Fragment key={link.href}>
                            {i > 0 ? (
                                <span className="select-none text-text-muted opacity-50" aria-hidden="true">
                                    ·
                                </span>
                            ) : null}
                            <a
                                href={link.href}
                                className="font-medium text-text-muted transition-colors hover:text-text-main"
                                {...('external' in link && link.external
                                    ? { target: '_blank', rel: 'noopener noreferrer' }
                                    : {})}
                            >
                                {link.label}
                            </a>
                        </Fragment>
                    ))}
                </nav>
            </div>
        </footer>
    );
}
