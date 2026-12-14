export interface ContadorConfig {
    userId: string;
    /** Si true, los cheers suman tiempo según la regla bits→minutos. */
    cheerEnabled: boolean;
    /** Cada `bitsPerChunk` bits suman `minutesPerChunk` minutos. */
    bitsPerChunk: number;
    minutesPerChunk: number;
    updatedAt?: string;
}

export interface ContadorRuntimeState {
    running: boolean;
    /** Epoch ms de fin del contador. null si nunca se inició. */
    endsAt: number | null;
    updatedAt: number;
}

export const DEFAULT_CONTADOR_CONFIG = (userId: string): ContadorConfig => ({
    userId,
    cheerEnabled: false,
    bitsPerChunk: 100,
    minutesPerChunk: 1
});

export const CONTADOR_TOOL = 'contador';
