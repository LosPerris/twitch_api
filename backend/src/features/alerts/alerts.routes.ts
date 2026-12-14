import { Router } from 'express';
import {
    bitsRouletteConfigRateLimiter,
    globalRateLimiter
} from '../../core/middleware/redisRateLimiter';
import { requireCookieSession } from '../../core/middleware/requireCookieSession';
import { csrfProtection } from '../../core/middleware/csrfProtection';
import { validate } from '../../core/middleware/validate';
import {
    announceBitsWinnerHandler,
    bitsAlertAnnounceSchema,
    bitsAlertTestSchema,
    bitsAlertToggleSchema,
    getBitsAlertHandler,
    putBitsAlertHandler,
    testBitsAlertHandler
} from './bitsRoulette.controller';
import {
    announceFollowAlertHandler,
    announceRaidAlertHandler,
    announceSubscribeAlertHandler,
    eventAlertPutSchema,
    followAlertAnnounceSchema,
    followAlertTestSchema,
    getEventAlertHandler,
    putEventAlertHandler,
    raidAlertAnnounceSchema,
    raidAlertTestSchema,
    subscribeAlertAnnounceSchema,
    subscribeAlertTestSchema,
    testFollowAlertHandler,
    testRaidAlertHandler,
    testSubscribeAlertHandler
} from './eventAlert.controller';

const router = Router();

router.get('/bits-roulette', requireCookieSession, globalRateLimiter, getBitsAlertHandler);

router.put(
    '/bits-roulette',
    requireCookieSession,
    globalRateLimiter,
    bitsRouletteConfigRateLimiter,
    csrfProtection,
    validate(bitsAlertToggleSchema),
    putBitsAlertHandler
);

router.post(
    '/bits-roulette/announce',
    globalRateLimiter,
    bitsRouletteConfigRateLimiter,
    csrfProtection,
    validate(bitsAlertAnnounceSchema),
    announceBitsWinnerHandler
);

router.post(
    '/bits-roulette/test-spin',
    requireCookieSession,
    globalRateLimiter,
    bitsRouletteConfigRateLimiter,
    csrfProtection,
    validate(bitsAlertTestSchema),
    testBitsAlertHandler
);

router.get(
    '/event/:kind',
    requireCookieSession,
    globalRateLimiter,
    getEventAlertHandler
);

router.put(
    '/event/:kind',
    requireCookieSession,
    globalRateLimiter,
    bitsRouletteConfigRateLimiter,
    csrfProtection,
    validate(eventAlertPutSchema),
    putEventAlertHandler
);

router.post(
    '/event/follow/announce',
    globalRateLimiter,
    bitsRouletteConfigRateLimiter,
    csrfProtection,
    validate(followAlertAnnounceSchema),
    announceFollowAlertHandler
);

router.post(
    '/event/follow/test',
    requireCookieSession,
    globalRateLimiter,
    bitsRouletteConfigRateLimiter,
    csrfProtection,
    validate(followAlertTestSchema),
    testFollowAlertHandler
);

router.post(
    '/event/subscribe/announce',
    globalRateLimiter,
    bitsRouletteConfigRateLimiter,
    csrfProtection,
    validate(subscribeAlertAnnounceSchema),
    announceSubscribeAlertHandler
);

router.post(
    '/event/subscribe/test',
    requireCookieSession,
    globalRateLimiter,
    bitsRouletteConfigRateLimiter,
    csrfProtection,
    validate(subscribeAlertTestSchema),
    testSubscribeAlertHandler
);

router.post(
    '/event/raid/announce',
    globalRateLimiter,
    bitsRouletteConfigRateLimiter,
    csrfProtection,
    validate(raidAlertAnnounceSchema),
    announceRaidAlertHandler
);

router.post(
    '/event/raid/test',
    requireCookieSession,
    globalRateLimiter,
    bitsRouletteConfigRateLimiter,
    csrfProtection,
    validate(raidAlertTestSchema),
    testRaidAlertHandler
);

export default router;
