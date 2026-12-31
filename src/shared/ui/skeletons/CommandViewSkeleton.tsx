import { useTranslation } from '@/core/i18n/I18nContext';
import { panelCard } from '@/core/utils/tw';
import { Skeleton } from './SkeletonPrimitives';

/** Dos tarjetas: configurar y copiar, luego probar. */
export function CommandViewSkeleton() {
    const { t } = useTranslation();
    return (
        <div className="animate-fade-soft w-full" aria-busy="true" aria-label={t.globals.loading.commands}>
            <div className={`${panelCard} mb-5 p-5`}>
                <Skeleton className="h-5 w-40" />
                <Skeleton className="mt-2 h-3.5 w-64" />
                <div className="mt-6 space-y-8">
                    {[0, 1].map((i) => (
                        <div key={i} className="grid grid-cols-[28px_minmax(0,1fr)] gap-x-4">
                            <Skeleton className="size-7 rounded-full" />
                            <div>
                                <Skeleton className="h-4 w-32" />
                                <Skeleton className="mt-3 h-9 w-full max-w-md rounded-lg" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            <div className={`${panelCard} mb-5 p-5`}>
                <div className="grid grid-cols-[28px_minmax(0,1fr)] gap-x-4">
                    <Skeleton className="size-7 rounded-full" />
                    <div>
                        <Skeleton className="h-4 w-36" />
                        <Skeleton className="mt-3 h-16 w-full rounded-xl" />
                    </div>
                </div>
            </div>
        </div>
    );
}
