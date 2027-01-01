import {
    Star,
    Link as LinkIcon,
    Play,
    Download,
    ExternalLink
} from 'lucide-react';
import { useTranslation, getBcp47 } from '@/core/i18n/I18nContext';
import { formatDate } from '@/core/utils/utils';
import { ITEMS_PER_PAGE, type Clip } from '@/features/clips/hooks/useClips';
import {
    buildClipVodUrl,
    formatClipDuration
} from '@/features/clips/lib/clipMedia';
import { CLIP_CARD, CLIP_OVERLAY_BTN, CLIP_ROW_BTN } from '@/features/clips/components/clipsUi';
import { ClipThumbnail } from '@/features/clips/components/ClipThumbnail';

interface ClipCardProps {
    clip: Clip;
    index: number;
    isFav: boolean;
    layout?: 'grid' | 'list';
    onPlay: (clip: Clip) => void;
    onDownload: (clip: Clip) => void;
    onToggleFavorite: (id: string) => void;
    onCopyUrl: (url: string) => void;
}

export function ClipCard({
    clip,
    index,
    isFav,
    layout = 'grid',
    onPlay,
    onDownload,
    onToggleFavorite,
    onCopyUrl
}: ClipCardProps) {
    const { t, locale } = useTranslation();
    const clipsT = t.clips;
    const bcp47 = getBcp47(locale);
    const viewsStr =
        clip.view_count != null
            ? clip.view_count.toLocaleString(bcp47)
            : '0';
    const dateStr = formatDate(clip.created_at ?? '', locale);
    const durationStr = formatClipDuration(clip.duration);
    const vodUrl = buildClipVodUrl(clip.video_id, clip.vod_offset);
    const isAboveFold = index < 6;

    const actions = (btnClass: string, includeVod: boolean) => (
        <>
            <button
                type="button"
                onClick={(e) => {
                    e.stopPropagation();
                    onDownload(clip);
                }}
                title={clipsT.download}
                className={btnClass}
            >
                <Download className="h-3.5 w-3.5" />
            </button>
            <button
                type="button"
                onClick={(e) => {
                    e.stopPropagation();
                    onToggleFavorite(clip.id);
                }}
                title={clipsT.favorite}
                aria-pressed={isFav}
                className={`${btnClass} ${isFav ? 'text-primary' : ''}`}
            >
                <Star className={`h-3.5 w-3.5 ${isFav ? 'fill-current' : ''}`} />
            </button>
            <button
                type="button"
                onClick={(e) => {
                    e.stopPropagation();
                    void onCopyUrl(clip.url);
                }}
                title={clipsT.copyLink}
                className={btnClass}
            >
                <LinkIcon className="h-3.5 w-3.5" />
            </button>
            {includeVod && vodUrl ? (
                <a
                    href={vodUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={clipsT.openVod}
                    aria-label={clipsT.openVod}
                    className={btnClass}
                    onClick={(e) => e.stopPropagation()}
                >
                    <ExternalLink className="h-3.5 w-3.5" />
                </a>
            ) : null}
        </>
    );

    if (layout === 'list') {
        return (
            <article
                className={`${CLIP_CARD} flex items-stretch animate-reveal-card opacity-0`}
                style={{ animationDelay: `${(index % ITEMS_PER_PAGE) * 40}ms` }}
            >
                <button
                    type="button"
                    onClick={() => onPlay(clip)}
                    className="group/thumb relative block w-36 shrink-0 cursor-pointer border-none bg-transparent p-0 text-left sm:w-44"
                    aria-label={clipsT.playClip(clip.title ?? clip.id)}
                >
                    {clip.thumbnail_url ? (
                        <>
                            <ClipThumbnail
                                src={clip.thumbnail_url}
                                alt=""
                                isAboveFold={isAboveFold}
                                isPriority={index === 0}
                            />
                            <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition duration-200 group-hover/card:opacity-100">
                                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-black/45 text-white/85 backdrop-blur-[2px]">
                                    <Play className="ml-0.5 h-3 w-3" fill="currentColor" />
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="flex aspect-video w-full items-center justify-center bg-black/30 text-[0.75rem] font-medium text-text-muted">
                            {clipsT.viewClip}
                        </div>
                    )}
                    {durationStr ? (
                        <span className="pointer-events-none absolute bottom-1.5 left-1.5 z-[1] rounded bg-black/65 px-1.5 py-0.5 font-mono text-[0.65rem] text-white">
                            {durationStr}
                        </span>
                    ) : null}
                </button>
                <div className="flex min-w-0 flex-1 items-center gap-3 px-3 py-2">
                    <div className="min-w-0 flex-1">
                        <a
                            href={clip.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block truncate text-[0.8125rem] font-semibold text-text-main no-underline transition-colors hover:text-brand-text hover:underline"
                            title={clip.title ?? clipsT.untitled}
                        >
                            {clip.title ?? clipsT.untitled}
                        </a>
                        <p className="mt-0.5 truncate text-[0.6875rem] text-text-muted">
                            {[
                                clip.creator_name
                                    ? clipsT.byCreator.replace('{name}', clip.creator_name)
                                    : null,
                                `${viewsStr} ${clipsT.views}`,
                                dateStr
                            ]
                                .filter(Boolean)
                                .join(' · ')}
                        </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-0.5">{actions(CLIP_ROW_BTN, true)}</div>
                </div>
            </article>
        );
    }

    return (
        <article
            className={`${CLIP_CARD} animate-reveal-card opacity-0`}
            style={{ animationDelay: `${(index % ITEMS_PER_PAGE) * 60}ms` }}
        >
            <div className="relative">
                <button
                    type="button"
                    onClick={() => onPlay(clip)}
                    className="group/thumb relative block w-full cursor-pointer border-none bg-transparent p-0 text-left"
                    aria-label={clipsT.playClip(clip.title ?? clip.id)}
                >
                    {clip.thumbnail_url ? (
                        <>
                            <ClipThumbnail
                                src={clip.thumbnail_url}
                                alt=""
                                isAboveFold={isAboveFold}
                                isPriority={index === 0}
                            />
                            <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition duration-200 group-hover/card:opacity-100">
                                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-black/45 text-white/85 backdrop-blur-[2px]">
                                    <Play
                                        className="ml-0.5 h-3.5 w-3.5"
                                        fill="currentColor"
                                    />
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="flex aspect-video w-full items-center justify-center bg-black/30 text-[0.75rem] font-medium text-text-muted">
                            {clipsT.viewClip}
                        </div>
                    )}
                </button>

                {durationStr ? (
                    <span className="pointer-events-none absolute bottom-2 left-2 z-[1] rounded bg-black/65 px-1.5 py-0.5 font-mono text-[0.65rem] text-white">
                        {durationStr}
                    </span>
                ) : null}

                <div className="absolute top-2 right-2 z-[2] flex flex-wrap justify-end gap-1 opacity-0 transition duration-200 group-hover/card:opacity-100">
                    {actions(CLIP_OVERLAY_BTN, false)}
                </div>

                {isFav ? (
                    <Star
                        className="pointer-events-none absolute top-2 right-2 z-[1] h-3.5 w-3.5 fill-primary/80 text-primary/80 opacity-70 group-hover/card:opacity-0"
                        aria-hidden
                    />
                ) : null}
            </div>

            <div className="p-3">
                <a
                    href={clip.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mb-1 block truncate text-[0.8125rem] font-semibold text-text-main no-underline transition-colors hover:text-brand-text hover:underline"
                    title={clip.title ?? clipsT.untitled}
                >
                    {clip.title ?? clipsT.untitled}
                </a>
                {clip.creator_name ? (
                    <p className="mb-1.5 truncate text-[0.6875rem] text-text-muted">
                        {clipsT.byCreator.replace('{name}', clip.creator_name)}
                    </p>
                ) : null}
                <div className="flex items-center justify-between gap-2 text-[0.6875rem] text-text-muted">
                    <span className="truncate">{viewsStr} {clipsT.views}</span>
                    <span className="flex shrink-0 items-center gap-1.5">
                        <span>{dateStr}</span>
                        {vodUrl ? (
                            <a
                                href={vodUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                title={clipsT.openVod}
                                aria-label={clipsT.openVod}
                                className="inline-flex text-text-muted transition hover:text-brand-text"
                                onClick={(e) => e.stopPropagation()}
                            >
                                <ExternalLink className="h-3 w-3" />
                            </a>
                        ) : null}
                    </span>
                </div>
            </div>
        </article>
    );
}