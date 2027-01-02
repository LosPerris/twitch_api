export interface MonthlyReportCommandStat {
    name: string;
    requests: number;
    errors: number;
    avgLatencyMs: number;
}

export interface MonthlyReportDailyPoint {
    date: string;
    requests: number;
    errors: number;
}

export interface MonthlyReportViewer {
    user_name: string;
    total: number;
    last_seen: string;
}

export interface MonthlyReportSummary {
    yearMonth: string;
    timezone: string;
    totalRequests: number;
    totalErrors: number;
    successRate: number;
    avgLatencyMs: number;
    uniqueCommands: number;
    rateLimit?: number;
    heavyLimit?: number;
    commands: MonthlyReportCommandStat[];
    daily: MonthlyReportDailyPoint[];
    topViewers: MonthlyReportViewer[];
    previous?: {
        yearMonth: string;
        totalRequests: number;
        successRate: number;
        avgLatencyMs: number;
        requestsDelta: number;
    } | null;
}

export interface MonthlyReportRow {
    id: string;
    user_id: string;
    year_month: string;
    summary: MonthlyReportSummary;
    created_at: string;
}

export interface UserNotificationRow {
    id: string;
    user_id: string;
    type: string;
    title: string;
    body: string;
    payload: Record<string, unknown>;
    read_at: string | null;
    created_at: string;
}

export type DailyRow = {
    date?: string;
    command_name?: string;
    requests_count?: number;
    errors_count?: number;
    latency_sum?: number;
};