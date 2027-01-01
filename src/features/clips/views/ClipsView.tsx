import { useEffect, useRef, useState } from 'react';
import { useTwoClipRows } from '@/features/clips/lib/useTwoClipRows';
import { useDashboardScreen } from '@/features/dashboard/lib/tabs/useDashboardScreen';
import { appPath } from '@/core/config/paths';
import { ClipsGridSkeleton } from '@/shared/ui/Skeleton';
import { ToolMoreMenu } from '@/features/tools/components/ToolMoreMenu';
import { InfoTooltip } from '@/shared/ui/InfoTooltip';
import {
    panelCard,
    fadeIn,
    hoverSubtleBorderedRow,
    btnSecondary,
    toolHeaderIconBtn,
    toolHeaderDivider
} from '@/core/utils/tw';
import { ClipPlayerOverlay } from '@/features/clips/components/ClipPlayerOverlay';
import { ClipCard } from '@/features/clips/components/ClipCard';
import {
    CLIPS_GRID,
    CLIPS_LIST,
    CLIPS_SEARCH
} from '@/features/clips/components/clipsUi';
import { SelectField } from '@/shared/ui/SelectField';
import { ClipCommandView } from '@/features/clips/views/ClipCommandView';
import {
    UpdateTwitchPermissionsCallout,
    UpdateTwitchPermissionsSheet,
    missingPermissionHints,
    useTwitchScopes
} from '@/features/dashboard/components/UpdateTwitchPermissions';
import { SimpleEmptyState } from '@/shared/ui/SimpleEmptyState';
import {
    RotateCw,
    Images,
    Search,
    FileSpreadsheet,
    ArrowLeft,
    LayoutGrid,
    List
} from 'lucide-react';
import { useTranslation } from '@/core/i18n/I18nContext';
import { useClips, type Clip } from '@/features/clips/hooks/useClips';

