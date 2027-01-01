import { APP_BOTTOM_BAR_H, SIDEBAR_WIDTH_EXPANDED_PX } from '@/core/utils/tw';
import { useTranslation } from '@/core/i18n/I18nContext';
import { Skeleton, SkeletonCircle } from './SkeletonPrimitives';
import { AnalyticsSkeleton } from './AnalyticsSkeleton';
import { ClipsViewSkeleton } from './ClipsViewSkeleton';
import { CommandViewSkeleton } from './CommandViewSkeleton';
import { BitsRouletteSkeleton } from './BitsRouletteSkeleton';
import { HomeViewSkeleton } from './HomeViewSkeleton';
import { ReportsSkeleton } from './ReportsSkeleton';
import { SettingsViewSkeleton } from './SettingsViewSkeleton';
import { StalkerViewSkeleton } from './StalkerViewSkeleton';
import { TrendsSkeleton } from './TrendsSkeleton';

/** Spinner de sesión → skeleton del shell del dashboard. */
export function DashboardSessionSkeleton({ tab = 'home' }: { tab?: string }) {
    const { t } = useTranslation();
    const content = (() => {
        if (tab === 'analytics') return <AnalyticsSkeleton />;
        if (tab === 'reports') return <ReportsSkeleton />;
        if (tab === 'settings') return <SettingsViewSkeleton />;
        if (tab === 'trends') return <TrendsSkeleton />;
        if (tab === 'stalker') return <StalkerViewSkeleton />;
        if (tab === 'clips') return <ClipsViewSkeleton />;
        if (tab === 'questions') return <BitsRouletteSkeleton variant="questions" />;
        if (tab === 'roulette') return <BitsRouletteSkeleton variant="panel" />;
        if (
            tab === 'bitsRoulette' ||
            tab === 'timers' ||
            tab === 'alertFollow' ||
            tab === 'alertSub' ||
            tab === 'alertRaid'
        ) {
            return <BitsRouletteSkeleton variant="alert" />;
        }
        if (tab === 'magic8' || tab === 'duel' || tab === 'russian' || tab === 'slots') {
            return <CommandViewSkeleton minigame />;
        }
        if (tab !== 'home') return <CommandViewSkeleton />;
        return <HomeViewSkeleton />;
    })();

    return (
        <div className="flex min-h-screen bg-bg-main" aria-busy="true" aria-label={t.globals.loading.dashboard}>
            <aside
                className="hidden h-screen shrink-0 flex-col border-r border-border-subtle lg:flex"
                style={{ width: SIDEBAR_WIDTH_EXPANDED_PX }}
            >
                <div className="flex h-16 shrink-0 items-center gap-2.5 px-3">
                    <Skeleton className="size-5 shrink-0 rounded" />
                    <Skeleton className="h-3.5 w-24" />
                    <Skeleton className="ml-auto size-8 rounded-lg" />
                </div>
                <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-3 py-3">
                    <Skeleton className="mb-3 h-8 w-full rounded-lg" />
                    {[3, 4, 4, 4, 1, 4].map((count, group) => (
                        <div key={group} className={group === 0 ? '' : 'mt-5'}>
                            <Skeleton className="mb-2 ml-3 h-2.5 w-14" />
                            <div className="space-y-1">
                                {Array.from({ length: count }, (_, i) => (
                                    <Skeleton key={i} className="h-9 w-full rounded-lg" />
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
                <div className={`${APP_BOTTOM_BAR_H} flex shrink-0 items-center gap-2.5 border-t border-border-subtle px-3.5`}>
                    <SkeletonCircle className="size-8" />
                    <div className="min-w-0 flex-1 space-y-1.5">
                        <Skeleton className="h-3 w-20" />
                        <Skeleton className="h-2.5 w-14 opacity-70" />
                    </div>
                </div>
            </aside>
            <main className="flex flex-1 flex-col">
                <div className="flex h-14 items-center gap-4 border-b border-border-subtle px-6">
                    <Skeleton className="h-5 w-36" />
                    <div className="ml-auto flex items-center gap-3">
                        <Skeleton className="size-8 rounded-lg" />
                        <SkeletonCircle className="h-8 w-8" />
                    </div>
                </div>
                <div className="mx-auto w-full max-w-[1600px] flex-1 p-6">
                    {content}
                </div>
            </main>
        </div>
    );
}
