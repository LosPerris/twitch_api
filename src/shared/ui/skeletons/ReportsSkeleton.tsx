import { useTranslation } from '@/core/i18n/I18nContext';
import { panelCard } from '@/core/utils/tw';
import { Skeleton } from './SkeletonPrimitives';

/** Misma caja que el informe cargado: cabecera, frase, tres filas y descarga. */
export function ReportsArticleSkeleton() {
    return (
        <div aria-hidden>
            <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-6 py-4">
                <Skeleton className="h-[1.59375rem] w-56 max-w-[70%]" />
                <Skeleton className="h-8 w-[8.5rem] shrink-0 rounded-lg" />
            </div>
            <div className="px-6 py-5">
                <Skeleton className="h-[1.5234375rem] w-full max-w-md" />
                <div className="mt-5">
                    {Array.from({ length: 3 }).map((_, i) => (
                        <div
                            key={i}
                            className="flex items-center justify-between gap-4 border-b border-border-subtle py-3 last:border-0"
                        >
                            <Skeleton className="h-[1.40625rem] w-24" />
                            <Skeleton className="h-[1.40625rem] w-40 max-w-[55%]" />
                        </div>
                    ))}
                </div>
                <div className="mt-6 border-t border-border-subtle pt-5">
                    <Skeleton className="h-9 w-[9.5rem] rounded-lg" />
                </div>
            </div>
        </div>
    );
}

/** Skeleton: la misma tarjeta, con el archivo de meses a la izquierda. */
export function ReportsSkeleton() {
    const { t } = useTranslation();
    return (
        <div
            className={`${panelCard} grid animate-fade-soft overflow-hidden lg:grid-cols-[14.5rem_minmax(0,1fr)]`}
            aria-busy="true"
            aria-label={t.globals.loading.reports}
        >
            <aside className="border-b border-border-subtle px-2 py-2 lg:border-r lg:border-b-0">
                <div className="px-2.5 pt-2 pb-1.5">
                    <Skeleton className="h-[1.3125rem] w-16" />
                </div>
                <div className="flex flex-col">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <div
                            key={i}
                            className="mb-0.5 flex items-center justify-between gap-2 px-2.5 py-2"
                        >
                            <Skeleton className="h-[1.3125rem] w-14" />
                            <Skeleton className="h-[1.3125rem] w-6" />
                        </div>
                    ))}
                </div>
            </aside>
            <article className="min-w-0">
                <ReportsArticleSkeleton />
            </article>
        </div>
    );
}
