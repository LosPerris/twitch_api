/** Fragmento i18n: overlay (en). */
export const overlay = {
overlay: {
        button: {
            title: 'Open overlay guide',
            aria: 'Open overlay guide',
            label: 'Overlay'
        },
        badge: {
            connected: 'Connected',
            noSignal: 'No signal',
            connecting: 'Connecting…',
            unauthorized: 'Invalid link'
        },
        shell: {
            content: 'Content',
            appearance: 'Appearance',
            test: 'Test',
            saved: 'Saved'
        },
        setupModal: {
            titlePrefix: 'Overlay ·',
            description: 'Paste this URL as a Browser Source in OBS or Streamlabs.',
            sizeCaption: 'Size',
            warning: 'The URL contains your secret token.',
            warningBold: 'Do not share it.',
            generating: 'Generating link…',
            copying: 'Copying…',
            copied: 'Copied!',
            copySrc: 'Copy URL',
            generateError: 'Could not generate the overlay URL',
            copySuccess: 'Overlay URL copied',
            copyError: 'Could not copy the URL'
        },
        guide: {
            obsTitle: 'Steps in OBS',
            obsSteps: {
                sourceTitle: 'New source',
                sourceDetail: 'Sources → Browser Source.',
                urlTitle: 'Paste URL',
                urlDetail: 'Copy with the button below and paste it into the source.',
                sizeTitle: 'Width and height',
                sizeDetail: (size: string): string =>
                    `Exactly ${size}, transparent background.`,
                refreshTitle: 'On scene active',
                refreshDetail:
                    'Check “Refresh browser when scene becomes active”.'
            },
            obsNote:
                'Color and size are set under Appearance in the panel. The overlay only displays; control it from the panel.',
            slTitle: 'Steps in Streamlabs',
            slSteps: {
                sourceTitle: 'New source',
                sourceDetail: 'Sources → Custom Widget or Browser Source.',
                urlTitle: 'Paste URL',
                urlDetail: 'Copy with the button below and paste it into the source.',
                sizeTitle: 'Width and height',
                sizeDetail: (size: string): string =>
                    `Exactly ${size}, no background color.`,
                refreshTitle: 'On scene show',
                refreshDetail: 'Enable auto-refresh if your plan allows it.'
            },
            slNote:
                'Color and size are set under Appearance in the panel. If it looks black, check size and transparent background.',
            tools: {
                trends: 'Trends',
                roulette: 'Roulette',
                questions: 'Questions',
                'bits-roulette': 'Bits',
                shoutout: 'Shoutout',
                'follow-alert': 'Follows',
                'subscribe-alert': 'Subs',
                'raid-alert': 'Raids',
                timers: 'Extensible'
            },
            sizes: {
                trends: (w: number, h: number): string =>
                    `${w} × ${h} px (top 10; full width if preferred)`,
                roulette: (w: number, h: number): string => `${w} × ${h} px`,
                questions: (w: number, h: number): string =>
                    `${w} × ${h} px (current question; full width if preferred)`,
                'bits-roulette': (w: number, h: number): string => `${w} × ${h} px`,
                shoutout: (w: number, h: number): string => `${w} × ${h} px`,
                'follow-alert': (w: number, h: number): string => `${w} × ${h} px`,
                'subscribe-alert': (w: number, h: number): string => `${w} × ${h} px`,
                'raid-alert': (w: number, h: number): string => `${w} × ${h} px`,
                timers: (w: number, h: number): string => `${w} × ${h} px`
            }
        },
        appearance: {
            title: 'On-stream appearance',
            badge: 'Overlay only',
            desc: 'Color and size are stored in the URL when you copy it. Re-copy the source under Overlay if you change these values.',
            colorLabel: 'Color',
            customColor: 'Custom color',
            preset: 'Preset',
            scaleLabel: 'Size',
            scaleSm: 'Small',
            scaleMd: 'Normal',
            scaleLg: 'Large',
            bitsRouletteTitle: 'Roulette appearance',
            bitsRouletteHint: 'Spin banner, prize card, confetti, and sound.',
            bitsMessageTitle: 'Message appearance',
            bitsMessageHint: 'Card style for the text on OBS.',
            bitsImageTitle: 'Image appearance',
            bitsImageHint: 'On-screen time, who cheered, and appear effect.'
        },
        questions: {
            now: 'Current question',
            waitingTitle: 'Listening',
            waitingHint: 'Viewers ask with !{keyword}',
            queue: '{count} in queue'
        },
        banners: {
            connecting: 'Connecting overlay…',
            waiting: 'Waiting for dashboard data…',
            unauthorized: 'Invalid or expired overlay link. Generate a new one from the dashboard.'
        },
        gate: {
            invalidLink: 'Invalid overlay link. Generate a new one from the dashboard.'
        },
        apps: {
            rouletteErrorTitle: 'Roulette Overlay',
            bitsRouletteErrorTitle: 'Bits Roulette Overlay',
            trendsErrorTitle: 'Trends Overlay',
            questionsErrorTitle: 'Questions Overlay',
            shoutoutErrorTitle: 'Shoutout Overlay',
            subscribeAlertErrorTitle: 'Subscriptions overlay',
            raidAlertErrorTitle: 'Raids overlay',
            followAlertErrorTitle: 'Follows Overlay',
            timersErrorTitle: 'Extensible Overlay'
        }
    }
};
