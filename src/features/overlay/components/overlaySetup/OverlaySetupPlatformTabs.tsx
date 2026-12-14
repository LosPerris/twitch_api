import type { OverlayPlatform } from '@/features/overlay/lib/overlaySetupGuide';
import { SegmentToggle } from '@/shared/ui/SegmentToggle';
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
        <SegmentToggle
            value={platform}
            onChange={onPlatformChange}
            aria-label={ariaLabel}
            className="!h-10"
            buttonClassName="text-[0.8125rem]"
            options={PLATFORMS.map(({ id, label }) => ({ id, label }))}
        />
    );
}
