import { readScopedPref, writeScopedPref } from '@/core/session/localPrefs';
import {
    FOLLOW_ALERT_PRESETS_PREF,
    FOLLOW_PRESETS_MAX,
    type FollowAlertUrlConfig
} from '@/features/alerts/lib/followAlertTypes';
import {
    normalizeFollowAlertConfig,
    readFollowAlertPrefs,
    writeFollowAlertPrefs
} from '@/features/alerts/lib/followAlertPrefs';

export type FollowAlertPreset = {
    id: string;
    name: string;
    savedAt: number;
    config: FollowAlertUrlConfig;
};

function presetsKey(_userId?: string): string {
    return FOLLOW_ALERT_PRESETS_PREF;
}

export function readFollowAlertPresets(userId?: string): FollowAlertPreset[] {
    try {
        const raw = readScopedPref(presetsKey(userId), userId);
        if (!raw) return [];
        const parsed = JSON.parse(raw) as FollowAlertPreset[];
        if (!Array.isArray(parsed)) return [];
        return parsed
            .filter((p) => p && typeof p.id === 'string' && p.config)
            .slice(0, FOLLOW_PRESETS_MAX);
    } catch {
        return [];
    }
}

function writePresets(userId: string | undefined, presets: FollowAlertPreset[]) {
    writeScopedPref(presetsKey(userId), userId, JSON.stringify(presets.slice(0, FOLLOW_PRESETS_MAX)));
}

export function saveFollowAlertPreset(
    userId: string | undefined,
    name: string,
    config?: FollowAlertUrlConfig
): FollowAlertPreset[] {
    const list = readFollowAlertPresets(userId);
    const snapshot = normalizeFollowAlertConfig(config ?? readFollowAlertPrefs(userId));
    const id = `p-${Date.now().toString(36)}`;
    const next: FollowAlertPreset = {
        id,
        name: (name || `Preset ${list.length + 1}`).trim().slice(0, 32),
        savedAt: Date.now(),
        config: snapshot
    };
    const merged = [next, ...list].slice(0, FOLLOW_PRESETS_MAX);
    writePresets(userId, merged);
    return merged;
}

export function applyFollowAlertPreset(
    userId: string | undefined,
    presetId: string
): FollowAlertUrlConfig | null {
    const preset = readFollowAlertPresets(userId).find((p) => p.id === presetId);
    if (!preset) return null;
    writeFollowAlertPrefs(userId, { ...preset.config });
    // Re-leer para migrar campos nuevos (capas, tipografía, etc.) en presets viejos.
    return readFollowAlertPrefs(userId);
}

export function deleteFollowAlertPreset(
    userId: string | undefined,
    presetId: string
): FollowAlertPreset[] {
    const next = readFollowAlertPresets(userId).filter((p) => p.id !== presetId);
    writePresets(userId, next);
    return next;
}
