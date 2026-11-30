jest.mock('../../../backend/src/core/database/cacheService', () => ({
    get: jest.fn().mockResolvedValue(null),
    set: jest.fn().mockResolvedValue(undefined)
}));

jest.mock('../../../backend/src/core/utils/logger', () => ({
    logger: { info: jest.fn(), error: jest.fn(), warn: jest.fn(), debug: jest.fn() }
}));

jest.mock('axios', () => ({
    __esModule: true,
    default: {
        post: jest.fn()
    }
}));

import axios from 'axios';
import { resolveClipPlaybackUrl } from '../../../backend/src/features/twitch/twitchClipPlayback';

describe('resolveClipPlaybackUrl', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('arma URL firmada CloudFront desde GQL', async () => {
        (axios.post as jest.Mock).mockResolvedValue({
            status: 200,
            data: {
                data: {
                    clip: {
                        playbackAccessToken: { signature: 'sig123', value: '{"exp":1}' },
                        videoQualities: [
                            {
                                quality: '1080',
                                sourceURL:
                                    'https://d1ndex63qxojbr.cloudfront.net/nauth/x/landscape/avc/1080/index.mp4'
                            },
                            {
                                quality: '720',
                                sourceURL:
                                    'https://d1ndex63qxojbr.cloudfront.net/nauth/x/landscape/avc/720/index.mp4'
                            }
                        ]
                    }
                }
            }
        });

        const url = await resolveClipPlaybackUrl('AgreeableHealthyJamChocolateRain-lPza8tOsTAVOfQiB');
        expect(url).toContain('cloudfront.net');
        expect(url).toContain('/720/index.mp4');
        expect(url).toContain('sig=sig123');
        expect(url).toContain('token=');
        expect(url!.length).toBeGreaterThan(100);
    });

    it('devuelve null si el clip no existe', async () => {
        (axios.post as jest.Mock).mockResolvedValue({
            status: 200,
            data: { data: { clip: null } }
        });
        await expect(resolveClipPlaybackUrl('nope')).resolves.toBeNull();
    });
});
