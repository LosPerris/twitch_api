import {
    useLayoutEffect,
    useRef,
    useState,
    type ReactNode
} from 'react';
import { hoverSubtleChip, toolConfigSegment } from '@/core/utils/tw';

export type SegmentToggleOption<T extends string> = {
    id: T;
    label: ReactNode;
};

type SegmentToggleProps<T extends string> = {
    value: T;
    options: SegmentToggleOption<T>[];
    onChange: (id: T) => void;
    'aria-label'?: string;
    className?: string;
    buttonClassName?: string;
    disabled?: boolean;
};

type PillRect = { top: number; left: number; width: number; height: number };

export function SegmentToggle<T extends string>({
    value,
    options,
    onChange,
    'aria-label': ariaLabel,
    className = '',
    buttonClassName = '',
    disabled = false
}: SegmentToggleProps<T>) {
    const groupRef = useRef<HTMLDivElement>(null);
    const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);
    const primed = useRef(false);
    const [pill, setPill] = useState<PillRect | null>(null);
    const [smooth, setSmooth] = useState(false);
    const optionKey = options.map((o) => o.id).join('|');

    useLayoutEffect(() => {
        const group = groupRef.current;
        if (!group) return;

        const measure = () => {
            const idx = options.findIndex((opt) => opt.id === value);
            const btn = btnRefs.current[idx];
            if (!btn) return;
            setPill({
                top: btn.offsetTop,
                left: btn.offsetLeft,
                width: btn.offsetWidth,
                height: btn.offsetHeight
            });
        };

        if (!primed.current) {
            primed.current = true;
            setSmooth(false);
            measure();
            const raf = window.requestAnimationFrame(() => setSmooth(true));
            const ro = new ResizeObserver(measure);
            ro.observe(group);
            return () => {
                window.cancelAnimationFrame(raf);
                ro.disconnect();
            };
        }

        setSmooth(true);
        measure();
        const ro = new ResizeObserver(measure);
        ro.observe(group);
        return () => ro.disconnect();
        // eslint-disable-next-line react-hooks/exhaustive-deps -- labels estables; pill sigue value/ids
    }, [value, optionKey]);

    return (
        <div
            ref={groupRef}
            className={`relative ${toolConfigSegment} w-full ${className} ${
                disabled ? 'pointer-events-none opacity-50' : ''
            }`}
            role="group"
            aria-label={ariaLabel}
            aria-disabled={disabled || undefined}
        >
            {pill ? (
                <span
                    aria-hidden
                    className={`pointer-events-none absolute z-0 rounded-md bg-primary/20 motion-reduce:transition-none ${
                        smooth
                            ? 'transition-[top,left,width,height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]'
                            : ''
                    }`}
                    style={{
                        top: pill.top,
                        left: pill.left,
                        width: pill.width,
                        height: pill.height
                    }}
                />
            ) : null}
            {options.map((opt, i) => {
                const selected = value === opt.id;
                return (
                    <button
                        key={opt.id}
                        type="button"
                        ref={(el) => {
                            btnRefs.current[i] = el;
                        }}
                        onClick={() => {
                            if (!disabled) onChange(opt.id);
                        }}
                        disabled={disabled}
                        aria-pressed={selected}
                        className={`relative z-[1] inline-flex h-full min-w-0 flex-1 items-center justify-center rounded-md px-2.5 text-[0.75rem] leading-none transition-colors duration-200 disabled:cursor-not-allowed ${buttonClassName} ${
                            selected
                                ? 'font-semibold text-text-main'
                                : `font-medium text-text-muted ${hoverSubtleChip}`
                        }`}
                    >
                        {opt.label}
                    </button>
                );
            })}
        </div>
    );
}
