import { Fragment, type ReactNode } from 'react';
import type { DashboardTab } from '@/core/config/config';
import {
    isCollapsibleNavCategory,
    type CollapsibleNavCategory
} from '@/features/dashboard/lib/ui/sidebarPrefs';
import { hoverSubtleIconBtn, SIDEBAR_MOTION } from '@/core/utils/tw';
import type { Translations } from '@/core/i18n/locales/es';
import { ChevronDown } from 'lucide-react';
import type { NavGroup } from './sidebarNavUtils';
import { SidebarNavItem } from './SidebarNavItem';

type SidebarNavGroupProps = {
    group: NavGroup;
    groupIndex: number;
    prevCategory: string;
    active: DashboardTab;
    railCollapsed: boolean;
    queryNorm: string;
    hasNavPill: boolean;
    favorites: DashboardTab[];
    t: Translations;
    favoritesSlot: ReactNode;
    onNavigate: (tab: DashboardTab) => void;
    onToggleFavorite: (id: DashboardTab) => void;
    registerRef: (id: DashboardTab, el: HTMLButtonElement | null) => void;
    isSectionOpen: (category: string) => boolean;
    onToggleSection: (category: CollapsibleNavCategory) => void;
};

export function SidebarNavGroup({
    group,
    groupIndex,
    prevCategory,
    active,
    railCollapsed,
    queryNorm,
    hasNavPill,
    favorites,
    t,
    favoritesSlot,
    onNavigate,
    onToggleFavorite,
    registerRef,
    isSectionOpen,
    onToggleSection
}: SidebarNavGroupProps) {
    const catKey = group.category as keyof typeof t.sidebar.categories;
    const categoryLabel = group.category ? t.sidebar.categories[catKey] : '';
    const collapsible = isCollapsibleNavCategory(group.category);
    const isFlatTop = group.category === 'general';
    const sectionOpen = Boolean(queryNorm) || isSectionOpen(group.category);
    const panelId = group.category ? `sidebar-section-${group.category}` : undefined;
    const showExpandedDivider =
        !railCollapsed && collapsible && prevCategory === 'general';

    return (
        <Fragment>
            <div>
                {groupIndex > 0 && railCollapsed ? (
                    <div
                        className={`mx-auto my-2.5 h-px w-5 bg-border-subtle transition-[margin,opacity] ${SIDEBAR_MOTION}`}
                        aria-hidden
                    />
                ) : null}
                {showExpandedDivider ? (
                    <div className="mx-3 mb-2 mt-3 h-px bg-border-subtle" aria-hidden />
                ) : null}
                {collapsible && !railCollapsed ? (
                    <button
                        type="button"
                        className={`mb-1 flex w-full items-center justify-between gap-2 rounded-lg px-3 py-1.5 text-left text-[0.7rem] font-semibold uppercase tracking-[0.1em] text-text-muted transition-colors ${hoverSubtleIconBtn} ${
                            showExpandedDivider || groupIndex === 0 ? 'mt-1' : 'mt-5'
                        }`}
                        aria-expanded={sectionOpen}
                        aria-controls={panelId}
                        aria-label={
                            sectionOpen
                                ? t.sidebar.collapseSection(categoryLabel)
                                : t.sidebar.expandSection(categoryLabel)
                        }
                        onClick={() => onToggleSection(group.category as CollapsibleNavCategory)}
                    >
                        <span>{categoryLabel}</span>
                        <ChevronDown
                            className={`size-3.5 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                                sectionOpen ? 'rotate-0' : '-rotate-90'
                            }`}
                            aria-hidden
                        />
                    </button>
                ) : null}

                <div
                    id={panelId}
                    role={collapsible ? 'region' : undefined}
                    aria-label={collapsible ? categoryLabel : undefined}
                    aria-hidden={
                        collapsible && !railCollapsed && !sectionOpen ? true : undefined
                    }
                    className={
                        collapsible && !railCollapsed
                            ? `grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                                  sectionOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                              }`
                            : undefined
                    }
                >
                    <div
                        className={
                            collapsible && !railCollapsed
                                ? 'min-h-0 overflow-hidden border-l border-border-subtle ml-3.5 pl-1'
                                : isFlatTop && !railCollapsed
                                  ? 'mt-1'
                                  : undefined
                        }
                    >
                        {group.items.map((item) => {
                            const isActive = active === item.id;
                            const itemKey = item.id as keyof typeof t.sidebar.items;
                            const itemLabel = t.sidebar.items[itemKey];
                            const inertSection =
                                collapsible && !railCollapsed && !sectionOpen;

                            return (
                                <SidebarNavItem
                                    key={item.id}
                                    item={item}
                                    itemLabel={itemLabel}
                                    isActive={isActive}
                                    railCollapsed={railCollapsed}
                                    hasNavPill={hasNavPill}
                                    inertSection={inertSection}
                                    isFav={favorites.includes(item.id)}
                                    t={t}
                                    onNavigate={() => onNavigate(item.id)}
                                    onToggleFavorite={onToggleFavorite}
                                    registerRef={registerRef}
                                />
                            );
                        })}
                    </div>
                </div>
            </div>
            {group.category === 'general' ? favoritesSlot : null}
        </Fragment>
    );
}