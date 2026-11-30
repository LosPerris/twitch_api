import type {
    ShoutoutAvatarSize,
    ShoutoutFontSize
} from '@/features/overlay/lib/types';
import {
    avatarShapeClass,
    avatarSizeClass,
    boxArtSizeClass,
    resolveOverlayHex,
    resolveChipBackground,
    resolveMessageBackground,
    hexWithAlpha,
    SHOUTOUT_COLOR_AUTO_FALLBACKS,
    type ShoutoutAvatarShape
} from '@/features/commands/lib/shoutoutOverlayPrefs';

export type ShoutoutFallbackStageProps = {
    compact?: boolean;
    accent: string;
    nameColor?: string;
    gameColor?: string;
    messageTextColor?: string;
    chipColor?: string;
    messageBgColor?: string;
    displayName: string;
    gameName?: string;
    message?: string;
    avatarUrl?: string | null;
    boxArtUrl?: string | null;
    showLogo: boolean;
    showGame: boolean;
    showBoxArt: boolean;
    showMessage: boolean;
    boxArtSize: ShoutoutAvatarSize;
    avatarSize: ShoutoutAvatarSize;
    avatarShape: ShoutoutAvatarShape;
    fontSize: ShoutoutFontSize;
    hudOpacity: number;
    avatarIsBrand?: boolean;
    className?: string;
};

function previewHeroAvatarClass(size: ShoutoutAvatarSize): string {
    switch (size) {
        case 'sm':
            return 'h-[16cqw] w-[16cqw]';
        case 'lg':
            return 'h-[28cqw] w-[28cqw]';
        case 'md':
        default:
            return 'h-[22cqw] w-[22cqw]';
    }
}

