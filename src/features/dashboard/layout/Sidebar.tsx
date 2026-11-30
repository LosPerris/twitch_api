import { useEffect, useRef } from 'react';
import type { DashboardTab } from '@/core/config/config';
import { staticPath } from '@/core/config/paths';
import {
    sidebarBackdrop,
    sidebarBrandHeader,
    sidebarNavScroll,
    sidebarShell,
    SIDEBAR_MOTION,
    hoverSubtleIconBtn,
    APP_BOTTOM_BAR_H
} from '@/core/utils/tw';
import { AppLogo } from '@/shared/ui/AppLogo';
import { PanelLeftClose, PanelLeftOpen, Search } from 'lucide-react';
import { useTranslation } from '@/core/i18n/I18nContext';
import { useRequiredSession } from '@/core/session/useSession';
import {
    Dropdown,
    DropdownTrigger,
    DropdownChevron
} from '@/shared/ui/dropdown/Dropdown';
import { SidebarAccountMenu } from './SidebarAccountMenu';
import { useIsDesktopLg } from './sidebar/useIsDesktopLg';
import { useSidebarNavState } from './sidebar/useSidebarNavState';
import { MAIN_NAV } from './sidebar/sidebarNavUtils';
import { SidebarNavGroup } from './sidebar/SidebarNavGroup';
import { SidebarFavorites } from './sidebar/SidebarFavorites';
import { useSidebarActivePill } from './sidebar/useSidebarActivePill';

interface SidebarProps {
    active: DashboardTab;
    onChange: (tab: DashboardTab) => void;
    mobileOpen: boolean;
    onClose: () => void;
    onSettings: () => void;
    onLogout: () => void;
    /** Solo desktop: rail icon-only. */
    collapsed?: boolean;
    onCollapsedChange?: (collapsed: boolean) => void;
}

