import { API_ENDPOINTS, type Session } from '@/core/config/config';
import { authHeaders, withApiCredentials } from '@/core/auth';

export interface RealtimeTokenCache {
    token: string | null;
    tokenExpiry: number;
}

export function hasValidRealtimeCredentials(session: Session | null): boolean {
    return !!(session?.userId || session?.token || session?.apiKey);
}

export async function fetchRealtimeToken(
    session: Session | null,
    cache: RealtimeTokenCache
): Promise<string | null> {
    if (cache.token && Date.now() < cache.tokenExpiry - 60_000) {
        return cache.token;
    }

    if (!hasValidRealtimeCredentials(session) || !session) return null;

    try {
        const response = await fetch(API_ENDPOINTS.REALTIME_TOKEN, withApiCredentials({
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                ...authHeaders(session)
            }
        }));

        if (!response.ok) {
            if (response.status === 401) {
                window.dispatchEvent(new CustomEvent('session:auth-failed'));
            }
            return null;
        }

        const data = (await response.json()) as {
            token?: string;
            expiresAt?: number;
            expiresIn?: number;
        };

        if (!data.token) return null;

        cache.token = data.token;
        cache.tokenExpiry = data.expiresAt ?? Date.now() + (data.expiresIn ?? 900) * 1000;
        return cache.token;
    } catch {
        return null;
    }
}