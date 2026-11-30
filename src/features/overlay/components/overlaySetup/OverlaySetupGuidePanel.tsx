import type { OverlayPlatformGuide } from '@/features/overlay/lib/overlaySetupGuide';

interface OverlaySetupGuidePanelProps {
    guide: OverlayPlatformGuide;
}

export function OverlaySetupGuidePanel({ guide }: OverlaySetupGuidePanelProps) {
    return (
        <div
            role="tabpanel"
            className="rounded-xl border border-border-subtle bg-bg-secondary/70 px-5 py-5 shadow-xs backdrop-blur-xs"
        >
            <h4 className="mb-4 text-[0.7rem] font-bold tracking-widest text-text-muted uppercase">
                {guide.title}
            </h4>
            <ol className="flex flex-col gap-4">
                {guide.steps.map((step, index) => (
                    <li key={step.title} className="flex gap-4 text-[0.75rem] leading-relaxed">
                        <div
                            className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-primary/[0.07] text-[0.65rem] font-bold text-primary"
                            aria-hidden
                        >
                            {index + 1}
                        </div>
                        <div>
                            <strong className="block pb-0.5 font-semibold text-text-main">
                                {step.title}
                            </strong>
                            <span className="text-text-muted">{step.detail}</span>
                        </div>
                    </li>
                ))}
            </ol>

            <p className="mt-5 rounded-lg border border-border-subtle bg-bg-main/50 p-3 text-[0.7rem] leading-relaxed text-text-muted">
                {guide.note}
            </p>
        </div>
    );
}