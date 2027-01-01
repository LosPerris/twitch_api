/** Fragmento i18n: commands (en). */
export const commands = {
commands: {
        config: {
            follow: {
                title: '!followage Command',
                desc: 'Shows how long someone has been following you',
                info: 'Chat asks how long someone has followed and the bot replies with the real time. If they do not follow you, the bot says so.',
                templatePlaceholder: 'Ex: {user} has been suffering for {time}.',
                templateVars: 'Available variables: {user}, {time}, {channel}',
            },
            watchtime: {
                title: '!watchtime Command',
                desc: 'Shows how long someone has been watching the stream',
                info: 'Chat asks how long someone has been watching. It only answers if StreamElements loyalty points are on; otherwise the bot returns an error.',
                templatePlaceholder: 'Ex: {user} has been watching for {time}.',
                templateVars: 'Available variables: {user}, {time}, {channel}',
            },
            clip: {
                title: '!clip Command',
                desc: 'Allows creating clips from chat',
                info: 'Someone with permission types !clip while you are live and the bot posts the clip link. !clip hello sets the title; !clip hello 15 also keeps only the last 15 seconds (from 5 to 60). Wizebot and Fossabot already have !clip, so you do not need this command there.',
                durationLabel: 'Seconds',
                durationHint: 'From 5 to 60. In chat, !clip hello 15 works too.',
                durationPresets: {
                    '5': '5 s',
                    '15': '15 s',
                    '30': '30 s',
                    custom: 'Custom'
                },
                templatePlaceholder: 'Ex: Look at this clip from {user}! 👉 {url}',
                templateVars: 'Available variables: {user}, {url}',
            },
            shoutout: {
                title: '!so Command',
                desc: 'Shoutout another streamer',
                info: 'Chat names a channel and the bot replies with the game and the link. If the shoutout overlay is on, the same command also shows it in OBS.',
                templatePlaceholder: 'Ex: Drop a follow to {user}, playing {game} 👉 {url}',
                templateVars: 'Available variables: {user}, {game}, {url}',
            },
            magic8: {
                title: '!8ball Command',
                desc: 'Command for your viewers to ask the AI',
                info: 'Chat asks a question and the bot answers at random, using the personality you pick. It does not look up real data: it is a game.',
                extraSelectors: {
                    mood: {
                        label: 'Personality',
                        options: {
                            classic: 'Classic',
                            sarcastic: 'Sarcastic',
                            toxic: 'Toxic',
                            helpful: 'Helpful'
                        }
                    }
                }
            },
            russian: {
                title: '!roulette Command',
                desc: 'Russian Roulette game for chat',
                info: 'Whoever types the command pulls the trigger once and can survive or not. Hardcore makes a miss more likely.',
                extraSelectors: {
                    hardcore: {
                        label: 'Hardcore Mode',
                        options: {
                            false: 'Disabled',
                            true: 'Enabled (60s timeout)'
                        }
                    }
                }
            },
            duel: {
                title: '!duel Command',
                desc: '1vs1 narrated duel (Nightbot: 3 messages)',
                info: 'Two viewers face off and the bot picks a winner at random. On Nightbot the story is 3 messages; on other bots, one line.',
            },
            slots: {
                title: '!slots command',
                desc: 'Slot machine for chat',
                info: 'Chat spins and the bot shows whether they won. On Nightbot the reels come in 3 messages; on other bots, only the final result.',
            }
        },
        generator: {
            variables: 'Available variables:',
            insertVar: 'Insert {var} into the message',
            botSelect: 'Select Bot',
            langSelect: 'Language',
            langOptions: {
                es: 'Español',
                en: 'English',
                pt: 'Português',
            },
            responseCustom: 'Custom',
            responseDefault: 'Default',
            customMsg: 'Custom Message',
            copyFormat: 'Mode',
            formatFull: 'Full Command',
            formatUrl: 'URL Only',
            ariaGenerated: 'Generated command',
            btnCopied: 'Copied!',
            btnCopy: 'Copy',
            btnCopying: 'Copying…',
            stepConfig: 'Choose your bot and the reply',
            stepConfigHint: 'the language the chat answers in, and whether you copy the full command or only the link',
            stepConfigHintShort: 'which bot posts it, and whether you copy the full command or only the link',
            stepCustom: 'Write the message',
            stepCustomHint: 'variables are replaced with the name, the game or the link when someone uses the command',
            stepDuration: 'Choose the seconds',
            stepDurationHint: 'from 5 to 60, the last seconds of the live stream',
            stepCustomDuration: 'Write the message and the seconds',
            stepCustomDurationHint: 'the text on the left and the length on the right',
            stepCopy: 'Copy the command',
            stepCopyHint: 'paste it into your bot so chat can use it',
            toasts: {
                noCommand: 'Could not generate',
                copied: 'Command copied',
                copyError: 'Error copying',
                apiError: 'Connection error',
            },
        },
        views: {
            errors: {
                missingFields: 'Missing required fields',
            },
            followage: {
                testTitle: 'Test Followage',
                testDesc: 'Check how long someone has been following',
                testTooltip: 'Checks how long someone has followed, without pasting the command into your bot. The reply is what chat would see.',
                channelLabel: 'Channel',
                channelPlaceholder: 'Channel',
                userLabel: 'User',
                userPlaceholder: 'User',
            },
            watchtime: {
                testTitle: 'Test Watchtime',
                testDesc: 'Check how long someone has been watching the stream',
                testTooltip: 'Checks a viewer’s watchtime. It only answers if the channel has StreamElements loyalty points turned on.',
                channelLabel: 'Channel',
                channelPlaceholder: 'Channel',
                userLabel: 'User',
                userPlaceholder: 'User',
                disclaimerTitle: 'Requires StreamElements',
                disclaimerWhat: 'What is watchtime?',
                disclaimerSubtitle: 'How does watchtime work?',
                disclaimerText: 'This command gets the time a user has been watching your channel using the public StreamElements API. It does not use native Twitch data.',
                disclaimerStep1: '⚠️ It only works if the channel has the Loyalty/Points system enabled on StreamElements (streamelements.com). If the channel is not registered there, the command will return an error.',
                disclaimerStep2: '💡 To enable it, the streamer must go to StreamElements › Loyalty and enable the points system. Once active, the bot will start tracking time automatically.',
            },
            shoutout: {
                testTitle: 'Test Shoutout',
                testDesc: 'Give a shoutout to another channel',
                testTooltip: 'Shows the shoutout message as chat would see it. It does not move the overlay — use Test in the overlay appearance for that.',
                channelLabel: 'Source channel',
                channelPlaceholder: 'Your channel',
                userLabel: 'Target channel',
                userPlaceholder: 'User to shoutout',
                overlay: {
                    title: 'Clip overlay',
                    homeDesc: 'Configure how shoutouts look in OBS when !so runs.',
                    openConfig: 'Appearance',
                    configTitle: 'Overlay settings',
                    configDesc: 'Clip, style, animation, and OBS test.',
                    back: 'Back',
                    saving: 'Saving…',
                    desc: 'When !so runs, show a clip of that channel in OBS if enabled.',
                    enabled: 'Enable overlay',
                    clipMode: 'Clip mode',
                    volume: 'Volume',
                    maxDuration: 'Max duration',
                    fallback: 'If no clips',
                    fallbackModes: {
                        avatar: 'Show avatar',
                        none: 'Show nothing'
                    },
                    sectionClip: 'Clip',
                    sectionClipDesc: 'How the video is picked and how long it stays on screen.',
                    sectionStyle: 'Style',
                    sectionStyleDesc: 'What appears on the clip and how it enters/exits.',
                    sectionPresets: 'Preset',
                    sectionMessage: 'Message',
                    elements: 'Elements',
                    toggleOn: 'On',
                    toggleOff: 'Off',
                    showLogo: 'Logo',
                    showGame: 'Game',
                    showBoxArt: 'Cover',
                    showMessage: 'Message',
                    visualPreset: 'Visual preset',
                    visualPresets: {
                        minimal: 'Minimal',
                        bold: 'Bold',
                        soft: 'Soft'
                    },
                    sectionHud: 'HUD',
                    sectionFrame: 'Frame',
                    sectionFrameDesc:
                        'Where the clip sits in OBS, whether it has a frame/shadow, and how large it looks.',
                    sectionMotion: 'Motion',
                    sectionPositions: 'Positions',
                    sectionPositionsDesc:
                        'Drag logo, name, message, and cover separately. Soft snap only when very close to edges or center.',
                    logoPosition: 'Logo / avatar',
                    namePosition: 'Name and game',
                    messagePosition: 'Message',
                    boxArtPosition: 'Game cover',
                    boxArtSize: 'Cover size',
                    alignAllPositions: 'Align logo + name + message',
                    resetPositions: 'Reset positions',
                    avatarSize: 'Avatar size',
                    avatarSizes: { sm: 'S', md: 'M', lg: 'L' },
                    avatarShape: 'Avatar shape',
                    avatarShapes: {
                        circle: 'Circle',
                        rounded: 'Rounded',
                        square: 'Square'
                    },
                    fontSize: 'Text size',
                    fontSizes: { sm: 'S', md: 'M', lg: 'L' },
                    hudOpacity: 'HUD opacity',
                    frameAlign: 'On-screen position',
                    frameAligns: {
                        center: 'Center',
                        tl: '↖',
                        tr: '↗',
                        bl: '↙',
                        br: '↘'
                    },
                    frameStyle: 'Frame style',
                    frameStyles: { card: 'Card', bleed: 'Full-bleed' },
                    cornerRadius: 'Corners',
                    cornerRadii: { none: 'None', sm: 'S', md: 'M', lg: 'L' },
                    shadow: 'Frame shadow',
                    shadowOn: 'Shadow on',
                    shadowOff: 'No shadow',
                    shadowHint:
                        'Only affects the clip frame (Card): adds depth behind it. Ignored in Full-bleed.',
                    animSpeed: 'Speed',
                    animSpeeds: { slow: 'Slow', normal: 'Normal', fast: 'Fast' },
                    showProgress: 'Progress bar',
                    progressOn: 'Bar visible',
                    progressOff: 'No bar',
                    progressHint: 'Bottom line that fills while the shoutout stays on screen.',
                    message: 'Message',
                    messageVars: 'Variables:',
                    messageTemplates: {
                        follow: 'Follow',
                        game: 'Game',
                        raid: 'Raid',
                        hype: 'Hype',
                        custom: 'Custom'
                    },
                    hudPosition: 'HUD position',
                    hudPositions: {
                        tl: '↖',
                        tc: '↑',
                        tr: '↗',
                        ml: '←',
                        mc: '·',
                        mr: '→',
                        bl: '↙',
                        bc: '↓',
                        br: '↘'
                    },
                    scale: 'Scale',
                    sectionColors: 'Colors',
                    sectionColorsDesc:
                        'Accent, text, and backgrounds separately. Auto uses defaults.',
                    accent: 'Accent (border / bar)',
                    nameColor: 'Name text',
                    gameColor: 'Game text',
                    messageTextColor: 'Message text',
                    chipColor: 'Name background',
                    messageBgColor: 'Message background',
                    accentAuto: 'Auto',
                    enterAnim: 'Entrance',
                    exitAnim: 'Exit',
                    exitDelay: 'Hold before exit',
                    exitDelayHint: 'Extra seconds of hold before the exit animation.',
                    anims: {
                        fade: 'Fade',
                        slide: 'Slide',
                        zoom: 'Zoom',
                        pop: 'Pop'
                    },
                    previewTitle: 'Preview',
                    previewHint: 'Simulates clip, HUD, and animations. Size in OBS may vary.',
                    previewReplay: 'Replay animation',
                    previewPause: 'Pause',
                    previewPlay: 'Resume',
                    previewClipSample: 'Sample clip',
                    previewModeClip: 'Clip',
                    previewModeFallback: 'No clips',
                    previewFallbackAvatar: 'Fallback: full-screen avatar',
                    previewFallbackNone: 'No clips → show nothing',
                    hint: 'Copy the overlay URL into OBS. Clips only appear when the overlay is enabled and a !so fires.',
                    modes: {
                        most_viewed: 'Most viewed',
                        latest: 'Latest',
                        random: 'Random'
                    },
                    testTitle: 'Test in OBS',
                    testHint:
                        'With the Browser Source open, test the clip here. This is not the command test — this button only pushes the overlay to OBS.',
                    testUserPlaceholder: 'e.g. pokimane',
                    testChannelHint:
                        'Type a real Twitch channel login. Do not use the example text from the field.',
                    testBtn: 'Test overlay',
                    testing: 'Testing…',
                    testOk: 'Clip sent to the overlay. Check OBS.',
                    testError: 'Could not test the overlay',
                    testDisabled: 'Enable the overlay before testing',
                    testMissingUser: 'Enter a real Twitch channel login'
                }
            },
        },
        apiTest: {
            btnTest: 'Test',
            btnTesting: 'Testing...',
            httpError: (status: number): string => `HTTP error ${status}.`,
            docsErrors: 'See error help',
            docsLimits: 'See rate limits',
            hidesIn: 'hides in {s}s',
            chatEmpty: 'The reply shows up here, like in chat',
            chatNow: 'now',
        },
    }
};
