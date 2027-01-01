import { useTranslation } from '@/core/i18n/I18nContext';
import { panelCard } from '@/core/utils/tw';
import { Skeleton } from './SkeletonPrimitives';

/** Generador a alto de contenido, más la tarjeta de prueba (o el minijuego). */
export function CommandViewSkeleton({ minigame = false }: { minigame?: boolean }) {
    const { t } = useTranslation();
    return (
        <div className="animate-fade-soft w-full" aria-busy="true" aria-label={t.globals.loading.commands}>
            <div className={`${panelCard} mb-4 p-4`}>
                <div className="mb-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <Skeleton className="size-8 rounded-lg" />
                        <div className="space-y-1.5">
                            <Skeleton className="h-3.5 w-28" />
                            <Skeleton className="h-3 w-48 opacity-70" />
                        </div>
                    </div>
                    <Skeleton className="size-4 rounded-full" />
                </div>
                <div className="mt-6 flex flex-col gap-8">
                    {[0, 1, 2].map((i) => (
                        <div key={i} className="grid grid-cols-[28px_minmax(0,1fr)] gap-x-4">
                            <Skeleton className="size-7 rounded-full" />
                            <div>
                                <Skeleton className="h-4 w-32" />
                                <Skeleton className={`mt-3 w-full rounded-lg ${i === 2 ? 'h-16' : 'h-9 max-w-xl'}`} />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            <div className={`${panelCard} p-4`}>
                <div className="flex items-center gap-3">
                    <Skeleton className="size-8 rounded-lg" />
                    <div className="space-y-1.5">
                        <Skeleton className="h-3.5 w-32" />
                        <Skeleton className="h-3 w-56 opacity-70" />
                    </div>
                </div>
                <Skeleton className={`mt-4 w-full rounded-xl ${minigame ? 'h-36' : 'h-24'}`} />
            </div>
        </div>
    );
}
