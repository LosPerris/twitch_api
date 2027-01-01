import { describe, expect, it, beforeEach } from '@jest/globals';
import {
    dashboardTabPath,
    getDashboardBasePath,
    isDashboardTab,
    parseTabFromPathname,
    resolveDashboardTab
} from '@/features/dashboard/lib/tabs/dashboardTabUrl';
import {
    parseSettingsTabFromLocation,
    settingsTabPath
} from '@/features/settings/lib/settingsPaths';

const BASE = getDashboardBasePath();

describe('dashboardTabUrl', () => {
    beforeEach(() => {
        localStorage.clear();
    });

    it('validates tab names', () => {
        expect(isDashboardTab('settings')).toBe(true);
        expect(isDashboardTab('stats')).toBe(false);
        expect(isDashboardTab('nope')).toBe(false);
        expect(isDashboardTab(null)).toBe(false);
    });

    it('ignores removed stats tab in pathname', () => {
        expect(parseTabFromPathname(`${BASE}/stats`)).toBeNull();
    });

    it('parses tab from pathname', () => {
        expect(parseTabFromPathname(`${BASE}/`)).toBe('home');
        expect(parseTabFromPathname(BASE)).toBe('home');
        expect(parseTabFromPathname(`${BASE}/roulette`)).toBe('roulette');
        expect(parseTabFromPathname(`${BASE}/settings/connections`)).toBe('settings');
        expect(parseTabFromPathname(`${BASE}/bits`)).toBe('bitsRoulette');
        expect(parseTabFromPathname(`${BASE}/bits/`)).toBe('bitsRoulette');
        expect(parseTabFromPathname(`${BASE}/bits/roulette`)).toBeNull();
        expect(parseTabFromPathname(`${BASE}/bitsRoulette`)).toBe('bitsRoulette');
        expect(parseTabFromPathname(`${BASE}/bits/unknown`)).toBeNull();
        expect(parseTabFromPathname(`${BASE}/follows`)).toBe('alertFollow');
        expect(parseTabFromPathname(`${BASE}/subs`)).toBe('alertSub');
        expect(parseTabFromPathname(`${BASE}/raids`)).toBe('alertRaid');
        expect(parseTabFromPathname(`${BASE}/follows/extra`)).toBeNull();
        expect(parseTabFromPathname(`${BASE}/follows/appearance`)).toBe('alertFollow');
        expect(parseTabFromPathname(`${BASE}/subs/appearance`)).toBe('alertSub');
        expect(parseTabFromPathname(`${BASE}/raids/appearance`)).toBe('alertRaid');
        expect(parseTabFromPathname(`${BASE}/bits/appearance`)).toBe('bitsRoulette');
        expect(parseTabFromPathname(`${BASE}/extendable/appearance`)).toBe('timers');
        expect(parseTabFromPathname(`${BASE}/clips/list`)).toBe('clips');
        expect(parseTabFromPathname(`${BASE}/clips/list/`)).toBe('clips');
        expect(parseTabFromPathname(`${BASE}/shoutout/appearance`)).toBe('shoutout');
        expect(parseTabFromPathname(`${BASE}/clips/nope`)).toBeNull();
        expect(parseTabFromPathname(`${BASE}/extendable`)).toBe('timers');
        expect(parseTabFromPathname(`${BASE}/extendable/`)).toBe('timers');
        expect(parseTabFromPathname(`${BASE}/extendable/extra`)).toBeNull();
        expect(parseTabFromPathname(`${BASE}/timers`)).toBeNull();
        // Legacy nested alerts paths still resolve
        expect(parseTabFromPathname(`${BASE}/alerts/follow`)).toBe('alertFollow');
        expect(parseTabFromPathname(`${BASE}/alerts/subscribe`)).toBe('alertSub');
        expect(parseTabFromPathname(`${BASE}/alerts/raid`)).toBe('alertRaid');
        expect(parseTabFromPathname(`${BASE}/unknown`)).toBeNull();
    });

    it('publica bits/follows/subs/raids/extendable en paths limpios', () => {
        expect(dashboardTabPath('bitsRoulette')).toBe(`${BASE}/bits`);
        expect(dashboardTabPath('alertFollow')).toBe(`${BASE}/follows`);
        expect(dashboardTabPath('alertSub')).toBe(`${BASE}/subs`);
        expect(dashboardTabPath('alertRaid')).toBe(`${BASE}/raids`);
        expect(dashboardTabPath('timers')).toBe(`${BASE}/extendable`);
        expect(dashboardTabPath('home')).toBe(BASE);
        expect(dashboardTabPath('clips')).toBe(`${BASE}/clips`);
    });

    it('restores last tab per user on bare dashboard', () => {
        localStorage.setItem('twitch_dashboard_last_tab_user-1', 'roulette');
        expect(resolveDashboardTab('', '', `${BASE}/`, 'user-1')).toBe('roulette');
        expect(resolveDashboardTab('', '', `${BASE}/`, 'user-2')).toBe('home');
    });
});

describe('settingsPaths', () => {
    it('builds and parses settings sub-paths', () => {
        expect(settingsTabPath('general')).toBe(`${BASE}/settings`);
        expect(settingsTabPath('security')).toBe(`${BASE}/settings/security`);
        expect(settingsTabPath('connections')).toBe(`${BASE}/settings/connections`);
        expect(settingsTabPath('data')).toBe(`${BASE}/settings/data`);

        expect(parseSettingsTabFromLocation(`${BASE}/settings`, '')).toBe('general');
        expect(parseSettingsTabFromLocation(`${BASE}/settings/security`, '')).toBe('security');
        expect(parseSettingsTabFromLocation(`${BASE}/settings/connections`, '')).toBe('connections');
        expect(parseSettingsTabFromLocation(`${BASE}/settings/data`, '')).toBe('data');
        expect(parseSettingsTabFromLocation(`${BASE}/settings/seguridad`, '')).toBeNull();
        expect(parseSettingsTabFromLocation(`${BASE}/settings`, '?s=connections')).toBe('connections');
        expect(parseSettingsTabFromLocation(`${BASE}/analytics`, '')).toBeNull();
    });
});