export function ShoutoutFallbackStage({
    compact = false,
    accent,
    nameColor,
    gameColor,
    messageTextColor,
    chipColor,
    messageBgColor,
    displayName,
    gameName,
    message,
    avatarUrl,
    boxArtUrl,
    showLogo,
    showGame,
    showBoxArt,
    showMessage,
    boxArtSize,
    avatarSize,
    avatarShape,
    fontSize,
    hudOpacity,
    avatarIsBrand = false,
    className = ''
}: ShoutoutFallbackStageProps) {
    const fonts = (() => {
        if (compact) {
            switch (fontSize) {
                case 'sm':
                    return {
                        name: 'text-[2.6cqw]',
                        game: 'text-[1.6cqw]',
                        message: 'text-[1.7cqw]'
                    };
                case 'lg':
                    return {
                        name: 'text-[4cqw]',
                        game: 'text-[2.2cqw]',
                        message: 'text-[2.3cqw]'
                    };
                case 'md':
                default:
                    return {
                        name: 'text-[3.2cqw]',
                        game: 'text-[1.85cqw]',
                        message: 'text-[2cqw]'
                    };
            }
        }
        switch (fontSize) {
            case 'sm':
                return { name: 'text-2xl', game: 'text-sm', message: 'text-base' };
            case 'lg':
                return { name: 'text-5xl', game: 'text-xl', message: 'text-2xl' };
            case 'md':
            default:
                return { name: 'text-4xl', game: 'text-lg', message: 'text-xl' };
        }
    })();
    const nameHex = resolveOverlayHex(nameColor, SHOUTOUT_COLOR_AUTO_FALLBACKS.name);
    const gameHex = resolveOverlayHex(gameColor, SHOUTOUT_COLOR_AUTO_FALLBACKS.game);
    const msgTextHex = resolveOverlayHex(
        messageTextColor,
        SHOUTOUT_COLOR_AUTO_FALLBACKS.messageText
    );
    const chipBg = resolveChipBackground(chipColor, hudOpacity);
    const msgBg = resolveMessageBackground(messageBgColor, accent);
    const shapeClass = avatarShapeClass(avatarShape);
    const avatarClass = compact
        ? previewHeroAvatarClass(avatarSize)
        : avatarSizeClass(avatarSize, 'fallback');
    const artClass = boxArtSizeClass(boxArtSize, compact);
    const showAvatar = showLogo && Boolean(avatarUrl);
    const showArt = showBoxArt && Boolean(boxArtUrl);
    const showGameChip = showGame && Boolean(gameName?.trim());
    const showMsg = showMessage && Boolean(message?.trim());

    return (
        <div
            className={`absolute inset-0 flex flex-col items-center justify-center overflow-hidden ${className}`}
            style={{
                background: `radial-gradient(ellipse 70% 55% at 50% 38%, ${hexWithAlpha(accent, 0.28)} 0%, transparent 62%), linear-gradient(165deg, #1a1a24 0%, #0a0a0f 55%, #050508 100%)`
            }}
        >
            <div
                className="pointer-events-none absolute left-1/2 top-[32%] h-[42%] w-[55%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
                style={{ backgroundColor: hexWithAlpha(accent, 0.35) }}
                aria-hidden
            />

            <div
                className={`relative z-[1] flex max-w-[92%] flex-col items-center ${
                    compact ? 'gap-[1.4cqw] px-[3cqw]' : 'gap-4 px-6'
                }`}
            >
                {showAvatar ? (
                    <div className="relative">
                        <div
                            className={`absolute inset-[-12%] ${shapeClass} blur-md`}
                            style={{ backgroundColor: hexWithAlpha(accent, 0.45) }}
                            aria-hidden
                        />
                        <img
                            src={avatarUrl!}
                            alt=""
                            className={`relative ${avatarClass} ${shapeClass} border-4 object-cover shadow-2xl ${
                                avatarIsBrand ? 'bg-[#1a1a22] object-contain p-2' : ''
                            }`}
                            style={{
                                borderColor: accent,
                                boxShadow: `0 12px 40px ${hexWithAlpha(accent, 0.35)}, 0 0 0 1px ${hexWithAlpha('#fff', 0.08)}`
                            }}
                            referrerPolicy="no-referrer"
                        />
                    </div>
                ) : null}

                <div className={`flex flex-col items-center text-center ${compact ? 'gap-[0.5cqw]' : 'gap-1.5'}`}>
                    <p
                        className={`${fonts.name} font-extrabold tracking-tight drop-shadow-md`}
                        style={{ color: nameHex }}
                    >
                        {displayName}
                    </p>
                    {showGameChip ? (
                        <span
                            className={`inline-flex items-center font-semibold ${fonts.game} ${
                                compact
                                    ? 'rounded-[0.7cqw] px-[1.2cqw] py-[0.35cqw]'
                                    : 'rounded-full px-3 py-1'
                            }`}
                            style={{
                                color: gameHex,
                                backgroundColor: chipBg,
                                boxShadow: `inset 0 0 0 1px ${hexWithAlpha(accent, 0.25)}`
                            }}
                        >
                            {gameName}
                        </span>
                    ) : null}
                </div>

                {showArt ? (
                    <img
                        src={boxArtUrl!}
                        alt=""
                        width={144}
                        height={192}
                        className={`${artClass} rounded-lg object-cover shadow-xl ring-1 ring-white/20`}
                        referrerPolicy="no-referrer"
                    />
                ) : null}

                {showMsg ? (
                    <p
                        className={`max-w-[min(100%,28rem)] text-center font-semibold leading-snug shadow-lg ${fonts.message} ${
                            compact
                                ? 'rounded-[1cqw] px-[2cqw] py-[1cqw]'
                                : 'rounded-2xl px-5 py-3'
                        }`}
                        style={{
                            color: msgTextHex,
                            backgroundColor: msgBg,
                            boxShadow: `0 10px 28px ${hexWithAlpha('#000', 0.45)}`
                        }}
                    >
                        {message}
                    </p>
                ) : null}
            </div>
        </div>
    );
}
