import { describe, expect, it } from '@jest/globals';
import { DEFAULT_FOLLOW_ALERT_URL } from '@/features/alerts/lib/followAlertTypes';
import {
    appendFollowAlertParams,
    formatFollowMessage,
    isFollowLoginBlocked,
    isValidFollowImageUrl,
    normalizeFollowMessageTemplates,
    normalizeFollowOverlayColor,
    normalizeFollowReactionMode,
    normalizeImageUrls,
    parseFollowAlertUrlConfig
} from '@/features/alerts/lib/followAlertUrl';
import { isTwitchCdnAvatarUrl } from '@/features/overlay/apps/bitsRoulette/bitsRouletteOverlayHelpers';

describe('followAlertUrl', () => {
    it('defaults to message mode', () => {
        expect(normalizeFollowReactionMode('')).toBe('message');
        expect(normalizeFollowReactionMode('image')).toBe('image');
    });

    it('does not re-append messageTemplate when msgs list already has items', () => {
        const four = ['a', 'b', 'c', 'd'];
        expect(normalizeFollowMessageTemplates(four, 'a')).toEqual(four);
        expect(normalizeFollowMessageTemplates(four, 'legacy-orphan')).toEqual(four);
        expect(normalizeFollowMessageTemplates([], 'solo-legacy')).toEqual(['solo-legacy']);
    });

    it('formats {name}, {user} and {count}', () => {
        expect(formatFollowMessage('Hola {name}!', 'Ada')).toBe('Hola Ada!');
        expect(
            formatFollowMessage('Hola {user} #{count}', {
                name: 'Ada',
                user: 'ada_dev',
                count: 1200
            })
        ).toBe('Hola ada_dev #1200');
        expect(
            formatFollowMessage('Legacy {login}', {
                name: 'Ada',
                user: 'ada_dev'
            })
        ).toBe('Legacy ada_dev');
    });

    it('blocks known bots and custom list', () => {
        expect(
            isFollowLoginBlocked('nightbot', {
                ignoreKnownBots: true,
                blockedLogins: []
            })
        ).toBe(true);
        expect(
            isFollowLoginBlocked('ada', {
                ignoreKnownBots: true,
                blockedLogins: ['ada']
            })
        ).toBe(true);
        expect(
            isFollowLoginBlocked('ada', {
                ignoreKnownBots: true,
                blockedLogins: []
            })
        ).toBe(false);
    });

    it('round-trips core URL params including extras', () => {
        const encoded = appendFollowAlertParams('https://example.com/overlay/follow-alert/', {
            ...DEFAULT_FOLLOW_ALERT_URL,
            cooldownSec: 12,
            announceChat: true,
            confetti: false,
            confettiSound: 'none',
            alertSound: 'chime',
            alertSoundVolume: 55,
            cardStyle: 'glass',
            holdSec: 8,
            reactionMode: 'message',
            imageUrl: '',
            imageUrls: [],
            imagePickMode: 'random',
            messageTemplate: 'Gracias {name}',
            messageTemplates: ['Gracias {name}', 'Bienvenido {user} #{count}'],
            layoutAlign: 'center',
            layoutOffset: { x: 50, y: 50 },
            fontSize: 'md',
            fontFamily: 'sans',
            enterAnim: 'slide',
            exitAnim: 'fade',
            animSpeed: 'fast',
            showAvatar: false,
            textColor: '#ff00aa',
            cardBg: 'auto',
            ignoreKnownBots: false,
            blockedLogins: ['spammy']
        });
        expect(encoded).toContain('cooldown=12');
        expect(encoded).not.toContain('chat=');
        expect(encoded).toContain('enter=slide');
        expect(encoded).toContain('animSpeed=fast');
        expect(encoded).toContain('avatar=0');
        expect(encoded).toContain('tc=%23ff00aa');
        expect(encoded).toContain('bots=0');
        expect(encoded).toContain('alertVol=55');
        const parsed = parseFollowAlertUrlConfig(new URL(encoded).search);
        expect(parsed.cooldownSec).toBe(12);
        expect(parsed.announceChat).toBe(true);
        expect(parsed.reactionMode).toBe('message');
        expect(parsed.enterAnim).toBe('slide');
        expect(parsed.animSpeed).toBe('fast');
        expect(parsed.showAvatar).toBe(false);
        expect(parsed.textColor).toBe('#ff00aa');
        expect(parsed.ignoreKnownBots).toBe(false);
        expect(parsed.blockedLogins).toContain('spammy');
        expect(parsed.alertSoundVolume).toBe(55);
        expect(parsed.messageTemplates.length).toBeGreaterThanOrEqual(1);
        expect(parsed.messageTemplates[0]).toContain('{name}');
    });

    it('encodes and parses sin marco', () => {
        const encoded = appendFollowAlertParams('https://example.com/overlay/follow-alert/', {
            ...DEFAULT_FOLLOW_ALERT_URL,
            frameShape: 'none',
            cardStyle: 'none'
        });
        expect(encoded).toContain('shape=none');
        const parsed = parseFollowAlertUrlConfig(new URL(encoded).search);
        expect(parsed.cardStyle).toBe('none');
        expect(parsed.frameShape).toBe('none');
    });

    it('encodes text style flags (tb=0, ti=1)', () => {
        const encoded = appendFollowAlertParams('https://example.com/overlay/follow-alert/', {
            ...DEFAULT_FOLLOW_ALERT_URL,
            textBold: false,
            textItalic: true
        });
        expect(encoded).toContain('tb=0');
        expect(encoded).toContain('ti=1');
        const parsed = parseFollowAlertUrlConfig(new URL(encoded).search);
        expect(parsed.textBold).toBe(false);
        expect(parsed.textItalic).toBe(true);
        expect(parsed.textUnderline).toBe(false);
    });

    it('encodes and parses independent layer offsets', () => {
        const encoded = appendFollowAlertParams('https://example.com/overlay/follow-alert/', {
            ...DEFAULT_FOLLOW_ALERT_URL,
            textOffset: { x: 20, y: 80 },
            avatarOffset: { x: 70, y: 25 },
            imageOffset: { x: 40, y: 40 },
            layoutOffset: { x: 20, y: 80 }
        });
        expect(encoded).toContain('tox=20');
        expect(encoded).toContain('toy=80');
        expect(encoded).toContain('aox=70');
        expect(encoded).toContain('aoy=25');
        expect(encoded).toContain('iox=40');
        expect(encoded).toContain('ioy=40');
        const parsed = parseFollowAlertUrlConfig(new URL(encoded).search);
        expect(parsed.textOffset).toEqual({ x: 20, y: 80 });
        expect(parsed.avatarOffset).toEqual({ x: 70, y: 25 });
        expect(parsed.imageOffset).toEqual({ x: 40, y: 40 });
    });

    it('migrates legacy ox/oy into textOffset', () => {
        const parsed = parseFollowAlertUrlConfig('?ox=15&oy=90');
        expect(parsed.textOffset.x).toBe(15);
        expect(parsed.textOffset.y).toBe(90);
        expect(parsed.avatarOffset.y).toBeLessThan(parsed.textOffset.y);
    });

    it('defaults announceChat to on when chat param is omitted', () => {
        const parsed = parseFollowAlertUrlConfig('');
        expect(parsed.announceChat).toBe(true);
        expect(parseFollowAlertUrlConfig('?chat=0').announceChat).toBe(false);
    });

    it('encodes announceChat off as chat=0 so it survives round-trip', () => {
        const encoded = appendFollowAlertParams('https://example.com/overlay/follow-alert/', {
            ...DEFAULT_FOLLOW_ALERT_URL,
            announceChat: false
        });
        expect(encoded).toContain('chat=0');
        expect(parseFollowAlertUrlConfig(new URL(encoded).search).announceChat).toBe(false);
    });

    describe('seguridad: URLs de imagen y colores', () => {
        it('rechaza esquemas peligrosos / no-https', () => {
            expect(isValidFollowImageUrl('javascript:alert(1)')).toBe(false);
            expect(isValidFollowImageUrl('data:image/png;base64,abc')).toBe(false);
            expect(isValidFollowImageUrl('http://cdn.example/a.png')).toBe(false);
            expect(isValidFollowImageUrl('ftp://cdn.example/a.png')).toBe(false);
            expect(isValidFollowImageUrl('https://cdn.example/a.png')).toBe(true);
        });

        it('normalizeImageUrls descarta entradas inseguras en params', () => {
            expect(
                normalizeImageUrls([
                    'javascript:alert(1)',
                    'http://insecure.example/x.png',
                    'https://ok.example/a.png',
                    'https://ok.example/a.png'
                ])
            ).toEqual(['https://ok.example/a.png']);
            const parsed = parseFollowAlertUrlConfig(
                '?mode=image&img=javascript:alert(1)&imgs=http://x/a.png|https://ok.example/b.png'
            );
            expect(parsed.imageUrls).toEqual(['https://ok.example/b.png']);
            expect(parsed.imageUrl).toBe('https://ok.example/b.png');
        });

        it('colores de overlay solo #rrggbb o auto', () => {
            expect(normalizeFollowOverlayColor('red) url(evil)')).toBe('auto');
            expect(normalizeFollowOverlayColor('#ff00aa')).toBe('#ff00aa');
            expect(normalizeFollowOverlayColor('auto')).toBe('auto');
        });

        it('avatar Twitch CDN no acepta hosts lookalike', () => {
            expect(
                isTwitchCdnAvatarUrl('https://static-cdn.jtvnw.net/jtv_user_pictures/x.png')
            ).toBe(true);
            expect(isTwitchCdnAvatarUrl('https://eviltwitch.tv/x.png')).toBe(false);
            expect(isTwitchCdnAvatarUrl('https://evilttvnw.net/x.png')).toBe(false);
            expect(isTwitchCdnAvatarUrl('https://evil.jtvnw.net.attacker.com/x.png')).toBe(false);
            expect(isTwitchCdnAvatarUrl('http://static-cdn.jtvnw.net/x.png')).toBe(false);
        });
    });
});
