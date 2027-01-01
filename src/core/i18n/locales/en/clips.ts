/** Fragmento i18n: clips (en). */
export const clips = {
clips: {
        title: 'Clips',
        info: 'Explore and manage your Twitch clips.',
        openList: 'View clips',
        backToCommand: 'Back to command',
        btnFavsOnly: 'Show favorites only',
        btnReload: 'Reload clips',
        btnExportCsv: 'Export gallery to CSV',
        viewGrid: 'Grid',
        viewList: 'List',
        tooltip: 'Search channel clips, download them, and export the list to CSV. A VOD is the full stream; a clip is the short cut.',
        searchPlaceholder: 'Search by title or creator...',
        sortLabel: 'Sort by',
        noClips: 'No clips found.',
        permissionsNeeded:
            'Missing Twitch permission to manage clips. Reauthorize to list and download MP4s.',
        emptyCtaPermissions: 'Update permissions',
        emptyCtaCommand: 'Open generator',
        viewClip: 'View Clip',
        playClip: (title: string): string => `Play clip: ${title}`,
        favorite: 'Add to favorites',
        copyLink: 'Copy link',
        download: 'Download MP4',
        openVod: 'Open on VOD',
        byCreator: 'by {name}',
        untitled: 'Untitled',
        views: 'views',
        loadMore: 'Load more',
        sort: {
            dateDesc: 'Newest',
            dateAsc: 'Oldest',
            viewsDesc: 'Most viewed',
            viewsAsc: 'Least viewed',
            favorites: 'Favorites only',
        },
        toasts: {
            updated: 'Clips updated',
            errorLoad: 'Error loading clips',
            copied: 'Link copied',
            copyError: 'Error copying',
            downloaded: 'Clip downloaded',
            downloadOpened: 'Video opened — save it from the browser',
            downloadUnavailable: 'Could not get the MP4 for this clip',
            downloadNeedsRelogin:
                'To download clips, sign out and sign back in with Twitch (new permission).',
            csvExported: 'Clips CSV downloaded',
            csvEmpty: 'No clips to export',
        },
        overlay: {
            close: 'Close',
            openTwitch: 'Open on Twitch',
            errorInfo: 'Error loading',
            player: 'Clip Player',
            defaultTitle: 'Clip',
        }
    }
};
