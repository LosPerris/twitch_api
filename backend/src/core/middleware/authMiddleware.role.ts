import { Response } from 'express';
import { StoredUser } from '../../types/twitch';
import { rejectInactiveUser } from './authMiddleware.helpers';

export function rejectIfInactiveUser(
    user: StoredUser | undefined,
    res: Response,
    path: string
): Response | undefined {
    if (user?.isActive === false) {
        return rejectInactiveUser(res, path);
    }
    return undefined;
}