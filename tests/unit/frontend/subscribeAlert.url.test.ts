import { describe, expect, it } from '@jest/globals';
import { DEFAULT_SUBSCRIBE_ALERT_URL } from '@/features/alerts/lib/subscribeAlertTypes';
import {
    appendSubscribeAlertParams,
    buildSubscribeMessageVars,
    formatSubscribeMessage,
    isSubscribeSubKindEnabled,
    isValidSubscribeImageUrl,
    normalizeSubscribeMessageTemplates,
    normalizeSubscribeReactionMode,
    parseSubscribeAlertUrlConfig,
    subscribeTierLabel
} from '@/features/alerts/lib/subscribeAlertUrl';

describe('subscribeAlertUrl', () => {
    it('defaults to message mode', () => {
        expect(normalizeSubscribeReactionMode('')).toBe('message');
        expect(normalizeSubscribeReactionMode('image')).toBe('image');
    });

    it('formats rich sub vars including tier_label and gift', () => {
        expect(subscribeTierLabel('2000')).toBe('Tier 2');
        const vars = buildSubscribeMessageVars(
            {
                userName: 'Ada',
                userLogin: 'ada_dev',
                tier: '2000',
                isGift: false,
                months: 6,
                streak: 3,
                gifts: 5
            },
            'label'
        );
        expect(
            formatSubscribeMessage('{name} {tier_label} {months}m {gift}', vars)
        ).toBe('Ada Tier 2 6m paid');
        expect(
            formatSubscribeMessage('Gift {gifts} de {user}', {
                ...vars,
                gift: 'gift',
                isGift: true
            } as typeof vars)
        ).toBe('Gift 5 de ada_dev');
    });

    it('gates subKind alerts', () => {
        expect(
            isSubscribeSubKindEnabled(
                { alertNew: true, alertResub: false, alertGift: true },
                'resub'
            )
        ).toBe(false);
        expect(
            isSubscribeSubKindEnabled(
                { alertNew: true, alertResub: false, alertGift: true },
                'gift'
            )
        ).toBe(true);
    });

    it('does not re-append messageTemplate when msgs list already has items', () => {
        const four = ['a', 'b', 'c', 'd'];
        expect(normalizeSubscribeMessageTemplates(four, 'a')).toEqual(four);
        expect(normalizeSubscribeMessageTemplates(four, 'legacy-orphan')).toEqual(four);
        expect(normalizeSubscribeMessageTemplates([], 'solo-legacy')).toEqual(['solo-legacy']);
    });

    it('rejects non-https image urls', () => {
        expect(isValidSubscribeImageUrl('https://cdn.example.com/a.png')).toBe(true);
        expect(isValidSubscribeImageUrl('javascript:alert(1)')).toBe(false);
    });

    it('round-trips event toggles and per-kind templates', () => {
        const encoded = appendSubscribeAlertParams(
            'https://example.com/overlay/subscribe-alert/',
            {
                ...DEFAULT_SUBSCRIBE_ALERT_URL,
                alertResub: false,
                alertGift: true,
                showTierBadge: false,
                tierDisplay: 'raw',
                messageTemplates: ['Nuevo {name}'],
                messageTemplatesResub: ['Resub {months}'],
                messageTemplatesGift: ['Gift {gifts}']
            }
        );
        const parsed = parseSubscribeAlertUrlConfig(new URL(encoded).search);
        expect(parsed.alertResub).toBe(false);
        expect(parsed.alertGift).toBe(true);
        expect(parsed.showTierBadge).toBe(false);
        expect(parsed.tierDisplay).toBe('raw');
        expect(parsed.messageTemplates[0]).toContain('{name}');
        expect(parsed.messageTemplatesResub[0]).toContain('{months}');
        expect(parsed.messageTemplatesGift[0]).toContain('{gifts}');
    });
});
