import { readScopedPref, writeScopedPref } from '@/core/session/localPrefs';
import {
    SUBSCRIBE_ALERT_PRESETS_PREF,
    SUBSCRIBE_PRESETS_MAX,
    type SubscribeAlertUrlConfig
} from '@/features/alerts/lib/subscribeAlertTypes';
import {
    normalizeSubscribeAlertConfig,
    readSubscribeAlertPrefs,
    writeSubscribeAlertPrefs
} from '@/features/alerts/lib/subscribeAlertPrefs';

export type SubscribeAlertPreset = {
    id: string;
    name: string;
    savedAt: number;
    config: SubscribeAlertUrlConfig;
};

function presetsKey(_userId?: string): string {
    return SUBSCRIBE_ALERT_PRESETS_PREF;
}

export function readSubscribeAlertPresets(userId?: string): SubscribeAlertPreset[] {
    try {
        const raw = readScopedPref(presetsKey(userId), userId);
        if (!raw) return [];
        const parsed = JSON.parse(raw) as SubscribeAlertPreset[];
        if (!Array.isArray(parsed)) return [];
        return parsed
            .filter((p) => p && typeof p.id === 'string' && p.config)
            .slice(0, SUBSCRIBE_PRESETS_MAX);
    } catch {
        return [];
    }
}

function writePresets(userId: string | undefined, presets: SubscribeAlertPreset[]) {
    writeScopedPref(presetsKey(userId), userId, JSON.stringify(presets.slice(0, SUBSCRIBE_PRESETS_MAX)));
}

export function saveSubscribeAlertPreset(
    userId: string | undefined,
    name: string,
    config?: SubscribeAlertUrlConfig
): SubscribeAlertPreset[] {
    const list = readSubscribeAlertPresets(userId);
    const snapshot = normalizeSubscribeAlertConfig(config ?? readSubscribeAlertPrefs(userId));
    const id = `p-${Date.now().toString(36)}`;
    const next: SubscribeAlertPreset = {
        id,
        name: (name || `Preset ${list.length + 1}`).trim().slice(0, 32),
        savedAt: Date.now(),
        config: snapshot
    };
    const merged = [next, ...list].slice(0, SUBSCRIBE_PRESETS_MAX);
    writePresets(userId, merged);
    return merged;
}

export function applySubscribeAlertPreset(
    userId: string | undefined,
    presetId: string
): SubscribeAlertUrlConfig | null {
    const preset = readSubscribeAlertPresets(userId).find((p) => p.id === presetId);
    if (!preset) return null;
    writeSubscribeAlertPrefs(userId, { ...preset.config });
    // Re-leer para migrar campos nuevos (capas, tipografía, etc.) en presets viejos.
    return readSubscribeAlertPrefs(userId);
}

export function deleteSubscribeAlertPreset(
    userId: string | undefined,
    presetId: string
): SubscribeAlertPreset[] {
    const next = readSubscribeAlertPresets(userId).filter((p) => p.id !== presetId);
    writePresets(userId, next);
    return next;
}
