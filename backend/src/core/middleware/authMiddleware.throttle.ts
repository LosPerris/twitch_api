import * as dbService from '../database/dbService';
import { BoundedMap } from '../utils/boundedCache';
import { logger } from '../utils/logger';

const LAST_ACTIVE_THROTTLE_MS = 30 * 60 * 1000;

const lastActiveThrottle = new BoundedMap<string, number>(1000);
const apiKeyLastUsedThrottle = new BoundedMap<string, number>(1000);

export const throttledUpdateLastActive = (userId: string) => {
    const now = Date.now();
    const lastUpdate = lastActiveThrottle.get(userId);
    if (lastUpdate && now - lastUpdate < LAST_ACTIVE_THROTTLE_MS) return;

    lastActiveThrottle.set(userId, now);
    dbService.updateLastActive(userId).catch((err) => {
        logger.error('Error updating last active:', err);
    });
};

export const throttledUpdateApiKeyLastUsed = (userId: string) => {
    const now = Date.now();
    const lastUpdate = apiKeyLastUsedThrottle.get(userId);
    if (lastUpdate && now - lastUpdate < LAST_ACTIVE_THROTTLE_MS) return;

    apiKeyLastUsedThrottle.set(userId, now);
    dbService.updateApiKeyLastUsed(userId).catch((err) => {
        logger.error('Error updating api key last used:', err);
    });
};

export function recordAuthActivity(
    userId: string,
    authSource: string | undefined
): void {
    throttledUpdateLastActive(userId);
    if (authSource === 'apiKey') {
        throttledUpdateApiKeyLastUsed(userId);
    }
}