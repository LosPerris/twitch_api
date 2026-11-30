import { logError } from '@/core/logging/logError';
import { debugWarn } from '@/core/logging/debugLog';
import { isTransportFailure, isBenignRealtimeClose } from '../../../../core/realtime/errors';

import type { ReconnectReason } from './types';

export interface ChannelSubscribeStatusContext {
    intentionalClose: boolean;
    hasActiveSubscribers: () => boolean;
    requestRealtimeReconnect: (reason: ReconnectReason) => void;
    onDisconnectCallback: (() => void) | null;
    tearDownClient: () => void;
    onConnectionChange: ((connected: boolean) => void) | null;
    setConnected: (connected: boolean) => void;
    resetIntentionalClose: () => void;
    finish: (result: boolean) => void;
    clearSubscribeTimeout: () => void;
}

export function handleChannelSubscribeStatus(
    status: string,
    err: unknown,
    ctx: ChannelSubscribeStatusContext
): void {
    if (status === 'SUBSCRIBED') {
        ctx.setConnected(true);
        ctx.onConnectionChange?.(true);
        ctx.clearSubscribeTimeout();
        ctx.finish(true);
        return;
    }

    if (status !== 'CLOSED' && status !== 'CHANNEL_ERROR') {
        return;
    }

    ctx.setConnected(false);
    ctx.onConnectionChange?.(false);
    const transportFailed = isTransportFailure(err);
    const benign = isBenignRealtimeClose(err, ctx.intentionalClose);

    if (transportFailed && !ctx.intentionalClose) {
        debugWarn(
            '[Realtime] WebSocket no disponible — el dashboard usará polling. ' +
                'Comprueba Realtime en Supabase (Database → Tables → Enable Realtime).'
        );
    } else if (err && !benign) {
        logError('Realtime', err, 'Channel error');
    }

    ctx.tearDownClient();

    if (benign && ctx.hasActiveSubscribers()) {
        ctx.requestRealtimeReconnect('benign');
    } else if (!benign && !ctx.intentionalClose) {
        ctx.onDisconnectCallback?.();
        ctx.requestRealtimeReconnect('error');
    }
    ctx.resetIntentionalClose();

    ctx.clearSubscribeTimeout();
    ctx.finish(false);
}