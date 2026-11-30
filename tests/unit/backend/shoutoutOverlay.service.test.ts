jest.mock('../../../backend/src/core/database/cacheService', () => ({
    get: jest.fn(),
    setStrict: jest.fn(),
    setIfAbsent: jest.fn()
}));

jest.mock('../../../backend/src/core/overlay/overlayRealtime', () => ({
    broadcastOverlayState: jest.fn()
}));

jest.mock('../../../backend/src/features/twitch/twitch.service', () => ({
    getClips: jest.fn(),
    getUserInfo: jest.fn(),
    resolveTwitchGameInfo: jest.fn(),
    sanitizeTwitchBoxArtUrl: jest.fn((url: string) => url || '')
}));

jest.mock('../../../backend/src/features/twitch/twitchClipPlayback', () => ({
    resolveClipPlaybackUrl: jest.fn()
}));

jest.mock('../../../backend/src/core/utils/logger', () => ({
    logger: { info: jest.fn(), error: jest.fn(), warn: jest.fn(), debug: jest.fn() }
}));

import { get as cacheGet, setIfAbsent, setStrict } from '../../../backend/src/core/database/cacheService';
import { broadcastOverlayState } from '../../../backend/src/core/overlay/overlayRealtime';
import * as apiService from '../../../backend/src/features/twitch/twitch.service';
import { resolveClipPlaybackUrl } from '../../../backend/src/features/twitch/twitchClipPlayback';
import { publishShoutoutOverlay } from '../../../backend/src/features/commands/shoutoutOverlay.service';

describe('publishShoutoutOverlay', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('no llama Helix clips si enabled es false', async () => {
        (cacheGet as jest.Mock).mockResolvedValue({ enabled: false, clipMode: 'latest' });
        const result = await publishShoutoutOverlay({
            userId: 'u1',
            token: 'tok',
            touser: 'someone',
            gameName: 'Game'
        });
        expect(result).toBe('disabled');
        expect(apiService.getClips).not.toHaveBeenCalled();
        expect(broadcastOverlayState).not.toHaveBeenCalled();
    });

    it('no llama Helix clips si no hay estado', async () => {
        (cacheGet as jest.Mock).mockResolvedValue(null);
        const result = await publishShoutoutOverlay({
            userId: 'u1',
            token: 'tok',
            touser: 'someone',
            gameName: 'Game'
        });
        expect(result).toBe('disabled');
        expect(apiService.getClips).not.toHaveBeenCalled();
    });

    it('publica clip cuando enabled', async () => {
        (cacheGet as jest.Mock).mockResolvedValue({ enabled: true, clipMode: 'most_viewed' });
        (setIfAbsent as jest.Mock).mockResolvedValue('acquired');
        (apiService.getClips as jest.Mock).mockResolvedValue([
            {
                id: 'ClipOne',
                view_count: 10,
                created_at: '2024-01-01T00:00:00Z',
                duration: 15,
                broadcaster_name: 'Someone',
                game_id: '33214',
                thumbnail_url:
                    'https://clips-media-assets2.twitch.tv/AT-cm%7CClipOne-preview-480x272.jpg'
            }
        ]);
        (resolveClipPlaybackUrl as jest.Mock).mockResolvedValue(
            'https://d1example.cloudfront.net/nauth/x/720/index.mp4?sig=abc&token=%7B%7D'
        );
        (apiService.getUserInfo as jest.Mock).mockResolvedValue({
            login: 'someone',
            display_name: 'Someone',
            profile_image_url: 'https://static-cdn.jtvnw.net/jtv_user_pictures/x.png'
        });
        (apiService.resolveTwitchGameInfo as jest.Mock).mockResolvedValue({
            id: '33214',
            name: 'Fortnite',
            boxArtUrl: 'https://static-cdn.jtvnw.net/ttv-boxart/33214-144x192.jpg'
        });
        (setStrict as jest.Mock).mockResolvedValue(undefined);
        (broadcastOverlayState as jest.Mock).mockResolvedValue(undefined);

        const result = await publishShoutoutOverlay({
            userId: 'u1',
            token: 'tok',
            touser: 'Someone',
            gameName: 'Fortnite',
            gameId: '33214'
        });

        expect(result).toBe('published');
        expect(apiService.getClips).toHaveBeenCalledWith('someone', 20, 'tok');
        expect(apiService.resolveTwitchGameInfo).toHaveBeenCalledWith('33214', 'tok');
        expect(resolveClipPlaybackUrl).toHaveBeenCalledWith('ClipOne');
        expect(setStrict).toHaveBeenCalled();
        expect(broadcastOverlayState).toHaveBeenCalledWith(
            'u1',
            'shoutout',
            expect.objectContaining({
                enabled: true,
                lastShoutout: expect.objectContaining({
                    clipId: 'ClipOne',
                    videoUrl: expect.stringContaining('cloudfront.net'),
                    displayName: 'Someone',
                    avatarUrl: 'https://static-cdn.jtvnw.net/jtv_user_pictures/x.png',
                    gameId: '33214',
                    gameName: 'Fortnite',
                    boxArtUrl: 'https://static-cdn.jtvnw.net/ttv-boxart/33214-144x192.jpg'
                })
            })
        );
    });

    it('descarta avatar que no es CDN Twitch', async () => {
        (cacheGet as jest.Mock).mockResolvedValue({ enabled: true, clipMode: 'latest' });
        (setIfAbsent as jest.Mock).mockResolvedValue('acquired');
        (apiService.getClips as jest.Mock).mockResolvedValue([
            {
                id: 'ClipTwo',
                view_count: 1,
                created_at: '2024-01-01T00:00:00Z',
                duration: 10,
                broadcaster_name: 'x',
                thumbnail_url:
                    'https://clips-media-assets2.twitch.tv/AT-cm%7CClipTwo-preview-480x272.jpg'
            }
        ]);
        (resolveClipPlaybackUrl as jest.Mock).mockResolvedValue(
            'https://d1example.cloudfront.net/nauth/y/720/index.mp4?sig=s&token=t'
        );
        (apiService.getUserInfo as jest.Mock).mockResolvedValue({
            login: 'x',
            display_name: 'X',
            profile_image_url: 'https://evil.example/avatar.png'
        });
        (apiService.resolveTwitchGameInfo as jest.Mock).mockResolvedValue(null);
        (setStrict as jest.Mock).mockResolvedValue(undefined);
        (broadcastOverlayState as jest.Mock).mockResolvedValue(undefined);

        await publishShoutoutOverlay({
            userId: 'u1',
            token: 'tok',
            touser: 'x',
            gameName: 'Game'
        });

        const payload = (broadcastOverlayState as jest.Mock).mock.calls[0][2];
        expect(payload.lastShoutout.avatarUrl).toBeUndefined();
    });
});
