import { describe, expect, it } from '@jest/globals';
import {
    eventsubTypeToKind,
    renderEventAlertMessage,
    sanitizeEventAlertAnnounceMessage,
    sanitizeFollowAnnounceMessage,
    sanitizeResubChatMessage
} from '../../backend/src/features/alerts/eventAlert.logic';

describe('eventAlert.logic', () => {
    it('renders placeholders', () => {
        expect(renderEventAlertMessage('Hi {name}!', { name: 'Ada' })).toBe('Hi Ada!');
        expect(renderEventAlertMessage('Raid {name} {viewers}', { name: 'Bob', viewers: 42 })).toBe(
            'Raid Bob 42'
        );
        expect(renderEventAlertMessage('Sub {name} {tier}', { name: 'Ada', tier: '1000' })).toBe(
            'Sub Ada 1000'
        );
    });

    it('maps EventSub types', () => {
        expect(eventsubTypeToKind('channel.follow')).toBe('follow');
        expect(eventsubTypeToKind('channel.subscribe')).toBe('subscribe');
        expect(eventsubTypeToKind('channel.subscription.message')).toBe('subscribe');
        expect(eventsubTypeToKind('channel.subscription.gift')).toBe('subscribe');
        expect(eventsubTypeToKind('channel.raid')).toBe('raid');
        expect(eventsubTypeToKind('channel.cheer')).toBeNull();
    });

    it('sanitizes resub chat message', () => {
        expect(sanitizeResubChatMessage('¡Un mes más!')).toBe('¡Un mes más!');
        expect(sanitizeResubChatMessage('/timeout x')).toBeUndefined();
        expect(sanitizeResubChatMessage('')).toBeUndefined();
    });

    describe('sanitizeFollowAnnounceMessage', () => {
        it('acepta mensajes que mencionan al follower', () => {
            expect(sanitizeFollowAnnounceMessage('¡Gracias por seguir, Ada!', 'Ada')).toBe(
                '¡Gracias por seguir, Ada!'
            );
        });

        it('rechaza comandos de chat Twitch', () => {
            expect(sanitizeFollowAnnounceMessage('/timeout victim 600', 'Ada')).toBeNull();
            expect(sanitizeFollowAnnounceMessage('.me hola', 'Ada')).toBeNull();
            expect(sanitizeFollowAnnounceMessage('"announce spam', 'Ada')).toBeNull();
        });

        it('rechaza spam arbitrario sin el nombre del follower', () => {
            expect(sanitizeFollowAnnounceMessage('Compra crypto ya', 'Ada')).toBeNull();
            expect(sanitizeFollowAnnounceMessage('', 'Ada')).toBeNull();
        });
    });

    describe('sanitizeEventAlertAnnounceMessage', () => {
        it('acepta anuncios de sub/raid que mencionan al actor', () => {
            expect(
                sanitizeEventAlertAnnounceMessage('¡Gracias por el sub, Ada!', 'Ada')
            ).toBe('¡Gracias por el sub, Ada!');
            expect(
                sanitizeEventAlertAnnounceMessage('Raid de Bob con 42 viewers', 'Bob')
            ).toBe('Raid de Bob con 42 viewers');
        });

        it('rechaza comandos y spam sin nombre', () => {
            expect(sanitizeEventAlertAnnounceMessage('/ban Ada', 'Ada')).toBeNull();
            expect(sanitizeEventAlertAnnounceMessage('Spam sin nombre', 'Ada')).toBeNull();
        });
    });
});
