import {
    clipThumbnailToMp4Url,
    parseShoutoutClipMode,
    resolveShoutoutDurationMs,
    sanitizeShoutoutOverlaySettings,
    sanitizeTwitchClipId,
    sanitizeTwitchClipPlaybackUrl,
    sanitizeTwitchGameId,
    selectShoutoutClip,
    selectShoutoutClipWithVideo,
    SHOUTOUT_OVERLAY_MAX_MS,
    SHOUTOUT_OVERLAY_MIN_MS
} from '../../../backend/src/features/commands/shoutoutOverlay.logic';
import type { TwitchClip } from '../../../backend/src/types/twitch';

function clip(partial: Partial<TwitchClip> & { id: string }): TwitchClip {
    return {
        url: '',
        embed_url: '',
        broadcaster_id: '1',
        broadcaster_name: 'x',
        creator_id: '1',
        creator_name: 'x',
        video_id: '',
        game_id: '',
        language: 'es',
        title: 't',
        view_count: 0,
        created_at: '2024-01-01T00:00:00Z',
        thumbnail_url:
            'https://clips-media-assets2.twitch.tv/AT-cm%7Cabc123-preview-480x272.jpg',
        duration: 30,
        vod_offset: null,
        ...partial
    };
}

describe('shoutoutOverlay.logic', () => {
    it('parseShoutoutClipMode coerces invalid to most_viewed', () => {
        expect(parseShoutoutClipMode('latest')).toBe('latest');
        expect(parseShoutoutClipMode('random')).toBe('random');
        expect(parseShoutoutClipMode('nope')).toBe('most_viewed');
        expect(parseShoutoutClipMode(null)).toBe('most_viewed');
    });

    it('sanitizeTwitchClipId rejects unsafe ids', () => {
        expect(sanitizeTwitchClipId('CoolClip-abc_12')).toBe('CoolClip-abc_12');
        expect(sanitizeTwitchClipId('https://evil')).toBe('');
        expect(sanitizeTwitchClipId('a b')).toBe('');
    });

    it('sanitizeTwitchGameId solo dígitos (box art en CDN cliente)', () => {
        expect(sanitizeTwitchGameId('509658')).toBe('509658');
        expect(sanitizeTwitchGameId(' 33214 ')).toBe('33214');
        expect(sanitizeTwitchGameId('abc')).toBe('');
        expect(sanitizeTwitchGameId(null)).toBe('');
    });

    it('selectShoutoutClip picks most viewed', () => {
        const clips = [
            clip({ id: 'a', view_count: 10 }),
            clip({ id: 'b', view_count: 99 }),
            clip({ id: 'c', view_count: 5 })
        ];
        expect(selectShoutoutClip(clips, 'most_viewed')?.id).toBe('b');
    });

    it('selectShoutoutClip picks latest by created_at', () => {
        const clips = [
            clip({ id: 'old', created_at: '2023-01-01T00:00:00Z' }),
            clip({ id: 'new', created_at: '2025-06-01T00:00:00Z' }),
            clip({ id: 'mid', created_at: '2024-01-01T00:00:00Z' })
        ];
        expect(selectShoutoutClip(clips, 'latest')?.id).toBe('new');
    });

    it('selectShoutoutClip random usa el injector (Fisher-Yates j=0)', () => {
        const clips = [clip({ id: 'a' }), clip({ id: 'b' }), clip({ id: 'c' })];
        // j=0 siempre → [b, c, a]
        expect(selectShoutoutClip(clips, 'random', () => 0)?.id).toBe('b');
    });

    it('selectShoutoutClip empty list', () => {
        expect(selectShoutoutClip([], 'most_viewed')).toBeNull();
    });

    it('resolveShoutoutDurationMs clamps', () => {
        expect(resolveShoutoutDurationMs(1, 45)).toBe(SHOUTOUT_OVERLAY_MIN_MS);
        expect(resolveShoutoutDurationMs(120, 45)).toBe(SHOUTOUT_OVERLAY_MAX_MS);
        expect(resolveShoutoutDurationMs(20, 30)).toBe(20_000 + 1500);
        expect(resolveShoutoutDurationMs(40, 15)).toBe(15_000 + 1500);
    });

    it('clipThumbnailToMp4Url deriva MP4 del preview', () => {
        expect(
            clipThumbnailToMp4Url(
                'https://clips-media-assets2.twitch.tv/AT-cm%7Cabc123-preview-480x272.jpg'
            )
        ).toBe('https://clips-media-assets2.twitch.tv/AT-cm%7Cabc123.mp4');
    });

    it('selectShoutoutClipWithVideo salta clips sin MP4', () => {
        const clips = [
            clip({ id: 'bad', thumbnail_url: 'https://evil.example/x.jpg', view_count: 100 }),
            clip({
                id: 'good',
                view_count: 5,
                thumbnail_url:
                    'https://clips-media-assets2.twitch.tv/AT-cm%7Cok-preview-480x272.jpg'
            })
        ];
        const picked = selectShoutoutClipWithVideo(clips, 'most_viewed');
        expect(picked?.clip.id).toBe('good');
        expect(picked?.videoUrl).toContain('.mp4');
    });

    it('sanitizeTwitchClipPlaybackUrl acepta CloudFront firmado largo', () => {
        const token = encodeURIComponent(JSON.stringify({ exp: 1, foo: 'x'.repeat(800) }));
        const url = `https://d1ndex63qxojbr.cloudfront.net/nauth/x/landscape/avc/720/index.mp4?sig=abc&token=${token}`;
        expect(url.length).toBeGreaterThan(500);
        expect(sanitizeTwitchClipPlaybackUrl(url)).toContain('cloudfront.net');
    });

    it('sanitizeShoutoutOverlaySettings defaults y clamps nuevos campos', () => {
        const s = sanitizeShoutoutOverlaySettings({
            enabled: true,
            hudPosition: 'br',
            scalePercent: 200,
            exitDelaySec: -3,
            hudOpacity: 10,
            enterAnim: 'zoom',
            exitAnim: 'pop',
            animSpeed: 'fast',
            frameAlign: 'tr',
            frameStyle: 'bleed',
            avatarShape: 'square',
            showBoxArt: false,
            showProgress: false,
            shadow: false
        });
        expect(s.hudPosition).toBe('br');
        expect(s.scalePercent).toBe(100);
        expect(s.exitDelaySec).toBe(0);
        expect(s.hudOpacity).toBe(40);
        expect(s.enterAnim).toBe('zoom');
        expect(s.exitAnim).toBe('pop');
        expect(s.animSpeed).toBe('fast');
        expect(s.frameAlign).toBe('tr');
        expect(s.frameStyle).toBe('bleed');
        expect(s.avatarShape).toBe('square');
        expect(s.showBoxArt).toBe(false);
        expect(s.showProgress).toBe(false);
        expect(s.shadow).toBe(false);
        expect(sanitizeShoutoutOverlaySettings({ hudPosition: 'nope' }).hudPosition).toBe('tl');
        expect(sanitizeShoutoutOverlaySettings({ scalePercent: 55 }).scalePercent).toBe(55);
        expect(sanitizeShoutoutOverlaySettings({ exitDelaySec: 4 }).exitDelaySec).toBe(4);
        expect(sanitizeShoutoutOverlaySettings({ enterAnim: 'nope' }).enterAnim).toBe('slide');
        expect(sanitizeShoutoutOverlaySettings({}).showBoxArt).toBe(true);
        expect(sanitizeShoutoutOverlaySettings({}).animSpeed).toBe('normal');
        expect(sanitizeShoutoutOverlaySettings({}).frameAlign).toBe('center');
        expect(
            sanitizeShoutoutOverlaySettings({
                hudPosition: 'br',
                logoPosition: 'tl',
                messagePosition: 'mc'
            })
        ).toMatchObject({
            hudPosition: 'br',
            logoPosition: 'tl',
            namePosition: 'br',
            messagePosition: 'mc',
            logoOffset: { x: 12, y: 12 },
            nameOffset: { x: 88, y: 88 },
            messageOffset: { x: 50, y: 50 },
            boxArtOffset: { x: 88, y: 88 }
        });
        expect(
            sanitizeShoutoutOverlaySettings({
                logoOffset: { x: 33.3, y: 120 },
                boxArtOffset: { x: -5, y: 70 }
            })
        ).toMatchObject({
            logoOffset: { x: 33.3, y: 100 },
            boxArtOffset: { x: 0, y: 70 }
        });
    });
});
