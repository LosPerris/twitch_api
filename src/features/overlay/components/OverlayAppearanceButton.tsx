import { Settings2 } from 'lucide-react';
import { hoverSubtleBorderedRow } from '@/core/utils/tw';

type OverlayAppearanceButtonProps = {
    label: string;
    onClick: () => void;
    compact?: boolean;
    /** Sin borde propio: va dentro de un grupo con OverlayUrlButton. */
    grouped?: boolean;
};

export function OverlayAppearanceButton({
    label,
    onClick,
    compact = false,
    grouped = false
}: OverlayAppearanceButtonProps) {
    return (
        <button
            type="button"
            onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onClick();
            }}
            title={label}
            aria-label={label}
            className={
                grouped
                    ? `inline-flex h-8 items-center gap-1.5 rounded-none border-0 bg-transparent px-2 text-[0.75rem] font-semibold text-text-muted ${hoverSubtleBorderedRow}`
                    : compact
                      ? `inline-flex h-8 items-center gap-1.5 rounded-lg border border-border-subtle bg-transparent px-2 text-[0.75rem] font-semibold text-text-muted ${hoverSubtleBorderedRow}`
                      : `inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-transparent px-2.5 py-1.5 text-[0.75rem] font-semibold text-text-muted ${hoverSubtleBorderedRow}`
            }
        >
            <Settings2 className="size-3.5 shrink-0" aria-hidden />
            <span className={compact || grouped ? 'hidden sm:inline' : undefined}>{label}</span>
        </button>
    );
}
