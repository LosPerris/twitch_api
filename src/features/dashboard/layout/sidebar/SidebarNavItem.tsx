import type { DashboardTab } from '@/core/config/config';
import type { NavItem } from '@/features/dashboard/lib/tabs/dashboardTabs';
import { canFavoriteTab } from '@/features/dashboard/lib/ui/sidebarPrefs';
import { sidebarLabelClip, sidebarNavItem, SIDEBAR_MOTION } from '@/core/utils/tw';
import type { Translations } from '@/core/i18n/locales/es';
import { IconMd } from '@/shared/ui/Icon';
import { Star } from 'lucide-react';

type SidebarNavItemProps = {
    item: NavItem;
    itemLabel: string;
    isActive: boolean;
    railCollapsed: boolean;
    hasNavPill: boolean;
    inertSection: boolean;
    isFav: boolean;
    t: Translations;
    onNavigate: () => void;
    onToggleFavorite: (id: DashboardTab) => void;
    registerRef: (id: DashboardTab, el: HTMLButtonElement | null) => void;
};

export function SidebarNavItem({
    item,
    itemLabel,
    isActive,
    railCollapsed,
    hasNavPill,
    inertSection,
    isFav,
    t,
    onNavigate,
    onToggleFavorite,
    registerRef
}: SidebarNavItemProps) {
    return (
        <div className="group/nav relative">
            <button
                type="button"
                ref={(el) => {
                    registerRef(item.id, el);
                }}
                tabIndex={inertSection ? -1 : undefined}
                onClick={onNavigate}
                className={`${sidebarNavItem(isActive, railCollapsed, hasNavPill)} relative z-[1] w-full`}
                aria-label={itemLabel}
                title={railCollapsed ? itemLabel : undefined}
                aria-current={isActive ? 'page' : undefined}
            >
                <div
                    className={`relative z-10 flex min-w-0 items-center transition-[gap] ${SIDEBAR_MOTION} ${
                        railCollapsed ? 'gap-0' : 'gap-3'
                    }`}
                >
                    <IconMd
                        icon={item.icon}
                        className={`shrink-0 ${isActive ? 'text-primary' : ''}`}
                    />
                    <span className={sidebarLabelClip(railCollapsed)}>{itemLabel}</span>
                </div>
            </button>
            {!railCollapsed && !inertSection && canFavoriteTab(item.id) ? (
                <button
                    type="button"
                    className={`absolute top-1/2 right-1.5 z-[2] -translate-y-1/2 rounded p-1 text-text-muted opacity-0 transition group-hover/nav:opacity-100 ${
                        isFav ? 'opacity-100 text-primary' : ''
                    }`}
                    title={isFav ? t.sidebar.unpinFavorite : t.sidebar.pinFavorite}
                    aria-label={isFav ? t.sidebar.unpinFavorite : t.sidebar.pinFavorite}
                    onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(item.id);
                    }}
                >
                    <Star className={`size-3.5 ${isFav ? 'fill-current' : ''}`} aria-hidden />
                </button>
            ) : null}
        </div>
    );
}