import { Loader2 } from 'lucide-react';
import type { ShoutoutOverlayState } from '@/features/overlay/lib/types';
import { toolConfigInput } from '@/core/utils/tw';
import { btnAction, type OverlayT } from '@/features/commands/components/shoutoutOverlayConfigUi';

export function ShoutoutOverlayTestSection({
    overlayT,
    overlay,
    testUser,
    setTestUser,
    testing,
    busy,
    runOverlayTest
}: {
    overlayT: OverlayT;
    overlay: ShoutoutOverlayState;
    testUser: string;
    setTestUser: (v: string) => void;
    testing: boolean;
    busy: boolean;
    runOverlayTest: () => Promise<void>;
}) {
    return (
        <div className="space-y-3">
            <p className="text-[0.75rem] leading-snug text-text-muted">{overlayT.testHint}</p>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <input
                    type="text"
                    value={testUser}
                    onChange={(e) => setTestUser(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key !== 'Enter') return;
                        e.preventDefault();
                        void runOverlayTest();
                    }}
                    placeholder={overlayT.testUserPlaceholder}
                    disabled={testing || !overlay.enabled}
                    className={`${toolConfigInput} sm:min-w-0 sm:flex-1`}
                    maxLength={25}
                    autoComplete="off"
                    spellCheck={false}
                />
                <button
                    type="button"
                    disabled={testing || busy || !overlay.enabled}
                    onClick={() => void runOverlayTest()}
                    className={btnAction}
                >
                    {testing ? (
                        <>
                            <Loader2 className="size-3.5 animate-spin" />
                            {overlayT.testing}
                        </>
                    ) : (
                        overlayT.testBtn
                    )}
                </button>
            </div>
            <p className="text-[0.6875rem] leading-snug text-text-muted">
                {overlayT.testChannelHint}
            </p>
        </div>
    );
}
