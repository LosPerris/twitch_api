import { useState } from 'react';
import { ClipsGridSkeleton } from '@/shared/ui/Skeleton';
import { InfoTooltip } from '@/shared/ui/InfoTooltip';
import {
    panelCard,
    fadeIn,
    hoverSubtleBorderedRow,
    btnSecondary
} from '@/core/utils/tw';
import { subtleIcon } from '@/shared/ui/subtleAccents';
import { ClipPlayerOverlay } from '@/features/clips/components/ClipPlayerOverlay';
import { ClipCard } from '@/features/clips/components/ClipCard';
import {
    CLIPS_GRID,
    CLIP_TOOLBAR_BTN,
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
    Star,
    RotateCw,
    Images,
    Search,
    FileSpreadsheet
} from 'lucide-react';
import { useTranslation } from '@/core/i18n/I18nContext';
import { useClips, type Clip } from '@/features/clips/hooks/useClips';

export function ClipsView({ active = true }: { active?: boolean }) {
    const { t } = useTranslation();
    const clipsT = t.clips;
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
    } = useClips({ active });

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

    return (
        <>
            <ClipCommandView />

            <UpdateTwitchPermissionsCallout
                hints={['clips']}
                message={clipsT.permissionsNeeded}
                className="mb-3"
            />

            <div className={`${panelCard} ${fadeIn} mb-3 flex flex-col [animation-delay:60ms]`}>
                <header className="flex items-center justify-between gap-3 border-b border-border-subtle px-5 py-3.5">
                    <div className="flex min-w-0 items-center gap-3">
                        <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${subtleIcon('primary')}`}>
                            <Images className="h-4 w-4" aria-hidden />
                        </div>
                        <div className="min-w-0">
                            <h2 className="text-[0.9375rem] font-semibold tracking-tight text-text-main">
                                {clipsT.title}
                            </h2>
                            <p className="mt-0.5 text-[0.75rem] leading-snug text-text-muted">
                                {clipsT.info}
                            </p>
                        </div>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
                        <button
                            type="button"
                            onClick={exportCsv}
                            title={clipsT.btnExportCsv}
                            aria-label={clipsT.btnExportCsv}
                            className={CLIP_TOOLBAR_BTN()}
                        >
                            <FileSpreadsheet className="h-3.5 w-3.5" />
                        </button>
                        <button
                            type="button"
                            onClick={() => setShowFavsOnly((v) => !v)}
                            title={clipsT.btnFavsOnly}
                            aria-pressed={showFavsOnly}
                            className={CLIP_TOOLBAR_BTN(showFavsOnly)}
                        >
                            <Star className={`h-3.5 w-3.5 ${showFavsOnly ? 'fill-current' : ''}`} />
                        </button>
                        <button
                            type="button"
                            onClick={reload}
                            title={clipsT.btnReload}
                            className={CLIP_TOOLBAR_BTN()}
                        >
                            <RotateCw className="h-3.5 w-3.5" />
                        </button>
                        <InfoTooltip text={clipsT.tooltip} />
                    </div>
                </header>

                <div className="p-5 text-text-main">
                    <div className="mb-5 flex flex-wrap gap-[15px] max-[600px]:flex-col">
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
                                value={sort}
                                onChange={(e) => onSortChange(e.target.value)}
                                aria-label={clipsT.sortLabel}
                                className="max-[600px]:w-full max-[600px]:max-w-none"
                                options={[...CLIPS_SORT_OPTIONS]}
                            />
                        </div>
                    </div>

                    {loading ? (
                        <ClipsGridSkeleton count={6} className={CLIPS_GRID} />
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
                                        onClick={() => {
                                            document
                                                .querySelector('[data-tour="clip-command"]')
                                                ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                                        }}
                                    >
                                        {clipsT.emptyCtaCommand}
                                    </button>
                                </>
                            }
                        />
                    ) : (
                        <>
                            <div className={CLIPS_GRID}>
                                {visible.map((clip, index) => (
                                    <ClipCard
                                        key={clip.id}
                                        clip={clip}
                                        index={index}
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