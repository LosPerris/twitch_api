import { ArrowLeft } from 'lucide-react';
import { OverlayConnectionBadge } from '@/features/overlay/components/OverlayConnectionBadge';
import { OverlayUrlButton } from '@/features/overlay/components/OverlayUrlButton';
import { ShoutoutOverlayPreview } from '@/features/commands/components/ShoutoutOverlayPreview';
import {
    ShoutoutOverlayClipSection,
    ShoutoutOverlayStyleSection,
    ShoutoutOverlayTestSection,
    sectionDesc,
    sectionTitle
} from '@/features/commands/components/ShoutoutOverlayConfigSections';
import { useShoutoutOverlayConfig } from '@/features/commands/hooks/useShoutoutOverlayConfig';
import { fadeIn, panelCard, toolHeaderIconBtn } from '@/core/utils/tw';

interface ShoutoutOverlayConfigPanelProps {
    onBack: () => void;
}

export function ShoutoutOverlayConfigPanel({ onBack }: ShoutoutOverlayConfigPanelProps) {
    const {
        session,
        overlayT,
        overlay,
        saving,
        testing,
        testUser,
        setTestUser,
        patch,
        runOverlayTest,
        overlayRef,
        messageInputRef,
        busy,
        controlsOff
    } = useShoutoutOverlayConfig();

    return (
        <div className={`${fadeIn} flex min-h-0 flex-col [overflow-anchor:none]`}>
            <div
                className={`${panelCard} flex max-h-[calc(100dvh-8.5rem)] flex-col overflow-hidden`}
            >
                <header className="shrink-0 border-b border-border-subtle">
                    <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
                        <div className="flex min-w-0 items-center gap-3">
                            <button
                                type="button"
                                onClick={onBack}
                                className={toolHeaderIconBtn}
                                aria-label={overlayT.back}
                                title={overlayT.back}
                            >
                                <ArrowLeft className="size-4" />
                            </button>
                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h2 className="text-[0.9375rem] font-semibold tracking-tight text-text-main">
                                        {overlayT.configTitle}
                                    </h2>
                                    {saving ? (
                                        <span className="text-[0.6875rem] font-medium text-text-muted">
                                            {overlayT.saving}
                                        </span>
                                    ) : null}
                                </div>
                                <p className="mt-0.5 text-[0.75rem] leading-snug text-text-muted">
                                    {overlayT.configDesc}
                                </p>
                            </div>
                        </div>
                        <div className="flex shrink-0 flex-wrap items-center gap-2">
                            <label
                                className={`inline-flex h-8 cursor-pointer items-center gap-2 rounded-lg border px-3 text-[0.75rem] font-medium transition ${
                                    overlay.enabled
                                        ? 'border-success/30 bg-success/10 text-success'
                                        : 'border-border-subtle text-text-muted hover:bg-white/[0.02] hover:text-text-main'
                                } ${busy ? 'cursor-not-allowed opacity-50' : ''}`}
                            >
                                <input
                                    type="checkbox"
                                    checked={overlay.enabled}
                                    disabled={busy}
                                    onChange={(e) => patch({ enabled: e.target.checked }, true)}
                                    className="size-3.5 shrink-0 accent-primary"
                                />
                                {overlayT.enabled}
                            </label>
                            <OverlayConnectionBadge tool="shoutout" active compact />
                            <OverlayUrlButton tool="shoutout" compact />
                        </div>
                    </div>
                </header>

                <div className="grid min-h-0 flex-1 gap-0 overflow-hidden lg:grid-cols-[minmax(0,1fr)_minmax(300px,0.95fr)]">
                    <div className="min-h-0 space-y-6 overflow-y-auto overscroll-contain px-5 py-5 [scrollbar-width:thin]">
                        <ShoutoutOverlayClipSection
                            overlay={overlay}
                            overlayT={overlayT}
                            controlsOff={controlsOff}
                            patch={patch}
                        />
                        <ShoutoutOverlayStyleSection
                            overlay={overlay}
                            overlayT={overlayT}
                            controlsOff={controlsOff}
                            patch={patch}
                            overlayRef={overlayRef}
                            messageInputRef={messageInputRef}
                        />
                        <ShoutoutOverlayTestSection
                            overlayT={overlayT}
                            overlay={overlay}
                            testUser={testUser}
                            setTestUser={setTestUser}
                            testing={testing}
                            busy={busy}
                            runOverlayTest={runOverlayTest}
                        />
                    </div>

                    <aside className="flex min-h-0 flex-col overflow-y-auto overscroll-contain border-t border-border-subtle bg-bg-secondary/35 p-5 [scrollbar-width:thin] lg:border-l lg:border-t-0">
                        <div className="mb-3 shrink-0">
                            <h3 className={sectionTitle}>{overlayT.previewTitle}</h3>
                            <p className={sectionDesc}>{overlayT.previewHint}</p>
                        </div>
                        <ShoutoutOverlayPreview
                            overlay={overlay}
                            userLabel={testUser.trim() || session.login || 'streamer'}
                            gameLabel="Just Chatting"
                            replayLabel={overlayT.previewReplay}
                            clipSampleLabel={overlayT.previewClipSample}
                            clipModeLabel={overlayT.previewModeClip}
                            fallbackModeLabel={overlayT.previewModeFallback}
                            fallbackAvatarLabel={overlayT.previewFallbackAvatar}
                            fallbackNoneLabel={overlayT.previewFallbackNone}
                            volumeLabel={overlayT.volume}
                            avatarUrl={session.profile_image_url}
                            interactive={!busy}
                            patch={patch}
                        />
                    </aside>
                </div>
            </div>
        </div>
    );
}