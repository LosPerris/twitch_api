import { useTranslation } from '@/core/i18n/I18nContext';
import { fadeIn, toolPanelShell } from '@/core/utils/tw';
import { Skeleton } from './SkeletonPrimitives';
import { ToolPanelHeaderSkeleton } from './SectionSkeletons';

export type ToolPanelSkeletonVariant = 'alert' | 'questions' | 'panel';

const SHELL: Record<ToolPanelSkeletonVariant, string> = {
    alert: `${toolPanelShell(false)} ${fadeIn} min-h-0 max-h-[calc(100dvh-10.5rem)] flex-col overflow-hidden`,
    questions: `${toolPanelShell(false)} ${fadeIn} min-h-[500px]`,
    panel: `${toolPanelShell(false)} ${fadeIn}`
};

/** Alertas, bits y timers comparten el max-h del panel. Preguntas usa min-h 500. Ruleta es el alto del contenido. */
export function BitsRouletteSkeleton({ variant = 'alert' }: { variant?: ToolPanelSkeletonVariant }) {
    const { t } = useTranslation();
    return (
        <div
            className={SHELL[variant]}
            aria-busy="true"
            aria-label={t.globals.loading.bitsRoulette}
        >
            <ToolPanelHeaderSkeleton withConfigBar />
            <div className="flex flex-col gap-4 p-5">
                <div className="space-y-2">
                    <Skeleton className="h-3 w-28" />
                    <Skeleton className="h-8 w-full rounded-lg" />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                    <Skeleton className="h-40 rounded-xl" />
                    <Skeleton className="h-40 rounded-xl" />
                </div>
                <div className="space-y-2">
                    {Array.from({ length: 4 }, (_, i) => (
                        <Skeleton key={i} className="h-12 w-full rounded-lg" />
                    ))}
                </div>
                <div className="flex gap-2">
                    <Skeleton className="h-9 w-32 rounded-lg" />
                    <Skeleton className="h-9 w-36 rounded-lg" />
                </div>
            </div>
        </div>
    );
}
