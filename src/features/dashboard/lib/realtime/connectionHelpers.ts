import type { RealtimeChannel, SupabaseClient } from '@supabase/supabase-js';

export function setSupabaseRealtimeAuth(supabase: SupabaseClient | null, token: string): void {
    if (supabase?.realtime) {
        (supabase.realtime as { setAuth: (t: string) => void }).setAuth(token);
    }
}

export function tearDownSupabaseRealtime(params: {
    channel: RealtimeChannel | null;
    supabase: SupabaseClient | null;
    onConnectionChange: ((connected: boolean) => void) | null;
    isTearingDown: boolean;
    setTearingDown: (value: boolean) => void;
    clearRefs: () => void;
}): void {
    if (params.isTearingDown) return;
    params.setTearingDown(true);

    params.onConnectionChange?.(false);

    const chan = params.channel;
    const supa = params.supabase;

    params.clearRefs();

    if (chan) {
        try {
            chan.unsubscribe();
        } catch { /* ignore */ }
    }

    if (supa) {
        try {
            supa.removeAllChannels();
            supa.realtime.disconnect();
        } catch { /* ignore */ }
    }

    params.setTearingDown(false);
}