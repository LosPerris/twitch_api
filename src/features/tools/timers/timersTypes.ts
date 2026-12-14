export type TimerRates = {
    bitsPerReward: number;
    minutesPerBitsReward: number;
    minutesPerSubTier1: number;
    minutesPerSubTier2: number;
    minutesPerSubTier3: number;
    minutesPerGift: number;
};

export type TimerExtensionLogEntry = {
    id: string;
    source: string;
    userName?: string;
    secondsAdded: number;
    at: number;
    meta?: string;
};

export type TimersApiState = {
    userId: string;
    enabled: boolean;
    running: boolean;
    endsAt: number | null;
    pausedRemainingMs: number | null;
    remainingMs: number;
    initialMinutes: number;
    maxMinutes: number;
    rates: TimerRates;
    addKeyword: string;
    removeKeyword: string;
    recent: TimerExtensionLogEntry[];
    updatedAt: string;
};

export function formatTimerClock(ms: number): string {
    const total = Math.max(0, Math.floor(ms / 1000));
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    if (h > 0) {
        return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
