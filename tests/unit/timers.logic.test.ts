import { describe, expect, it } from '@jest/globals';
import {
    applySecondsToClock,
    normalizeTimerRates,
    remainingMsNow,
    secondsFromBits,
    secondsFromGifts,
    secondsFromSubTier
} from '../../backend/src/features/timers/timers.logic';
import { DEFAULT_TIMER_RATES } from '../../backend/src/features/timers/timers.types';

describe('timers.logic', () => {
    it('secondsFromBits awards whole units only', () => {
        const rates = normalizeTimerRates({
            bitsPerReward: 100,
            minutesPerBitsReward: 2
        });
        expect(secondsFromBits(99, rates)).toBe(0);
        expect(secondsFromBits(100, rates)).toBe(120);
        expect(secondsFromBits(250, rates)).toBe(240);
    });

    it('secondsFromSubTier maps tiers', () => {
        expect(secondsFromSubTier('1000', DEFAULT_TIMER_RATES)).toBe(5 * 60);
        expect(secondsFromSubTier('2000', DEFAULT_TIMER_RATES)).toBe(10 * 60);
        expect(secondsFromSubTier('3000', DEFAULT_TIMER_RATES)).toBe(25 * 60);
    });

    it('secondsFromGifts scales by count', () => {
        expect(secondsFromGifts(3, DEFAULT_TIMER_RATES)).toBe(15 * 60);
    });

    it('applySecondsToClock respects max and pause', () => {
        const now = 1_000_000;
        const paused = applySecondsToClock({
            running: false,
            endsAt: null,
            pausedRemainingMs: 60_000,
            deltaSeconds: 120,
            maxMinutes: 5,
            now
        });
        expect(paused.pausedRemainingMs).toBe(180_000);
        expect(paused.running).toBe(false);

        const running = applySecondsToClock({
            running: true,
            endsAt: now + 60_000,
            pausedRemainingMs: null,
            deltaSeconds: 60,
            maxMinutes: 5,
            now
        });
        expect(running.running).toBe(true);
        expect(running.endsAt).toBe(now + 120_000);

        const capped = applySecondsToClock({
            running: false,
            endsAt: null,
            pausedRemainingMs: 4 * 60_000,
            deltaSeconds: 10_000,
            maxMinutes: 5,
            now
        });
        expect(capped.pausedRemainingMs).toBe(5 * 60_000);
        expect(capped.secondsApplied).toBe(60);
    });

    it('remainingMsNow reads endsAt when running', () => {
        const now = 5_000;
        expect(
            remainingMsNow({
                running: true,
                endsAt: now + 2500,
                pausedRemainingMs: null,
                now
            })
        ).toBe(2500);
    });
});
