import { readScopedPref, writeScopedPref } from '@/core/session/localPrefs';
import {
    DEFAULT_TIMERS_OVERLAY_URL,
    TIMERS_OVERLAY_PREF,
    type TimersOverlayUrlConfig
} from '@/features/tools/timers/lib/timersOverlayTypes';
import { normalizeTimersOverlayConfig } from '@/features/tools/timers/lib/timersOverlayUrl';

export function readTimersOverlayPrefs(userId?: string): TimersOverlayUrlConfig {
    try {
        const raw = readScopedPref(TIMERS_OVERLAY_PREF, userId);
        if (!raw) {
            return {
                ...DEFAULT_TIMERS_OVERLAY_URL,
                layoutOffset: { ...DEFAULT_TIMERS_OVERLAY_URL.layoutOffset }
            };
        }
        return normalizeTimersOverlayConfig(JSON.parse(raw) as Partial<TimersOverlayUrlConfig>);
    } catch {
        return {
            ...DEFAULT_TIMERS_OVERLAY_URL,
            layoutOffset: { ...DEFAULT_TIMERS_OVERLAY_URL.layoutOffset }
        };
    }
}

export function writeTimersOverlayPrefs(userId: string | undefined, next: TimersOverlayUrlConfig) {
    writeScopedPref(TIMERS_OVERLAY_PREF, userId, JSON.stringify(next));
}

export function patchTimersOverlayPrefs(
    userId: string | undefined,
    patch: Partial<TimersOverlayUrlConfig>
): TimersOverlayUrlConfig {
    // labelText en draft: no pasar por normalize (trim) mientras se escribe.
    const merged = { ...readTimersOverlayPrefs(userId), ...patch };
    const normalized = normalizeTimersOverlayConfig(merged);
    const next = {
        ...normalized,
        ...(patch.labelText !== undefined ? { labelText: patch.labelText } : {})
    };
    writeTimersOverlayPrefs(userId, next);
    return next;
}
