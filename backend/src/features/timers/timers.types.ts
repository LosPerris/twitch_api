export const TIMERS_TOOL = 'timers' as const;

export type TimerExtensionSource = 'bits' | 'sub' | 'resub' | 'gift' | 'chat' | 'manual' | 'test';

export interface TimerRates {
    /** Cada N bits otorgan minutesPerBitsReward minutos. */
    bitsPerReward: number;
    minutesPerBitsReward: number;
    minutesPerSubTier1: number;
    minutesPerSubTier2: number;
    minutesPerSubTier3: number;
    /** Minutos por sub regalado (por unidad en un gift bomb). */
    minutesPerGift: number;
}

export interface TimerExtensionLogEntry {
    id: string;
    source: TimerExtensionSource;
    userName?: string;
    secondsAdded: number;
    at: number;
    meta?: string;
}

export interface TimersState {
    userId: string;
    enabled: boolean;
    running: boolean;
    /** Epoch ms de fin cuando running. */
    endsAt: number | null;
    /** Ms restantes cuando está en pausa. */
    pausedRemainingMs: number | null;
    initialMinutes: number;
    maxMinutes: number;
    rates: TimerRates;
    addKeyword: string;
    removeKeyword: string;
    eventsubIds: string[];
    recent: TimerExtensionLogEntry[];
    updatedAt: string;
}

export const DEFAULT_TIMER_RATES: TimerRates = {
    bitsPerReward: 100,
    minutesPerBitsReward: 1,
    minutesPerSubTier1: 5,
    minutesPerSubTier2: 10,
    minutesPerSubTier3: 25,
    minutesPerGift: 5
};