export function Sidebar({
    active,
    onChange,
    mobileOpen,
    onClose,
    onSettings,
    onLogout,
    collapsed = false,
    onCollapsedChange
}: SidebarProps) {
    const { t } = useTranslation();
    const session = useRequiredSession();
    const asideRef = useRef<HTMLElement>(null);
    const navListRef = useRef<HTMLDivElement>(null);
    const navBtnRefs = useRef(new Map<DashboardTab, HTMLButtonElement | null>());
    const isDesktop = useIsDesktopLg();
    const railCollapsed = collapsed && isDesktop;

    const {
        navQuery,
        setNavQuery,
        queryNorm,
        filteredNav,
        navGroups,
        favoriteItems,
        favorites,
        toggleFavorite,
        sectionsKey,
        toggleSection,
        isSectionOpen
    } = useSidebarNavState(active, railCollapsed);

    const registerNavRef = (id: DashboardTab, el: HTMLButtonElement | null) => {
        navBtnRefs.current.set(id, el);
    };

    const handleNavigate = (tab: DashboardTab) => {
        onChange(tab);
        onClose();
    };

    const displayName = session.displayName ?? session.login ?? 'Streamer';
    const loginLabel =
        session.login && session.login.toLowerCase() !== (session.displayName ?? '').toLowerCase()
            ? `@${session.login}`
            : '';
    const twitchProfileUrl = session.login ? `https://www.twitch.tv/${session.login}` : '#';
    const avatarSrc =
        session.profile_image_url?.replace('300x300', '70x70') ?? staticPath('/img/logo.svg');

    const layoutKey = `${railCollapsed}-${mobileOpen}-${isDesktop}-${sectionsKey}`;
    const activeInMainNav = MAIN_NAV.some((item) => item.id === active);
    const { navPill, smoothPill } = useSidebarActivePill({
        active,
        activeInMainNav,
        layoutKey,
        navListRef,
        asideRef,
        navBtnRefs
    });

    const favoritesSlot =
        !railCollapsed && !queryNorm && favoriteItems.length > 0 ? (
            <SidebarFavorites
                favoriteItems={favoriteItems}
                active={active}
                hasNavPill={Boolean(navPill)}
                t={t}
                onNavigate={handleNavigate}
            />
        ) : null;

    const toggleCollapsed = () => {
        onCollapsedChange?.(!collapsed);
    };

    useEffect(() => {
        const el = asideRef.current;
        if (!el) return;
        const applyInert = () => {
            const desktop = window.matchMedia('(min-width: 1024px)').matches;
            if (desktop || mobileOpen) {
                el.removeAttribute('inert');
                el.removeAttribute('aria-hidden');
            } else {
                el.setAttribute('inert', '');
                el.setAttribute('aria-hidden', 'true');
            }
        };
        applyInert();
        const mq = window.matchMedia('(min-width: 1024px)');
        mq.addEventListener('change', applyInert);
        return () => mq.removeEventListener('change', applyInert);
    }, [mobileOpen]);

    useEffect(() => {
        if (!mobileOpen) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [mobileOpen, onClose]);

    return (
        <>
            <aside
                ref={asideRef}
                id="dashboard-sidebar"
                className={sidebarShell(mobileOpen, railCollapsed)}
                data-collapsed={railCollapsed ? 'true' : 'false'}
            >
                <div className={sidebarBrandHeader(railCollapsed)}>
                    <div
                        className={`flex min-w-0 items-center overflow-hidden transition-[gap] ${SIDEBAR_MOTION} ${
                            railCollapsed ? 'justify-center gap-0' : 'gap-2.5'
                        }`}
                    >
                        <AppLogo className="pointer-events-none h-8 w-8 shrink-0 text-primary" />
                        <span
                            className={`whitespace-nowrap text-[0.875rem] font-bold leading-none tracking-tight text-text-main transition-[max-width,opacity,margin] ${SIDEBAR_MOTION} ${
                                railCollapsed
                                    ? 'pointer-events-none m-0 max-w-0 opacity-0'
                                    : 'max-w-[10.5rem] opacity-100'
                            }`}
                            aria-hidden={railCollapsed}
                        >
                            LosPerrisAPI
                        </span>
                    </div>
                    {onCollapsedChange ? (
                        <button
                            type="button"
                            className={`hidden size-8 shrink-0 items-center justify-center rounded-lg text-text-muted lg:inline-flex ${hoverSubtleIconBtn}`}
                            aria-label={
                                railCollapsed ? t.sidebar.expandMenu : t.sidebar.collapseMenu
                            }
                            aria-expanded={!railCollapsed}
                            aria-controls="dashboard-sidebar"
                            onClick={toggleCollapsed}
                        >
                            {railCollapsed ? (
                                <PanelLeftOpen className="size-4" aria-hidden />
                            ) : (
                                <PanelLeftClose className="size-4" aria-hidden />
                            )}
                        </button>
                    ) : null}
                </div>

                <nav data-tour="sidebar-nav" className={sidebarNavScroll} aria-label={t.sidebar.navigation}>
                    {!railCollapsed ? (
                        <div className="relative mb-2 px-2">
                            <Search className="pointer-events-none absolute top-1/2 left-4 size-3.5 -translate-y-1/2 text-text-muted" />
                            <input
                                type="search"
                                value={navQuery}
                                onChange={(e) => setNavQuery(e.target.value)}
                                placeholder={t.sidebar.searchPlaceholder}
                                aria-label={t.sidebar.searchPlaceholder}
                                className="w-full rounded-lg border border-border-subtle bg-bg-main py-1.5 pr-2 pl-8 text-[0.75rem] text-text-main outline-none placeholder:text-text-muted focus:border-border-strong"
                            />
                        </div>
                    ) : null}
                    <div ref={navListRef} className="relative">
                        {navPill ? (
                            <span
                                aria-hidden
                                className={`pointer-events-none absolute z-0 rounded-lg bg-primary/15 dark:bg-primary/20 dark:shadow-md dark:shadow-black/40 motion-reduce:transition-none ${
                                    smoothPill
                                        ? 'transition-[top,left,width,height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]'
                                        : ''
                                }`}
                                style={{
                                    top: navPill.top,
                                    left: navPill.left,
                                    width: navPill.width,
                                    height: navPill.height
                                }}
                            />
                        ) : null}
                        {queryNorm && filteredNav.length === 0 ? (
                            <p className="px-3 py-2 text-[0.75rem] text-text-muted">
                                {t.sidebar.noSearchResults}
                            </p>
                        ) : null}
                        {navGroups.map((group, groupIndex) => (
                            <SidebarNavGroup
                                key={group.category || `group-${groupIndex}`}
                                group={group}
                                groupIndex={groupIndex}
                                prevCategory={groupIndex > 0 ? navGroups[groupIndex - 1]?.category ?? '' : ''}
                                active={active}
                                railCollapsed={railCollapsed}
                                queryNorm={queryNorm}
                                hasNavPill={Boolean(navPill)}
                                favorites={favorites}
                                t={t}
                                favoritesSlot={favoritesSlot}
                                onNavigate={handleNavigate}
                                onToggleFavorite={toggleFavorite}
                                registerRef={registerNavRef}
                                isSectionOpen={isSectionOpen}
                                onToggleSection={toggleSection}
                            />
                        ))}
                    </div>
                </nav>

                <div
                    className={`relative ${APP_BOTTOM_BAR_H} shrink-0 overflow-visible border-t border-border-subtle transition-[padding] ${SIDEBAR_MOTION} ${
                        railCollapsed ? 'px-1.5' : 'px-0'
                    }`}
                >
                    <Dropdown
                        className={`relative h-full overflow-visible transition-[width] ${SIDEBAR_MOTION} ${
                            railCollapsed ? 'w-auto' : 'w-full'
                        }`}
                    >
                        <DropdownTrigger
                            aria-label={t.header.accountMenu}
                            title={railCollapsed ? displayName : undefined}
                            className={`group flex h-full w-full items-center text-left transition-colors ${SIDEBAR_MOTION} hover:bg-white/[0.02] aria-expanded:bg-white/[0.03] ${
                                railCollapsed
                                    ? 'justify-center gap-0 px-0'
                                    : 'gap-2.5 px-3.5'
                            }`}
                        >
                            <img
                                src={avatarSrc}
                                alt=""
                                className="size-9 shrink-0 rounded-full object-cover"
                            />
                            <span
                                className={`min-w-0 flex-1 overflow-hidden transition-[max-width,opacity] ${SIDEBAR_MOTION} ${
                                    railCollapsed
                                        ? 'max-w-0 opacity-0'
                                        : 'max-w-[9rem] opacity-100'
                                }`}
                                aria-hidden={railCollapsed}
                            >
                                <span className="block truncate whitespace-nowrap text-[0.8125rem] font-semibold tracking-tight text-text-main">
                                    {displayName}
                                </span>
                                {loginLabel ? (
                                    <span className="block truncate whitespace-nowrap text-[0.65rem] text-text-muted">
                                        {loginLabel}
                                    </span>
                                ) : null}
                            </span>
                            <DropdownChevron
                                className={`size-3.5 shrink-0 text-text-muted transition-[opacity,transform,margin] ${SIDEBAR_MOTION} group-hover:text-text-main ${
                                    railCollapsed ? 'm-0 max-w-0 opacity-0' : 'opacity-100'
                                }`}
                            />
                        </DropdownTrigger>

                        <SidebarAccountMenu
                            railCollapsed={railCollapsed}
                            twitchProfileUrl={twitchProfileUrl}
                            t={t}
                            onSettings={onSettings}
                            onClose={onClose}
                            onLogout={onLogout}
                        />
                    </Dropdown>
                </div>
            </aside>

            {mobileOpen && (
                <button
                    type="button"
                    aria-label={t.header.closeMenu}
                    className={sidebarBackdrop}
                    onClick={onClose}
                />
            )}
        </>
    );
}