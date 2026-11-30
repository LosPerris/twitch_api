import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import type { DashboardTab } from '@/core/config/config';

export type NavPillRect = {
    top: number;
    left: number;
    width: number;
    height: number;
};

export function useSidebarActivePill({
    active,
    activeInMainNav,
    layoutKey,
    navListRef,
    asideRef,
    navBtnRefs
}: {
    active: DashboardTab;
    activeInMainNav: boolean;
    layoutKey: string;
    navListRef: RefObject<HTMLDivElement | null>;
    asideRef: RefObject<HTMLElement | null>;
    navBtnRefs: RefObject<Map<DashboardTab, HTMLButtonElement | null>>;
}) {
    const [navPill, setNavPill] = useState<NavPillRect | null>(null);
    const [smoothPill, setSmoothPill] = useState(false);
    const prevLayoutKey = useRef(layoutKey);

    useLayoutEffect(() => {
        const measure = () => {
            const list = navListRef.current;
            if (!list) return;
            if (!activeInMainNav) {
                setNavPill(null);
                return;
            }
            const btn = navBtnRefs.current.get(active);
            if (!btn) {
                setNavPill(null);
                return;
            }
            const listRect = list.getBoundingClientRect();
            const btnRect = btn.getBoundingClientRect();
            if (btnRect.width < 2 || btnRect.height < 2) return;
            setNavPill({
                top: btnRect.top - listRect.top,
                left: btnRect.left - listRect.left,
                width: btnRect.width,
                height: btnRect.height
            });
        };

        const layoutChanged = prevLayoutKey.current !== layoutKey;
        prevLayoutKey.current = layoutKey;

        let raf = 0;
        let settleTimer = 0;
        let followCancelled = false;

        if (layoutChanged) {
            setSmoothPill(false);
            measure();
            const start = performance.now();
            const tick = (now: number) => {
                if (followCancelled) return;
                measure();
                if (now - start < 520) {
                    raf = requestAnimationFrame(tick);
                }
            };
            raf = requestAnimationFrame(tick);
            settleTimer = window.setTimeout(() => {
                measure();
            }, 520);
        } else {
            setSmoothPill(true);
            measure();
        }

        const ro = new ResizeObserver(measure);
        const list = navListRef.current;
        const aside = asideRef.current;
        if (list) ro.observe(list);
        if (aside) ro.observe(aside);
        navBtnRefs.current.forEach((el) => {
            if (el) ro.observe(el);
        });

        window.addEventListener('resize', measure);
        return () => {
            followCancelled = true;
            window.clearTimeout(settleTimer);
            cancelAnimationFrame(raf);
            ro.disconnect();
            window.removeEventListener('resize', measure);
        };
    }, [active, activeInMainNav, layoutKey, navListRef, asideRef, navBtnRefs]);

    return { navPill, smoothPill };
}
