import { Monitor } from 'lucide-react';
import type { OverlayPlatformGuide } from '@/features/overlay/lib/overlaySetupGuide';

interface OverlaySetupGuidePanelProps {
    guide: OverlayPlatformGuide;
    sizeCaption: string;
}

export function OverlaySetupGuidePanel({ guide, sizeCaption }: OverlaySetupGuidePanelProps) {
    return (
        <div role="tabpanel" className="flex flex-col gap-5">
            <div className="rounded-xl border border-border-subtle bg-bg-secondary px-4 py-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                    <Monitor className="size-4 shrink-0" aria-hidden />
                    <span className="text-[0.75rem] font-semibold tracking-wide uppercase">
                        {sizeCaption}
                    </span>
                </div>
                <p className="font-mono text-[1.5rem] font-bold leading-none tracking-tight tabular-nums text-text-main">
                    {guide.sizeLabel}
                    <span className="ml-2 text-[0.875rem] font-semibold text-text-muted">px</span>
                </p>
            </div>

            <div>
                <h4 className="mb-3 text-[0.8125rem] font-semibold text-text-main">{guide.title}</h4>
                <ol className="divide-y divide-border-subtle border-y border-border-subtle">
                    {guide.steps.map((step, index) => (
                        <li key={step.title} className="flex gap-3 py-3">
                            <span
                                className="w-5 shrink-0 pt-0.5 text-right font-mono text-[0.8125rem] tabular-nums text-text-muted"
                                aria-hidden
                            >
                                {index + 1}
                            </span>
                            <div className="min-w-0">
                                <p className="text-[0.875rem] font-semibold leading-snug text-text-main">
                                    {step.title}
                                </p>
                                <p className="mt-1 text-[0.8125rem] leading-relaxed text-text-muted">
                                    {step.detail}
                                </p>
                            </div>
                        </li>
                    ))}
                </ol>
            </div>

            <p className="text-[0.8125rem] leading-relaxed text-text-muted">{guide.note}</p>
        </div>
    );
}