export function ClipsView({ active = true }: { active?: boolean }) {
    const { t } = useTranslation();
    const clipsT = t.clips;
    const list = useDashboardScreen('list');
    const {
        CLIPS_SORT_OPTIONS,
        favorites,
        loading,
        loadingMore,
        search,
        sort,
        showFavsOnly,
        setShowFavsOnly,
        filtered,
        visible,
        hasMore,
        loadMore,
        reload,
        onSearchChange,
        onSortChange,
        toggleFavorite,
        copyUrl,
        downloadClip,
        exportCsv
    } = useClips({ active: active && list.open });

    const galleryRef = useRef<HTMLDivElement>(null);
    const rowCap = useTwoClipRows(galleryRef, list.open && (loading || filtered.length > 0));

    useEffect(() => {
        const el = document.querySelector<HTMLElement>('[data-dashboard-scroll]');
        if (el) el.scrollTop = 0;
    }, [list.open]);

    const [layout, setLayout] = useState<'grid' | 'list'>(() => {
        if (typeof window === 'undefined') return 'grid';
        return localStorage.getItem('twitch_clips_layout') === 'list' ? 'list' : 'grid';
    });
    const chooseLayout = (next: 'grid' | 'list') => {
        setLayout(next);
        try {
            localStorage.setItem('twitch_clips_layout', next);
        } catch {
            /* preferencia local */
        }
    };

    const [playingClip, setPlayingClip] = useState<Clip | null>(null);
    const [embedSession, setEmbedSession] = useState(0);
    const [permOpen, setPermOpen] = useState(false);
    const { scopes } = useTwitchScopes();
    const missingClipsPerm = missingPermissionHints(scopes, ['clips']).length > 0;

    const openClipPlayer = (clip: Clip) => {
        setPlayingClip(clip);
        setEmbedSession((n) => n + 1);
    };

    const closeClipPlayer = () => {
        setPlayingClip(null);
    };

    if (!list.open) {
        return <ClipCommandView onOpenList={list.show} />;
    }

    return (
        <>
            <div className={fadeIn}>
            <UpdateTwitchPermissionsCallout
                hints={['clips']}
                message={clipsT.permissionsNeeded}
                className="mb-3"
            />

            <div className={panelCard}>
                <header className="flex shrink-0 items-center justify-between gap-3 border-b border-border-subtle px-5 py-3">
                    <div className="flex min-w-0 items-center gap-2">
                        <button
                            type="button"
                            onClick={list.hide}
                            className={toolHeaderIconBtn}
                            aria-label={clipsT.backToCommand}
                            title={clipsT.backToCommand}
                        >
                            <ArrowLeft className="size-4" />
                        </button>
                        <h2 className="truncate text-[0.9375rem] font-semibold tracking-tight text-text-main">
                            {clipsT.title}
                        </h2>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                        <ToolMoreMenu
                            items={[
                                {
                                    id: 'csv',
                                    label: clipsT.btnExportCsv,
                                    icon: FileSpreadsheet,
                                    onClick: exportCsv
                                },
                                {
                                    id: 'reload',
                                    label: clipsT.btnReload,
                                    icon: RotateCw,
                                    onClick: reload
                                }
                            ]}
                        />
                        <span className={toolHeaderDivider} aria-hidden />
                        <InfoTooltip text={clipsT.tooltip} docsHref={appPath('/docs/extras/get-clips/')} />
                    </div>
                </header>

                <div className="px-5 pt-5 pb-5 text-text-main">
                    <div className="mb-4 flex shrink-0 flex-wrap gap-[15px] max-[600px]:flex-col">
                        <div className="relative min-w-[200px] flex-1">
                            <Search
                                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[0.8125rem] text-text-muted w-3.5 h-3.5"
                                aria-hidden="true"
                            />
                            <input
                                type="search"
                                value={search}
                                onChange={(e) => onSearchChange(e.target.value)}
                                placeholder={clipsT.searchPlaceholder}
                                aria-label={clipsT.searchPlaceholder}
                                className={CLIPS_SEARCH}
                            />
                        </div>
                        <div className="shrink-0 max-[600px]:w-full">
                            <SelectField
                                value={showFavsOnly ? 'favorites' : sort}
                                onChange={(e) => {
                                    if (e.target.value === 'favorites') setShowFavsOnly(true);
                                    else {
                                        setShowFavsOnly(false);
                                        onSortChange(e.target.value);
                                    }
                                }}
                                aria-label={clipsT.sortLabel}
                                className="max-[600px]:w-full max-[600px]:max-w-none"
                                options={[
                                    ...CLIPS_SORT_OPTIONS,
                                    {
                                        value: 'favorites',
                                        label: clipsT.sort.favorites,
                                        dividerBefore: true
                                    }
                                ]}
                            />
                        </div>
                        <div className="flex h-[34px] shrink-0 overflow-hidden rounded-lg border border-border-strong max-[600px]:w-full">
                            <button
                                type="button"
                                onClick={() => chooseLayout('grid')}
                                title={clipsT.viewGrid}
                                aria-label={clipsT.viewGrid}
                                aria-pressed={layout === 'grid'}
                                className={`flex flex-1 items-center justify-center px-2.5 transition ${
                                    layout === 'grid'
                                        ? 'bg-primary/15 text-primary'
                                        : 'text-text-muted hover:bg-text-main/5 hover:text-text-main'
                                }`}
                            >
                                <LayoutGrid className="h-3.5 w-3.5" />
                            </button>
                            <button
                                type="button"
                                onClick={() => chooseLayout('list')}
                                title={clipsT.viewList}
                                aria-label={clipsT.viewList}
                                aria-pressed={layout === 'list'}
                                className={`flex flex-1 items-center justify-center border-l border-border-strong px-2.5 transition ${
                                    layout === 'list'
                                        ? 'bg-primary/15 text-primary'
                                        : 'text-text-muted hover:bg-text-main/5 hover:text-text-main'
                                }`}
                            >
                                <List className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    </div>

                    <div
                        ref={galleryRef}
                        className="overflow-y-auto overscroll-contain [scrollbar-width:thin]"
                        style={rowCap ? { maxHeight: rowCap } : undefined}
                    >
                    {loading ? (
                        <ClipsGridSkeleton layout={layout} count={layout === 'list' ? 2 : 8} />
                    ) : filtered.length === 0 ? (
                        <SimpleEmptyState
                            icon={Images}
                            label={clipsT.noClips}
                            className="py-10"
                            action={
                                <>
                                    {missingClipsPerm ? (
                                        <button
                                            type="button"
                                            className={btnSecondary}
                                            onClick={() => setPermOpen(true)}
                                        >
                                            {clipsT.emptyCtaPermissions}
                                        </button>
                                    ) : null}
                                    <button
                                        type="button"
                                        className={btnSecondary}
                                        onClick={list.hide}
                                    >
                                        {clipsT.emptyCtaCommand}
                                    </button>
                                </>
                            }
                        />
                    ) : (
                        <>
                            <div
                                data-clips-grid=""
                                className={layout === 'list' ? CLIPS_LIST : CLIPS_GRID}
                            >
                                {visible.map((clip, index) => (
                                    <ClipCard
                                        key={clip.id}
                                        clip={clip}
                                        index={index}
                                        layout={layout}
                                        isFav={favorites.includes(clip.id)}
                                        onPlay={openClipPlayer}
                                        onDownload={(c) => void downloadClip(c)}
                                        onToggleFavorite={toggleFavorite}
                                        onCopyUrl={copyUrl}
                                    />
                                ))}
                            </div>
                            {hasMore && (
                                <button
                                    type="button"
                                    onClick={loadMore}
                                    disabled={loadingMore}
                                    className={`mt-6 w-full rounded-lg border border-border-subtle bg-bg-secondary py-2.5 text-[0.8125rem] font-semibold text-text-muted ${hoverSubtleBorderedRow}`}
                                >
                                    {clipsT.loadMore}
                                </button>
                            )}
                        </>
                    )}
                    </div>
                </div>
            </div>
            </div>

            {playingClip ? (
                <ClipPlayerOverlay
                    clip={playingClip}
                    embedSession={embedSession}
                    onClose={closeClipPlayer}
                    onDownload={() => void downloadClip(playingClip)}
                />
            ) : null}

            <UpdateTwitchPermissionsSheet
                open={permOpen}
                onClose={() => setPermOpen(false)}
                hints={['clips']}
            />
        </>
    );
}