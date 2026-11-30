import type { DashboardTab } from '@/core/config/config';
import type { NavItem } from '@/features/dashboard/lib/tabs/dashboardTabs';
import { sidebarLabelClip, sidebarNavItem } from '@/core/utils/tw';
import type { Translations } from '@/core/i18n/locales/es';
import { IconMd } from '@/shared/ui/Icon';

type SidebarFavoritesProps = {
    favoriteItems: NavItem[];
    active: DashboardTab;
    hasNavPill: boolean;
    t: Translations;
    onNavigate: (tab: DashboardTab) => void;
};

export function SidebarFavorites({
    favoriteItems,
    active,
    hasNavPill,
    t,
    onNavigate
}: SidebarFavoritesProps) {
    return (
        <div className="mb-1 mt-2">
            <div className="mx-3 mb-2 h-px bg-border-subtle" aria-hidden />
            <p className="mb-1 px-3 text-[0.7rem] font-semibold uppercase tracking-[0.1em] text-text-muted">
                {t.sidebar.favorites}
            </p>
            <div className="min-h-0 border-l border-border-subtle ml-3.5 pl-1">
                {favoriteItems.map((item) => {
                    const isActive = active === item.id;
                    const itemLabel = t.sidebar.items[item.id as keyof typeof t.sidebar.items];
                    return (
                        <button
                            key={`fav-${item.id}`}
                            type="button"
                            onClick={() => onNavigate(item.id)}
                            className={`${sidebarNavItem(isActive, false, hasNavPill)} relative z-[1] w-full`}
                            aria-current={isActive ? 'page' : undefined}
                        >
                            <IconMd icon={item.icon} />
                            <span className={sidebarLabelClip(false)}>{itemLabel}</span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}