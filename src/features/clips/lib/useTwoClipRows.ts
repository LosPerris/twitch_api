import { useEffect, useState, type RefObject } from 'react';

/** Alto de dos filas de clips. Lo que sobre hace scroll dentro de la tarjeta. */
export function useTwoClipRows(ref: RefObject<HTMLElement | null>, enabled: boolean) {
    const [maxHeight, setMaxHeight] = useState<number | undefined>(undefined);

    useEffect(() => {
        if (!enabled) {
            setMaxHeight(undefined);
            return;
        }
        const root = ref.current;
        if (!root) return;

        const measure = () => {
            const grid = root.querySelector<HTMLElement>('[data-clips-grid]');
            const card = grid?.firstElementChild;
            if (!grid || !(card instanceof HTMLElement)) {
                setMaxHeight(undefined);
                return;
            }
            const gap = Number.parseFloat(getComputedStyle(grid).rowGap) || 0;
            const next = Math.ceil(card.getBoundingClientRect().height * 2 + gap);
            setMaxHeight((prev) => (prev === next ? prev : next));
        };

        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(root);
        return () => observer.disconnect();
    }, [ref, enabled]);

    return maxHeight;
}
