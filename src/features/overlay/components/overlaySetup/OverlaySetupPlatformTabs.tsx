import type { OverlayPlatform } from '@/features/overlay/lib/overlaySetupGuide';
import { themeActiveChip, themeIdleChip } from '@/core/utils/tw';
import { PLATFORMS } from '@/features/overlay/components/overlaySetup/overlaySetupPrefs';

interface OverlaySetupPlatformTabsProps {
    platform: OverlayPlatform;
    onPlatformChange: (id: OverlayPlatform) => void;
    ariaLabel: string;
}

export function OverlaySetupPlatformTabs({
    platform,
    onPlatformChange,
    ariaLabel
}: OverlaySetupPlatformTabsProps) {
    return (
        <div
            className="flex w-full items-center gap-1 rounded-xl border border-border-subtle bg-bg-secondary p-1"
            role="tablist"
            aria-label={ariaLabel}
        >
            {PLATFORMS.map(({ id, label }) => {
                const selected = platform === id;
                return (
                    <button
                        key={id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => onPlatformChange(id)}
                        className={`flex-1 rounded-lg py-2.5 text-[0.75rem] font-medium ${
                            selected ? themeActiveChip : themeIdleChip
                        }`}
                    >
                        {label}
                    </button>
                );
            })}
        </div>
    );
}