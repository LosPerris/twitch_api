import { useLayoutEffect, useState, type RefObject } from 'react';

function getDashboardScroll(): HTMLElement | null {
    return document.querySelector<HTMLElement>('[data-dashboard-scroll]');
}

/** Lock page scroll and size the config card to ~85% of the dashboard viewport. */
export function useOverlayConfigPanelHeight(rootRef: RefObject<HTMLElement | null>) {
    const [panelHeight, setPanelHeight] = useState<number | null>(null);

    useLayoutEffect(() => {
        const scroll = getDashboardScroll();
        const root = rootRef.current;
        if (!scroll || !root) return;

        const prevScrollOverflow = scroll.style.overflowY;
        const prevScrollOverscroll = scroll.style.overscrollBehavior;
        const prevBodyOverflow = document.body.style.overflow;

        scroll.scrollTop = 0;
        scroll.style.overflowY = 'hidden';
        scroll.style.overscrollBehavior = 'none';
        document.body.style.overflow = 'hidden';

        const measure = () => {
            const padBottom = parseFloat(getComputedStyle(scroll).paddingBottom) || 0;
            const floor = scroll.getBoundingClientRect().bottom - padBottom;
            const top = root.getBoundingClientRect().top;
            const available = Math.floor(floor - top - 8);
            const next = Math.max(320, Math.round(available * 0.85));
            setPanelHeight((prev) => (prev === next ? prev : next));
        };

        measure();
        const ro = new ResizeObserver(measure);
        ro.observe(scroll);
        window.addEventListener('resize', measure);

        return () => {
            scroll.style.overflowY = prevScrollOverflow;
            scroll.style.overscrollBehavior = prevScrollOverscroll;
            document.body.style.overflow = prevBodyOverflow;
            ro.disconnect();
            window.removeEventListener('resize', measure);
        };
    }, [rootRef]);

    return panelHeight;
}
