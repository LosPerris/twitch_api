import type { DashboardTab } from '@/core/config/config';
import { appPath } from '@/core/config/paths';
import { readScopedPref, writeScopedPref } from '@/core/session/localPrefs';
import {
    isSettingsTabId,
    parseSettingsTabFromLocation,
    settingsTabPath,
    SETTINGS_TAB_STORAGE_KEY,
    type SettingsTabId
} from '@/features/settings/lib/settingsPaths';

const VALID_TABS: ReadonlySet<DashboardTab> = new Set([
    'home',
    'analytics',
    'reports',
    'followage',
    'watchtime',
    'clips',
    'shoutout',
    'trends',
    'stalker',
    'magic8',
    'roulette',
    'russian',
    'duel',
    'slots',
    'questions',
    'bitsRoulette',
    'alertFollow',
    'alertSub',
    'alertRaid',
    'timers',
    'settings'
]);

/** Alertas: paths limpios como Bits (`/dashboard/follows`). */
const ALERTS_TAB_SLUG: Partial<Record<DashboardTab, string>> = {
    alertFollow: 'follows',
    alertSub: 'subs',
    alertRaid: 'raids'
};

/** Segunda pantalla de una pestaña: apariencia del overlay o lista de clips. */
export const DASHBOARD_SCREENS = ['appearance', 'list'] as const;
export type DashboardScreen = (typeof DASHBOARD_SCREENS)[number];

function isDashboardScreen(value: string | undefined): value is DashboardScreen {
    return value === 'appearance' || value === 'list';
}

const ALERTS_TOOL_SLUGS: Record<string, DashboardTab> = {
    follows: 'alertFollow',
    subs: 'alertSub',
    raids: 'alertRaid'
};

/** Rutas viejas `/dashboard/alerts/{slug}` → tab. */
const LEGACY_ALERTS_NESTED: Record<string, DashboardTab> = {
    follow: 'alertFollow',
    subscribe: 'alertSub',
    raid: 'alertRaid'
};

/** Pestañas antiguas → id actual. */
const LEGACY_TAB_MAP: Record<string, DashboardTab> = {
    giveaway: 'questions',
    feedback: 'home',
    bitsRoulette: 'bitsRoulette'
};

function resolveLegacyTab(value: string | null | undefined): DashboardTab | null {
    if (!value) return null;
    if (LEGACY_TAB_MAP[value]) return LEGACY_TAB_MAP[value];
    return isDashboardTab(value) ? value : null;
}

const LAST_TAB_BASE = 'twitch_dashboard_last_tab';
const LEGACY_LAST_TAB_KEY = 'twitch_dashboard_last_tab';

export function isDashboardTab(value: string | null | undefined): value is DashboardTab {
    return value != null && value !== '' && VALID_TABS.has(value as DashboardTab);
}

/** Base path del dashboard SPA, p. ej. `/dashboard` */
export function getDashboardBasePath(): string {
    return appPath('/dashboard').replace(/\/$/, '');
}

function dashboardSegments(pathname: string): string[] | null {
    const base = getDashboardBasePath();
    if (isBareDashboardPath(pathname)) return [];
    const prefix = `${base}/`;
    if (!pathname.startsWith(prefix)) return null;
    return pathname.slice(prefix.length).split('/').filter(Boolean);
}

/** `list` o `appearance` si la URL es una segunda pantalla. */
export function parseDashboardScreen(pathname: string): DashboardScreen | null {
    const segments = dashboardSegments(pathname);
    if (!segments || segments.length !== 2) return null;
    return isDashboardScreen(segments[1]) ? segments[1] : null;
}

function acceptsScreen(segments: string[]): boolean {
    return segments.length === 1 || (segments.length === 2 && isDashboardScreen(segments[1]));
}

/** Abre o cierra la segunda pantalla (`/dashboard/clips/list`, `/dashboard/follows/appearance`). */
export function setDashboardScreen(screen: DashboardScreen | null): void {
    if (typeof window === 'undefined') return;
    const tab = parseTabFromPathname(window.location.pathname);
    if (!tab || tab === 'home' || tab === 'settings') return;
    const url = new URL(window.location.href);
    url.pathname = screen ? `${dashboardTabPath(tab)}/${screen}` : dashboardTabPath(tab);
    const next = `${url.pathname}${url.search}`;
    const current = `${window.location.pathname}${window.location.search}`;
    if (current !== next) history.pushState({}, '', next);
    notifyDashboardNavigation();
}

function notifyDashboardNavigation(): void {
    if (typeof window === 'undefined') return;
    window.dispatchEvent(new Event('losperris:navigation'));
}

function isBareDashboardPath(pathname: string): boolean {
    const base = getDashboardBasePath();
    return pathname === base || pathname === `${base}/`;
}

/** Path canónico de una pestaña. Bits → `/bits`; Extensible → `/extendable`. */
export function dashboardTabPath(tab: DashboardTab): string {
    const base = getDashboardBasePath();
    if (tab === 'home') return base;
    if (tab === 'bitsRoulette') return `${base}/bits`;
    if (tab === 'timers') return `${base}/extendable`;
    const alertsSlug = ALERTS_TAB_SLUG[tab];
    if (alertsSlug) return `${base}/${alertsSlug}`;
    return `${base}/${tab}`;
}

