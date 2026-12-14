import { describe, expect, it } from '@jest/globals';
import { DEFAULT_RAID_ALERT_URL } from '@/features/alerts/lib/raidAlertTypes';
import {
    appendRaidAlertParams,
    formatRaidMessage,
    isValidRaidImageUrl,
    normalizeRaidMessageTemplates,
    normalizeRaidReactionMode,
    parseRaidAlertUrlConfig
} from '@/features/alerts/lib/raidAlertUrl';

describe('raidAlertUrl', () => {
    it('defaults to message mode', () => {
        expect(normalizeRaidReactionMode('')).toBe('message');
        expect(normalizeRaidReactionMode('image')).toBe('image');
    });

    it('does not re-append messageTemplate when msgs list already has items', () => {
        const four = ['a', 'b', 'c', 'd'];
        expect(normalizeRaidMessageTemplates(four, 'a')).toEqual(four);
        expect(normalizeRaidMessageTemplates(four, 'legacy-orphan')).toEqual(four);
        expect(normalizeRaidMessageTemplates([], 'solo-legacy')).toEqual(['solo-legacy']);
    });

    it('formats {name}, {user} and {viewers}', () => {
        expect(formatRaidMessage('Hola {name}!', 'Ada')).toBe('Hola Ada!');
        expect(
            formatRaidMessage('Raid {user} x{viewers}', {
                name: 'Ada',
                user: 'ada_dev',
                viewers: 42
            })
        ).toBe('Raid ada_dev x42');
    });

    it('rejects non-https image urls', () => {
        expect(isValidRaidImageUrl('https://cdn.example.com/a.png')).toBe(true);
        expect(isValidRaidImageUrl('http://cdn.example.com/a.png')).toBe(false);
        expect(isValidRaidImageUrl('javascript:alert(1)')).toBe(false);
    });

    it('round-trips core URL params', () => {
        const encoded = appendRaidAlertParams('https://example.com/overlay/raid-alert/', {
            ...DEFAULT_RAID_ALERT_URL,
            cooldownSec: 7,
            announceChat: false,
            reactionMode: 'message',
            showViewersBadge: false,
            messageTemplate: 'Gracias {name} ({viewers})',
            messageTemplates: ['Gracias {name} ({viewers})']
        });
        const parsed = parseRaidAlertUrlConfig(new URL(encoded).search);
        expect(parsed.cooldownSec).toBe(7);
        expect(parsed.announceChat).toBe(false);
        expect(parsed.reactionMode).toBe('message');
        expect(parsed.showViewersBadge).toBe(false);
        expect(parsed.messageTemplate).toContain('{viewers}');
    });
});
