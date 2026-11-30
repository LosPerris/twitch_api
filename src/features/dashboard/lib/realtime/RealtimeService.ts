import type { RealtimeChannel, SupabaseClient } from '@supabase/supabase-js';
import type { Session } from '@/core/config/config';

import type { ActivityLogItem } from '../logs/activityLogDisplay';
import type { RealtimeStatsUpdate } from '../data/dashboardStats';
import type { ServerNotification } from '@/features/reports/reportsApi';

import type { ReconnectReason } from './types';
import { installUnloadGuard } from '../../../../core/realtime/errors';
import { isRealtimeInCooldown } from '../../../../core/realtime/cooldown';
import { getSharedSupabaseClient } from '../../../../core/realtime/client';
import {
    fetchRealtimeToken,
    hasValidRealtimeCredentials,
    type RealtimeTokenCache
} from './realtimeToken';
import { setSupabaseRealtimeAuth, tearDownSupabaseRealtime } from './connectionHelpers';
import { registerDashboardChannelListeners } from './channelListeners';
import { handleChannelSubscribeStatus } from './channelSubscribeStatus';

export class RealtimeService {
    private supabase: SupabaseClient | null = null;
    private channel: RealtimeChannel | null = null;
    private readonly tokenCache: RealtimeTokenCache = { token: null, tokenExpiry: 0 };
    private refreshInterval: ReturnType<typeof setInterval> | null = null;
    private session: Session | null = null;
    private timezone = 'UTC';
    private dispatchStats: (stats: RealtimeStatsUpdate) => void = () => {};
    private dispatchActivity: (log: ActivityLogItem) => void = () => {};
    private dispatchNotification: (n: ServerNotification) => void = () => {};
    private isConnected = false;
    private intentionalClose = false;
    private onDisconnectCallback: (() => void) | null = null;
    private onConnectionChange: ((connected: boolean) => void) | null = null;

    private readonly requestRealtimeReconnect: (reason: ReconnectReason) => void;
    private readonly hasActiveSubscribers: () => boolean;

    constructor(
        session: Session,
        requestRealtimeReconnect: (reason: ReconnectReason) => void,
        hasActiveSubscribers: () => boolean
    ) {
        installUnloadGuard();
        this.session = session;
        this.requestRealtimeReconnect = requestRealtimeReconnect;
        this.hasActiveSubscribers = hasActiveSubscribers;
    }

    setDispatchers(
        onStats: (stats: RealtimeStatsUpdate) => void,
        onActivity: (log: ActivityLogItem) => void,
        onNotification?: (n: ServerNotification) => void
    ): void {
        this.dispatchStats = onStats;
        this.dispatchActivity = onActivity;
        if (onNotification) this.dispatchNotification = onNotification;
    }

    get connected(): boolean {
        return this.isConnected;
    }

    setTimezone(timezone?: string): void {
        this.timezone = timezone || 'UTC';
    }

    private isTearingDown = false;

    private tearDownClient(): void {
        tearDownSupabaseRealtime({
            channel: this.channel,
            supabase: this.supabase,
            onConnectionChange: this.onConnectionChange,
            isTearingDown: this.isTearingDown,
            setTearingDown: (value) => {
                this.isTearingDown = value;
            },
            clearRefs: () => {
                this.isConnected = false;
                this.channel = null;
                this.supabase = null;
            }
        });
    }

    private async initializeClient(): Promise<boolean> {
        const client = await getSharedSupabaseClient();
        if (!client) return false;
        this.supabase = client;
        return true;
    }

    private async setupChannel(): Promise<boolean> {
        if (this.channel) return true;
        if (!this.supabase || !this.session?.userId) return false;

        const token = await fetchRealtimeToken(this.session, this.tokenCache);
        if (!token) return false;

        try {
            // Isolation relies on Supabase RLS (auth.jwt()->>'user_id'). The filter
            // is a client hint only — never accept a userId from query/URL/UI state.
            const tenantUserId = this.session.userId;
            this.channel = this.supabase.channel(`dashboard:${tenantUserId}`);
            setSupabaseRealtimeAuth(this.supabase, token);

            const userFilter = `user_id=eq.${tenantUserId}`;

            registerDashboardChannelListeners(this.channel, userFilter, this.timezone, {
                dispatchStats: (stats) => this.dispatchStats(stats),
                dispatchActivity: (log) => this.dispatchActivity(log),
                dispatchNotification: (n) => this.dispatchNotification(n)
            });

            return new Promise<boolean>((resolve) => {
                let resolved = false;

                const finish = (result: boolean) => {
                    if (resolved) return;
                    resolved = true;
                    resolve(result);
                };

                const timeout = setTimeout(() => finish(false), 5000);

                this.channel!.subscribe((status, err) => {
                    handleChannelSubscribeStatus(status, err, {
                        intentionalClose: this.intentionalClose,
                        hasActiveSubscribers: this.hasActiveSubscribers,
                        requestRealtimeReconnect: this.requestRealtimeReconnect,
                        onDisconnectCallback: this.onDisconnectCallback,
                        tearDownClient: () => this.tearDownClient(),
                        onConnectionChange: this.onConnectionChange,
                        setConnected: (connected) => {
                            this.isConnected = connected;
                        },
                        resetIntentionalClose: () => {
                            this.intentionalClose = false;
                        },
                        finish,
                        clearSubscribeTimeout: () => clearTimeout(timeout)
                    });
                });
            });
        } catch {
            return false;
        }
    }

    private setupTokenRefresh(): void {
        if (this.refreshInterval) clearInterval(this.refreshInterval);

        this.refreshInterval = setInterval(async () => {
            const newToken = await fetchRealtimeToken(this.session, this.tokenCache);
            if (newToken) {
                setSupabaseRealtimeAuth(this.supabase, newToken);
            }
        }, 600_000);
    }

    async connect(
        onDisconnect?: () => void,
        onConnectionChange?: (connected: boolean) => void
    ): Promise<boolean> {
        this.onDisconnectCallback = onDisconnect ?? null;
        this.onConnectionChange = onConnectionChange ?? null;
        this.intentionalClose = false;

        if (isRealtimeInCooldown()) {
            onConnectionChange?.(false);
            return false;
        }

        if (!hasValidRealtimeCredentials(this.session) || !this.session?.userId) {
            window.dispatchEvent(new CustomEvent('realtime:auth-failed'));
            onConnectionChange?.(false);
            return false;
        }

        if (!(await this.initializeClient())) {
            onConnectionChange?.(false);
            return false;
        }
        if (!(await this.setupChannel())) {
            this.tearDownClient();
            if (this.refreshInterval) {
                clearInterval(this.refreshInterval);
                this.refreshInterval = null;
            }
            onConnectionChange?.(false);
            return false;
        }

        this.setupTokenRefresh();
        return true;
    }

    disconnect(): void {
        this.intentionalClose = true;
        if (this.refreshInterval) {
            clearInterval(this.refreshInterval);
            this.refreshInterval = null;
        }
        this.tearDownClient();
        this.tokenCache.token = null;
        this.tokenCache.tokenExpiry = 0;
    }
}