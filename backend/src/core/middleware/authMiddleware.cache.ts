import { Response } from 'express';
import { StoredUser } from '../../types/twitch';
import * as dbService from '../database/dbService';
import { BoundedMap } from '../utils/boundedCache';
import { logger } from '../utils/logger';

export const CACHE_TTL = 10 * 60 * 1000;

const userCache = new BoundedMap<string, { user: StoredUser; expiry: number }>(1000);
const pendingUserDbRequests = new BoundedMap<string, Promise<StoredUser | null>>(500);

export const invalidateAuthCache = (
    userId: string,
    _options?: { revokeSession?: boolean }
) => {
    userCache.delete(userId);
};

export const unrevokeAuthSession = async (userId: string): Promise<void> => {
    void userId;
};

export async function attachCachedUserToLocals(
    userId: string,
    res: Response
): Promise<void> {
    try {
        const cached = userCache.get(userId);

        if (cached && cached.expiry > Date.now()) {
            res.locals.apiUser = cached.user;
        } else {
            let userPromise = pendingUserDbRequests.get(userId);

            if (!userPromise) {
                userPromise = dbService.getUser(userId).finally(() => {
                    pendingUserDbRequests.delete(userId);
                });
                pendingUserDbRequests.set(userId, userPromise);
            }

            const user = await userPromise;

            if (user) {
                res.locals.apiUser = user;
                userCache.set(userId, { user, expiry: Date.now() + CACHE_TTL });
            }
        }
    } catch (e) {
        logger.error('Error fetching user for unified rate limit:', e);
    }
}