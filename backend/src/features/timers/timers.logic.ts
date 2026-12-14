import {
    DEFAULT_TIMER_RATES,
    type TimerRates,
    type TimerExtensionSource
} from './timers.types';

export function clampMinutes(n: unknown, fallback: number, max = 7 * 24 * 60): number {
    const v = Math.floor(Number(n));
    if (!Number.isFinite(v)) return fallback;
    return Math.min(max, Math.max(1, v));
}

export function normalizeTimerRates(raw: Partial<TimerRates> | null | undefined): TimerRates {
    const r = raw || {};
    return {
        bitsPerReward: Math.min(100_000, Math.max(1, Math.floor(Number(r.bitsPerReward)) || DEFAULT_TIMER_RATES.bitsPerReward)),
        minutesPerBitsReward: clampMinutes(
            r.minutesPerBitsReward,
            DEFAULT_TIMER_RATES.minutesPerBitsReward,
            24 * 60
        ),
        minutesPerSubTier1: clampMinutes(
            r.minutesPerSubTier1,
            DEFAULT_TIMER_RATES.minutesPerSubTier1,
            24 * 60
        ),
        minutesPerSubTier2: clampMinutes(
            r.minutesPerSubTier2,
            DEFAULT_TIMER_RATES.minutesPerSubTier2,
            24 * 60
        ),
        minutesPerSubTier3: clampMinutes(
            r.minutesPerSubTier3,
            DEFAULT_TIMER_RATES.minutesPerSubTier3,
            24 * 60
        ),
        minutesPerGift: clampMinutes(
            r.minutesPerGift,
            DEFAULT_TIMER_RATES.minutesPerGift,
            24 * 60
        )
    };
}

export function normalizeKeyword(raw: unknown, fallback: string): string {
    const v = String(raw ?? '')
        .trim()
        .toLowerCase()
        .replace(/^!+/, '')
        .replace(/[^a-z0-9_]/g, '')
        .slice(0, 24);
    return v || fallback;
}

/** Segundos a sumar por un cheer. */
export function secondsFromBits(bits: number, rates: TimerRates): number {
    const b = Math.floor(Number(bits)) || 0;
    if (b <= 0 || rates.bitsPerReward <= 0) return 0;
    const units = Math.floor(b / rates.bitsPerReward);
    if (units <= 0) return 0;
    return units * rates.minutesPerBitsReward * 60;
}

export function secondsFromSubTier(tier: string | undefined, rates: TimerRates): number {
    const t = String(tier || '1000');
    if (t === '3000') return rates.minutesPerSubTier3 * 60;
    if (t === '2000') return rates.minutesPerSubTier2 * 60;
    return rates.minutesPerSubTier1 * 60;
}

export function secondsFromGifts(gifts: number, rates: TimerRates): number {
    const g = Math.floor(Number(gifts)) || 0;
    if (g <= 0) return 0;
    return g * rates.minutesPerGift * 60;
}

export function remainingMsNow(input: {
    running: boolean;
    endsAt: number | null;
    pausedRemainingMs: number | null;
    now?: number;
}): number {
    const now = input.now ?? Date.now();
    if (input.running && input.endsAt != null) {
        return Math.max(0, input.endsAt - now);
    }
    return Math.max(0, input.pausedRemainingMs ?? 0);
}

export function applySecondsToClock(input: {
    running: boolean;
    endsAt: number | null;
    pausedRemainingMs: number | null;
    deltaSeconds: number;
    maxMinutes: number;
    now?: number;
}): { endsAt: number | null; pausedRemainingMs: number | null; running: boolean; secondsApplied: number } {
    const now = input.now ?? Date.now();
    const maxMs = Math.max(60_000, input.maxMinutes * 60_000);
    const current = remainingMsNow({ ...input, now });
    const next = Math.min(maxMs, Math.max(0, current + input.deltaSeconds * 1000));
    const applied = Math.round((next - current) / 1000);
    if (input.running) {
        return {
            running: next > 0 ? true : false,
            endsAt: next > 0 ? now + next : null,
            pausedRemainingMs: next > 0 ? null : 0,
            secondsApplied: applied
        };
    }
    return {
        running: false,
        endsAt: null,
        pausedRemainingMs: next,
        secondsApplied: applied
    };
}

export function formatSourceLabel(source: TimerExtensionSource): string {
    return source;
}
