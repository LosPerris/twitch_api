import { NAV_ITEMS, type NavItem } from '@/features/dashboard/lib/tabs/dashboardTabs';

export const MAIN_NAV = NAV_ITEMS.filter((item) => item.category !== 'support');

export type NavGroup = { category: string; items: NavItem[] };

export function groupMainNav(items: NavItem[]): NavGroup[] {
    const groups: NavGroup[] = [];
    for (const item of items) {
        const category = item.category ?? '';
        const last = groups[groups.length - 1];
        if (last && last.category === category) {
            last.items.push(item);
        } else {
            groups.push({ category, items: [item] });
        }
    }
    return groups;
}