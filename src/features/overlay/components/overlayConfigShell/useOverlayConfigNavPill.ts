import { useLayoutEffect, useRef, useState, type RefObject } from 'react';

export type OverlayConfigNavPillRect = {
    top: number;
    left: number;
    width: number;
    height: number;
};

export function useOverlayConfigNavPill<T extends string>({
    active,
    navListRef,
    navBtnRefs
}: {
    active: T;
    navListRef: RefObject<HTMLElement | null>;
    navBtnRefs: RefObject<Map<T, HTMLButtonElement | null>>;
}) {
    const [navPill, setNavPill] = useState<OverlayConfigNavPillRect | null>(null);
    const [smoothPill, setSmoothPill] = useState(false);
    const primed = useRef(false);

    useLayoutEffect(() => {
        const measure = () => {
            const list = navListRef.current;
            const btn = navBtnRefs.current.get(active);
            if (!list || !btn) {
                setNavPill(null);
                return;
            }
            const listRect = list.getBoundingClientRect();
            const btnRect = btn.getBoundingClientRect();
            if (btnRect.width < 2 || btnRect.height < 2) return;
            setNavPill({
                top: btnRect.top - listRect.top + list.scrollTop,
                left: btnRect.left - listRect.left,
                width: btnRect.width,
                height: btnRect.height
            });
        };

        if (!primed.current) {
            primed.current = true;
            setSmoothPill(false);
            measure();
        } else {
            setSmoothPill(true);
            measure();
        }

        const list = navListRef.current;
        const ro = new ResizeObserver(measure);
        if (list) ro.observe(list);
        navBtnRefs.current.forEach((el) => {
            if (el) ro.observe(el);
        });
        window.addEventListener('resize', measure);
        list?.addEventListener('scroll', measure, { passive: true });

        return () => {
            ro.disconnect();
            window.removeEventListener('resize', measure);
            list?.removeEventListener('scroll', measure);
        };
    }, [active, navListRef, navBtnRefs]);

    return { navPill, smoothPill };
}
