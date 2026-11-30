import { supabase } from './supabaseClient';
import { StoredUser } from '../../types/twitch';
import { encrypt } from '../security/cryptoService';
import * as cacheService from './cacheService';
import { logger } from '../utils/logger';
import {
    apiKeyLookupHash,
    decryptStoredApiKey,
    encryptApiKey
} from '../security/apiKeySecurity';
import { resolveTokenExpiresAtIso, userToRow } from './userRowMapper';
import { invalidateUserMemoryCache } from './userMemoryCache';
import { isAlreadyEncrypted } from './userService.crypto';

export type SaveUserOptions = {
    /** Persiste tokens sin invalidar cachés de apiKey/login (refresh OAuth). */
    tokensOnly?: boolean;
    /**
     * No escribe role / custom_rate_limit / custom_cache_ttl.
     * Así un plan puesto a mano en Supabase no se pisa en re-login.
     */
    preservePlan?: boolean;
    /**
     * No escribe created_at (primer ingreso). Evita pisarlo en re-login
     * aunque el payload traiga fecha o getUser haya fallado parcialmente.
     */
    preserveCreatedAt?: boolean;
};

export const saveUser = async (user: StoredUser, options?: SaveUserOptions): Promise<void> => {
    const secureUser = { ...user };
    if (secureUser.isActive === undefined) secureUser.isActive = true;

    if (secureUser.accessToken && !isAlreadyEncrypted(secureUser.accessToken)) {
        secureUser.accessToken = encrypt(secureUser.accessToken);
    }
    if (secureUser.refreshToken && !isAlreadyEncrypted(secureUser.refreshToken)) {
        secureUser.refreshToken = encrypt(secureUser.refreshToken);
    }
    if (secureUser.apiKey) {
        const plaintext = decryptStoredApiKey(secureUser.apiKey).plaintext;
        secureUser.apiKeyHash = apiKeyLookupHash(plaintext);
        secureUser.apiKey = encryptApiKey(plaintext);
    }

    if (options?.tokensOnly) {
        const { error } = await supabase
            .from('users')
            .update({
                access_token: secureUser.accessToken ?? null,
                refresh_token: secureUser.refreshToken ?? null,
                token_expires_at: resolveTokenExpiresAtIso(secureUser)
            })
            .eq('user_id', user.userId);

        if (error) {
            logger.error('Error actualizando tokens en Supabase:', error.message);
            throw error;
        }

        await Promise.all([
            cacheService.del(`cache:user:id:${user.userId}`),
            cacheService.del(`cache:user:login:${user.login.toLowerCase()}`)
        ]).catch((e) => logger.error('Error invalidando caché tras tokensOnly:', e));
        invalidateUserMemoryCache(user.userId);
        const { invalidateAuthCache } = await import('../middleware/authMiddleware');
        invalidateAuthCache(user.userId, { revokeSession: false });
        return;
    }

    const row = userToRow(secureUser, {
        preservePlan: options?.preservePlan,
        preserveCreatedAt: options?.preserveCreatedAt
    });

    // Importante: un upsert de PostgREST con columnas omitidas (role, etc.) NO las
    // conserva — las rellena con NULL/default y pisa el plan en Supabase.
    // Con preservePlan usamos UPDATE: solo toca las columnas enviadas.
    let error: { message: string } | null = null;
    if (options?.preservePlan) {
        const { user_id: _omitUserId, ...patch } = row;
        const result = await supabase
            .from('users')
            .update(patch)
            .eq('user_id', user.userId)
            .select('user_id');
        error = result.error;
        if (!error && (!result.data || result.data.length === 0)) {
            logger.error('preservePlan UPDATE no encontró fila', { userId: user.userId });
            throw new Error('Usuario no encontrado al actualizar (preservePlan).');
        }
    } else {
        const result = await supabase.from('users').upsert(row, {
            onConflict: 'user_id',
            defaultToNull: false
        });
        error = result.error;
    }

    if (error) {
        logger.error('Error guardando usuario en Supabase:', error.message);
        throw error;
    }

    const cachePromises = [
        cacheService.del(`cache:user:id:${user.userId}`),
        cacheService.del(`cache:user:login:${user.login.toLowerCase()}`)
    ];

    if (user.accountId) {
        cachePromises.push(cacheService.del(`cache:user:account:${user.accountId.toLowerCase()}`));
    }

    if (user.apiKey) {
        cachePromises.push(cacheService.invalidateApiKeyCache(user.apiKey));
    }

    await Promise.all(cachePromises).catch((e) =>
        logger.error('Error invalidando caché de usuario:', e)
    );
    invalidateUserMemoryCache(user.userId);
};