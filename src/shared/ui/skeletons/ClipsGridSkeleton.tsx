import { useTranslation } from '@/core/i18n/I18nContext';
import { Skeleton } from './SkeletonPrimitives';

const CLIPS_GRID = 'grid grid-cols-4 gap-5';

export function ClipsGridSkeleton({
    count,
    className = '',
    layout = 'grid'
}: {
    count?: number;
    className?: string;
    layout?: 'grid' | 'list';
}) {
    const { t } = useTranslation();
    const isList = layout === 'list';
    const items = count ?? (isList ? 12 : 16);
    return (
        <div
            data-clips-grid=""
            className={
                isList
                    ? `flex flex-col gap-2 ${className}`.trim()
                    : `${CLIPS_GRID} ${className}`.trim()
            }
            aria-busy="true"
            aria-label={t.globals.loading.clips}
        >
            {Array.from({ length: items }).map((_, i) =>
                isList ? (
                    <div
                        key={i}
                        className="flex overflow-hidden rounded-xl border border-border-subtle bg-bg-secondary"
                    >
                        <Skeleton className="aspect-video w-36 shrink-0 rounded-none sm:w-44" />
                        <div className="flex min-w-0 flex-1 flex-col justify-center gap-2 px-3">
                            <Skeleton className="h-4 w-3/5" />
                            <Skeleton className="h-3 w-2/5" />
                        </div>
                    </div>
                ) : (
                    <div key={i} className="overflow-hidden rounded-xl border border-border-subtle bg-bg-secondary">
                        <Skeleton className="aspect-video w-full rounded-none" />
                        <div className="space-y-2 p-3">
                            <Skeleton className="h-4 w-4/5" />
                            <div className="flex justify-between gap-2">
                                <Skeleton className="h-3 w-[30%]" />
                                <Skeleton className="h-3 w-[30%]" />
                            </div>
                        </div>
                    </div>
                )
            )}
        </div>
    );
}
