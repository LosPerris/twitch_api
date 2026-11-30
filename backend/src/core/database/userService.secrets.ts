import { StoredUser } from '../../types/twitch';
import {
    decrypt,
    ENCRYPTION_KEY,
    LEGACY_ENCRYPTION_KEY,
    encrypt,
    isCbcFormat
} from '../security/cryptoService';
import { isAlreadyEncrypted } from './userService.crypto';
import {
    apiKeyLookupHash,
    decryptStoredApiKey,
    encryptApiKey
} from '../security/apiKeySecurity';
import { logger } from '../utils/logger';
import { saveUser } from './userService.write';

const migratedUsersCache = new Set<string>();
const MAX_MIGRATED_CACHE = 500;

const addToMigratedCache = (userId: string) => {
    if (migratedUsersCache.size >= MAX_MIGRATED_CACHE) {
        const first = migratedUsersCache.values().next().value;
        if (first) migratedUsersCache.delete(first);
    }
    migratedUsersCache.add(userId);
};

function decryptTokenWithFallback(token: string): { plaintext: string; needsMigration: boolean } {
    const wasCbc = isCbcFormat(token);

    try {
        return { plaintext: decrypt(token, ENCRYPTION_KEY), needsMigration: wasCbc };
    } catch {
        const plaintext = decrypt(token, LEGACY_ENCRYPTION_KEY);
        return { plaintext, needsMigration: true };
    }
}

export async function decryptAndMigrateIfNeeded(
    user: StoredUser,
    context: string
): Promise<StoredUser | null> {
    let needsMigration = false;

    try {
        if (user.accessToken) {
            const result = decryptTokenWithFallback(user.accessToken);
            user.accessToken = result.plaintext;
            needsMigration ||= result.needsMigration;
        }
        if (user.refreshToken) {
            const result = decryptTokenWithFallback(user.refreshToken);
            user.refreshToken = result.plaintext;
            needsMigration ||= result.needsMigration;
        }
        if (user.apiKey) {
            const result = decryptStoredApiKey(user.apiKey);
            user.apiKey = result.plaintext;
            needsMigration ||= result.legacy || user.apiKeyHash !== apiKeyLookupHash(result.plaintext);
        }
    } catch (e) {
        logger.error(`O Descifrado fallido para ${context}:`, (e as Error).message);
        return null;
    }

    if (needsMigration && !migratedUsersCache.has(user.userId)) {
        addToMigratedCache(user.userId);
        logger.info(`Migrando tokens legacy a GCM para usuario: ${user.login} (${user.userId})`);
        await saveUser(user, { preservePlan: true, preserveCreatedAt: true }).catch((err) =>
            logger.error('Error migrando usuario:', err)
        );
    }

    return user;
}

export function secureUserForL2(user: StoredUser): StoredUser {
    const secure = { ...user };
    if (secure.accessToken && !isAlreadyEncrypted(secure.accessToken)) {
        secure.accessToken = encrypt(secure.accessToken);
    }
    if (secure.refreshToken && !isAlreadyEncrypted(secure.refreshToken)) {
        secure.refreshToken = encrypt(secure.refreshToken);
    }
    if (secure.apiKey) {
        const plaintext = decryptStoredApiKey(secure.apiKey).plaintext;
        secure.apiKeyHash = apiKeyLookupHash(plaintext);
        secure.apiKey = encryptApiKey(plaintext);
    }
    return secure;
}

/** Garantiza secretos en claro solo al servirlos dentro del proceso. */
export async function ensurePlaintextUser(user: StoredUser, context: string): Promise<StoredUser | null> {
    if (
        !isAlreadyEncrypted(user.accessToken) &&
        !isAlreadyEncrypted(user.refreshToken) &&
        (!user.apiKey || !isAlreadyEncrypted(user.apiKey))
    ) {
        return user;
    }
    return decryptAndMigrateIfNeeded(user, context);
}