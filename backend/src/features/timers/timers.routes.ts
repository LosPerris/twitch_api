import { Router } from 'express';
import {
    bitsRouletteConfigRateLimiter,
    globalRateLimiter
} from '../../core/middleware/redisRateLimiter';
import { requireCookieSession } from '../../core/middleware/requireCookieSession';
import { csrfProtection } from '../../core/middleware/csrfProtection';
import { validate } from '../../core/middleware/validate';
import {
    getTimersEmotesHandler,
    getTimersHandler,
    postTimersAddTimeHandler,
    postTimersPauseHandler,
    postTimersResetHandler,
    postTimersStartHandler,
    putTimersConfigHandler,
    putTimersEnabledHandler,
    timersAddTimeSchema,
    timersConfigSchema,
    timersToggleSchema
} from './timers.controller';

const router = Router();

router.get('/', requireCookieSession, globalRateLimiter, getTimersHandler);
router.get('/emotes', requireCookieSession, globalRateLimiter, getTimersEmotesHandler);

router.put(
    '/enabled',
    requireCookieSession,
    globalRateLimiter,
    bitsRouletteConfigRateLimiter,
    csrfProtection,
    validate(timersToggleSchema),
    putTimersEnabledHandler
);

router.put(
    '/config',
    requireCookieSession,
    globalRateLimiter,
    bitsRouletteConfigRateLimiter,
    csrfProtection,
    validate(timersConfigSchema),
    putTimersConfigHandler
);

router.post(
    '/start',
    requireCookieSession,
    globalRateLimiter,
    bitsRouletteConfigRateLimiter,
    csrfProtection,
    postTimersStartHandler
);

router.post(
    '/pause',
    requireCookieSession,
    globalRateLimiter,
    bitsRouletteConfigRateLimiter,
    csrfProtection,
    postTimersPauseHandler
);

router.post(
    '/reset',
    requireCookieSession,
    globalRateLimiter,
    bitsRouletteConfigRateLimiter,
    csrfProtection,
    postTimersResetHandler
);

router.post(
    '/add-time',
    requireCookieSession,
    globalRateLimiter,
    bitsRouletteConfigRateLimiter,
    csrfProtection,
    validate(timersAddTimeSchema),
    postTimersAddTimeHandler
);

export default router;