/** Lee la pestaña desde el path (`/dashboard/followage`, `/dashboard/bits`). */
export function parseTabFromPathname(pathname: string): DashboardTab | null {
    const base = getDashboardBasePath();
    if (isBareDashboardPath(pathname)) return 'home';

    const prefix = `${base}/`;
    if (!pathname.startsWith(prefix)) return null;

    const segments = pathname.slice(prefix.length).split('/').filter(Boolean);
    const segment = segments[0];
    if (!segment) return 'home';

    if (segment === 'bits') {
        return acceptsScreen(segments) ? 'bitsRoulette' : null;
    }

    if (segment === 'extendable') {
        return acceptsScreen(segments) ? 'timers' : null;
    }

    if (segment === 'timers') return null;

    if (segment === 'alerts') {
        // Legacy: `/dashboard/alerts/follow|subscribe|raid`
        return LEGACY_ALERTS_NESTED[segments[1] ?? ''] ?? null;
    }

    const alertTab = ALERTS_TOOL_SLUGS[segment];
    if (alertTab) {
        return acceptsScreen(segments) ? alertTab : null;
    }

    if (segment !== 'settings' && !acceptsScreen(segments)) return null;

    return resolveLegacyTab(segment);
}

function getSavedTab(userId?: string): DashboardTab | null {
    if (typeof window === 'undefined') return null;
    try {
        const saved = readScopedPref(LAST_TAB_BASE, userId, LEGACY_LAST_TAB_KEY);
        return resolveLegacyTab(saved);
    } catch {
        return null;
    }
}

function saveLastTab(tab: DashboardTab, userId?: string): void {
    if (typeof window === 'undefined') return;
    writeScopedPref(LAST_TAB_BASE, userId, tab, LEGACY_LAST_TAB_KEY);
}

function readSavedSettingsSubTab(): SettingsTabId | null {
    if (typeof window === 'undefined') return null;
    try {
        const stored = sessionStorage.getItem(SETTINGS_TAB_STORAGE_KEY);
        return isSettingsTabId(stored) ? stored : null;
    } catch {
        return null;
    }
}

/**
 * Resuelve la pestaña activa: path > hash legacy > ?tab= > última visitada (solo en /dashboard).
 * `/dashboard/settings/connections` sigue resolviendo a `settings`.
 */
export function resolveDashboardTab(
    search = typeof window !== 'undefined' ? window.location.search : '',
    hash = typeof window !== 'undefined' ? window.location.hash : '',
    pathname = typeof window !== 'undefined' ? window.location.pathname : '',
    userId?: string
): DashboardTab {
    const fromPath = parseTabFromPathname(pathname);
    if (fromPath !== null && !isBareDashboardPath(pathname)) {
        return fromPath;
    }

    const fromHash = resolveLegacyTab(hash.replace(/^#/, ''));
    if (fromHash) return fromHash;

    const fromQuery = resolveLegacyTab(new URLSearchParams(search).get('tab'));
    if (fromQuery) return fromQuery;

    if (fromPath === 'home' && isBareDashboardPath(pathname)) {
        const saved = getSavedTab(userId);
        if (saved && saved !== 'home') return saved;
    }

    return 'home';
}

/** Sincroniza la pestaña en la URL (`/dashboard/followage`) y guarda la última visitada. */
export function setTabInUrl(
    tab: DashboardTab,
    options?: {
        replace?: boolean;
        userId?: string;
        settingsSubTab?: SettingsTabId;
        /** La barra lateral abre la pestaña raíz, sin lista ni apariencia. */
        clearScreen?: boolean;
    }
): void {
    if (typeof window === 'undefined') return;

    saveLastTab(tab, options?.userId);

    const url = new URL(window.location.href);
    const base = getDashboardBasePath();
    url.hash = '';
    url.searchParams.delete('tab');
    url.searchParams.delete('s'); // legacy sub-tab query

    const currentTab = parseTabFromPathname(window.location.pathname);
    const screen = parseDashboardScreen(window.location.pathname);
    const keepScreen = !options?.clearScreen && screen != null && currentTab === tab;

    if (tab === 'home') {
        url.pathname = base;
    } else if (tab === 'bitsRoulette' || tab === 'timers' || ALERTS_TAB_SLUG[tab]) {
        url.pathname = dashboardTabPath(tab);
    } else if (tab === 'settings') {
        const fromPath = parseSettingsTabFromLocation(url.pathname, url.search);
        const sub =
            options?.settingsSubTab ??
            fromPath ??
            readSavedSettingsSubTab() ??
            'general';
        url.pathname = settingsTabPath(sub);
    } else {
        url.pathname = `${base}/${tab}`;
    }

    if (keepScreen && tab !== 'home' && tab !== 'settings') {
        url.pathname = `${dashboardTabPath(tab)}/${screen}`;
    }

    const next = `${url.pathname}${url.search}`;
    const current = `${window.location.pathname}${window.location.search}`;

    if (current !== next) {
        const write = options?.replace ? history.replaceState.bind(history) : history.pushState.bind(history);
        write({}, '', next);
        notifyDashboardNavigation();
    }
}
