import {
    sanitizeTwitchBoxArtUrl
} from '../../../backend/src/features/twitch/twitchGameService';

describe('twitchGameService', () => {
    it('sanitizeTwitchBoxArtUrl solo acepta CDN Twitch de box art', () => {
        expect(
            sanitizeTwitchBoxArtUrl(
                'https://static-cdn.jtvnw.net/ttv-boxart/33214-144x192.jpg'
            )
        ).toContain('ttv-boxart/33214-144x192.jpg');
        expect(sanitizeTwitchBoxArtUrl('https://evil.example/ttv-boxart/x.jpg')).toBe('');
        expect(
            sanitizeTwitchBoxArtUrl('https://static-cdn.jtvnw.net/jtv_user_pictures/x.png')
        ).toBe('');
        expect(sanitizeTwitchBoxArtUrl('')).toBe('');
    });
});
