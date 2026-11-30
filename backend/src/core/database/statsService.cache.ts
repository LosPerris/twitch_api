export const EXISTS_CACHE = new Set<string>();

export const STATS_CACHE = new Map<
    string,
    { data: Record<string, number>; expiry: number; tz: string; rev: number }
>();

export const revisionBumpTimers = new Map<string, ReturnType<typeof setTimeout>>();