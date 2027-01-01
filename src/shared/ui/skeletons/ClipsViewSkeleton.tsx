import { useRef } from 'react';
import { useTranslation } from '@/core/i18n/I18nContext';
import { panelCard } from '@/core/utils/tw';
import { useTwoClipRows } from '@/features/clips/lib/useTwoClipRows';
import { Skeleton } from './SkeletonPrimitives';
import { ClipsGridSkeleton } from './ClipsGridSkeleton';

function isClipsListPath(): boolean {
    if (typeof window === 'undefined') return false;
    return /\/clips\/list\/?$/.test(window.location.pathname);
}

/** Lista al mismo alto medido que la galería cargada. */
function ClipsListSkeleton() {
    const { t } = useTranslation();
    const galleryRef = useRef<HTMLDivElement>(null);
    const rowCap = useTwoClipRows(galleryRef, true);
    return (
        <div
            className={panelCard}
            aria-busy="true"
            aria-label={t.globals.loading.clips}
        >
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border-subtle px-5 py-3">
                <div className="flex items-center gap-2">
                    <Skeleton className="size-8 rounded-lg" />
                    <Skeleton className="h-3.5 w-16" />
                </div>
                <div className="flex items-center gap-1.5">
                    <Skeleton className="size-8 rounded-lg" />
                    <Skeleton className="h-4 w-px" />
                    <Skeleton className="size-4 rounded-full" />
                </div>
            </div>
            <div className="px-5 pt-5 pb-5">
                <div className="mb-4 flex gap-[15px]">
                    <Skeleton className="h-[34px] min-w-0 flex-1 rounded-lg" />
                    <Skeleton className="h-[34px] w-40 shrink-0 rounded-lg" />
                    <Skeleton className="h-[34px] w-[4.5rem] shrink-0 rounded-lg" />
                </div>
                <div
                    ref={galleryRef}
                    className="overflow-hidden"
                    style={rowCap ? { maxHeight: rowCap } : undefined}
                >
                    <ClipsGridSkeleton count={8} />
                </div>
            </div>
        </div>
    );
}

/** Generador de clip, a alto de contenido. */
function ClipCommandSkeleton() {
    const { t } = useTranslation();
    return (
        <div className={`${panelCard} mb-4 p-4`} aria-busy="true" aria-label={t.globals.loading.clips}>
            <div className="mb-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <Skeleton className="size-8 rounded-lg" />
                    <div className="space-y-1.5">
                        <Skeleton className="h-3.5 w-24" />
                        <Skeleton className="h-3 w-48 opacity-70" />
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Skeleton className="h-8 w-24 rounded-lg" />
                    <Skeleton className="size-4 rounded-full" />
                </div>
            </div>
            <div className="space-y-8">
                <div className="grid grid-cols-[28px_minmax(0,1fr)] gap-x-4">
                    <Skeleton className="size-7 rounded-full" />
                    <div>
                        <Skeleton className="h-4 w-32" />
                        <div className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-4">
                            <Skeleton className="h-9 rounded-lg" />
                            <Skeleton className="h-9 rounded-lg" />
                            <Skeleton className="h-9 rounded-lg" />
                            <Skeleton className="h-9 rounded-lg" />
                        </div>
                    </div>
                </div>
                <div className="grid grid-cols-[28px_minmax(0,1fr)] gap-x-4">
                    <Skeleton className="size-7 rounded-full" />
                    <div>
                        <Skeleton className="h-4 w-40" />
                        <Skeleton className="mt-3 h-9 max-w-md rounded-lg" />
                    </div>
                </div>
                <div className="grid grid-cols-[28px_minmax(0,1fr)] gap-x-4">
                    <Skeleton className="size-7 rounded-full" />
                    <div>
                        <Skeleton className="h-4 w-28" />
                        <Skeleton className="mt-3 h-16 w-full rounded-xl" />
                    </div>
                </div>
            </div>
        </div>
    );
}

/** Fallback de la pestaña Clips: generador, o la lista si la URL ya es `/list`. */
export function ClipsViewSkeleton() {
    return isClipsListPath() ? <ClipsListSkeleton /> : <ClipCommandSkeleton />;
}
