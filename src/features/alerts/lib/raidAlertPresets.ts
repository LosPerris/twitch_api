import { readScopedPref, writeScopedPref } from '@/core/session/localPrefs';
import {
    RAID_ALERT_PRESETS_PREF,
    RAID_PRESETS_MAX,
    type RaidAlertUrlConfig
} from '@/features/alerts/lib/raidAlertTypes';
import {
    normalizeRaidAlertConfig,
    readRaidAlertPrefs,
    writeRaidAlertPrefs
} from '@/features/alerts/lib/raidAlertPrefs';

export type RaidAlertPreset = {
    id: string;
    name: string;
    savedAt: number;
    config: RaidAlertUrlConfig;
};

function presetsKey(_userId?: string): string {
    return RAID_ALERT_PRESETS_PREF;
}

export function readRaidAlertPresets(userId?: string): RaidAlertPreset[] {
    try {
        const raw = readScopedPref(presetsKey(userId), userId);
        if (!raw) return [];
        const parsed = JSON.parse(raw) as RaidAlertPreset[];
        if (!Array.isArray(parsed)) return [];
        return parsed
            .filter((p) => p && typeof p.id === 'string' && p.config)
            .slice(0, RAID_PRESETS_MAX);
    } catch {
        return [];
    }
}

function writePresets(userId: string | undefined, presets: RaidAlertPreset[]) {
    writeScopedPref(presetsKey(userId), userId, JSON.stringify(presets.slice(0, RAID_PRESETS_MAX)));
}

export function saveRaidAlertPreset(
    userId: string | undefined,
    name: string,
    config?: RaidAlertUrlConfig
): RaidAlertPreset[] {
    const list = readRaidAlertPresets(userId);
    const snapshot = normalizeRaidAlertConfig(config ?? readRaidAlertPrefs(userId));
    const id = `p-${Date.now().toString(36)}`;
    const next: RaidAlertPreset = {
        id,
        name: (name || `Preset ${list.length + 1}`).trim().slice(0, 32),
        savedAt: Date.now(),
        config: snapshot
    };
    const merged = [next, ...list].slice(0, RAID_PRESETS_MAX);
    writePresets(userId, merged);
    return merged;
}

export function applyRaidAlertPreset(
    userId: string | undefined,
    presetId: string
): RaidAlertUrlConfig | null {
    const preset = readRaidAlertPresets(userId).find((p) => p.id === presetId);
    if (!preset) return null;
    writeRaidAlertPrefs(userId, { ...preset.config });
    // Re-leer para migrar campos nuevos (capas, tipografía, etc.) en presets viejos.
    return readRaidAlertPrefs(userId);
}

export function deleteRaidAlertPreset(
    userId: string | undefined,
    presetId: string
): RaidAlertPreset[] {
    const next = readRaidAlertPresets(userId).filter((p) => p.id !== presetId);
    writePresets(userId, next);
    return next;
}
