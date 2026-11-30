import { useEffect, useMemo, useState } from 'react';
import type { DashboardTab } from '@/core/config/config';
import type { NavItem } from '@/features/dashboard/lib/tabs/dashboardTabs';
import {
    COLLAPSIBLE_NAV_CATEGORIES,
    canFavoriteTab,
    isCollapsibleNavCategory,
    readSidebarFavoritesPref,
    readSidebarSectionsPref,
    writeSidebarFavoritesPref,
    writeSidebarSectionsPref,
    type CollapsibleNavCategory
} from '@/features/dashboard/lib/ui/sidebarPrefs';
import { useTranslation } from '@/core/i18n/I18nContext';
import { groupMainNav, MAIN_NAV } from './sidebarNavUtils';

export function useSidebarNavState(active: DashboardTab, railCollapsed: boolean) {
    const { t } = useTranslation();
    const [navQuery, setNavQuery] = useState('');
    const [favorites, setFavorites] = useState<DashboardTab[]>(() => readSidebarFavoritesPref());
    const [openSections, setOpenSections] = useState(readSidebarSectionsPref);

    const queryNorm = navQuery.trim().toLowerCase();
    const filteredNav = useMemo(() => {
        if (!queryNorm) return MAIN_NAV;
        return MAIN_NAV.filter((item) => {
            const label = t.sidebar.items[item.id as keyof typeof t.sidebar.items] ?? item.label;
            return label.toLowerCase().includes(queryNorm) || item.id.toLowerCase().includes(queryNorm);
        });
    }, [queryNorm, t]);
    const navGroups = useMemo(() => groupMainNav(filteredNav), [filteredNav]);
    const favoriteItems = useMemo(
        () =>
            favorites
                .filter(canFavoriteTab)
                .map((id) => MAIN_NAV.find((item) => item.id === id))
                .filter((item): item is NavItem => Boolean(item)),
        [favorites]
    );

    const activeCategory = MAIN_NAV.find((item) => item.id === active)?.category;
    const sectionsKey = COLLAPSIBLE_NAV_CATEGORIES.map(
        (key) => `${key}:${openSections[key] ? 1 : 0}`
    ).join('|');

    useEffect(() => {
        if (!isCollapsibleNavCategory(activeCategory)) return;
        setOpenSections((prev) => {
            if (prev[activeCategory]) return prev;
            const next = { ...prev, [activeCategory]: true };
            writeSidebarSectionsPref(next);
            return next;
        });
    }, [activeCategory]);

    const toggleFavorite = (id: DashboardTab) => {
        if (!canFavoriteTab(id)) return;
        setFavorites((prev) => {
            const next = prev.includes(id)
                ? prev.filter((x) => x !== id)
                : [...prev, id].filter(canFavoriteTab).slice(0, 8);
            writeSidebarFavoritesPref(next);
            return next;
        });
    };

    const toggleSection = (category: CollapsibleNavCategory) => {
        if (activeCategory === category) return;
        setOpenSections((prev) => {
            const next = { ...prev, [category]: !prev[category] };
            writeSidebarSectionsPref(next);
            return next;
        });
    };

    const isSectionOpen = (category: string): boolean => {
        if (railCollapsed) return true;
        if (!isCollapsibleNavCategory(category)) return true;
        if (activeCategory === category) return true;
        return openSections[category];
    };

    return {
        navQuery,
        setNavQuery,
        queryNorm,
        filteredNav,
        navGroups,
        favoriteItems,
        favorites,
        toggleFavorite,
        activeCategory,
        sectionsKey,
        toggleSection,
        isSectionOpen
    };
}