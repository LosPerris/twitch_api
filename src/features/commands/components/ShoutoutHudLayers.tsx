import type { CSSProperties, PointerEvent as ReactPointerEvent, ReactNode } from 'react';
import type {
    ShoutoutAvatarSize,
    ShoutoutHudOffset
} from '@/features/overlay/lib/types';
import {
    hudOffsetStyle,
    type ShoutoutAvatarShape,
    type ShoutoutFontSize,
    avatarShapeClass,
    avatarSizeClass,
    previewAvatarSizeClass,
    boxArtSizeClass,
    fontSizeClasses,
    previewFontSizeClasses,
    clampHudOpacity,
    resolveOverlayHex,
    resolveChipBackground,
    resolveMessageBackground,
    hexWithAlpha,
    SHOUTOUT_COLOR_AUTO_FALLBACKS
} from '@/features/commands/lib/shoutoutOverlayPrefs';

export type ShoutoutHudLayerId = 'logo' | 'name' | 'message' | 'boxart';

export interface ShoutoutHudLayersProps {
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
    logoOffset: ShoutoutHudOffset;
    nameOffset: ShoutoutHudOffset;
    messageOffset: ShoutoutHudOffset;
    boxArtOffset: ShoutoutHudOffset;
    boxArtSize: ShoutoutAvatarSize;
    avatarSize: ShoutoutAvatarSize;
    avatarShape: ShoutoutAvatarShape;
    fontSize: ShoutoutFontSize;
    hudOpacity: number;
    /** Preview: logo de marca (object-contain). */
    avatarIsBrand?: boolean;
    /** Preview: permite arrastrar capas. */
    interactive?: boolean;
    draggingId?: ShoutoutHudLayerId | null;
    onLayerPointerDown?: (
        id: ShoutoutHudLayerId,
        event: ReactPointerEvent<HTMLDivElement>
    ) => void;
}

function layerShell(
    interactive: boolean,
    dragging: boolean,
    style: CSSProperties
): CSSProperties {
    return {
        ...style,
        touchAction: interactive ? 'none' : undefined,
        cursor: interactive ? (dragging ? 'grabbing' : 'grab') : undefined,
        zIndex: dragging ? 30 : 10,
        outline: dragging ? '2px solid rgba(255,255,255,0.55)' : undefined,
        outlineOffset: dragging ? 4 : undefined
    };
}

export function ShoutoutHudLayers({
    compact = false,
    accent,
    nameColor = 'auto',
    gameColor = 'auto',
    messageTextColor = 'auto',
    chipColor = 'auto',
    messageBgColor = 'auto',
    displayName,
    gameName,
    message,
    avatarUrl,
    boxArtUrl,
    showLogo,
    showGame,
    showBoxArt,
    showMessage,
    logoOffset,
    nameOffset,
    messageOffset,
    boxArtOffset,
    boxArtSize,
    avatarSize,
    avatarShape,
    fontSize,
    hudOpacity,
    avatarIsBrand = false,
    interactive = false,
    draggingId = null,
    onLayerPointerDown
}: ShoutoutHudLayersProps) {
    const fonts = compact ? previewFontSizeClasses(fontSize) : fontSizeClasses(fontSize);
    const chipBg = resolveChipBackground(chipColor, clampHudOpacity(hudOpacity));
    const nameHex = resolveOverlayHex(nameColor, SHOUTOUT_COLOR_AUTO_FALLBACKS.name);
    const gameHex = resolveOverlayHex(gameColor, SHOUTOUT_COLOR_AUTO_FALLBACKS.game);
    const gameResolved =
        gameColor === 'auto' || !gameColor ? hexWithAlpha(gameHex, 0.8) : gameHex;
    const msgTextHex = resolveOverlayHex(
        messageTextColor,
        SHOUTOUT_COLOR_AUTO_FALLBACKS.messageText
    );
    const msgBg = resolveMessageBackground(messageBgColor, accent);
    const shapeClass = avatarShapeClass(avatarShape);
    const sizeClass = compact
        ? previewAvatarSizeClass(avatarSize)
        : avatarSizeClass(avatarSize, 'hud');
    const avatarClass = avatarIsBrand
        ? `${sizeClass} ${shapeClass} ${compact ? 'border-[0.35cqw] p-[0.35cqw]' : 'border-2 p-1'} bg-[#1a1a22] object-contain shadow-lg`
        : `${sizeClass} ${shapeClass} ${compact ? 'border-[0.35cqw]' : 'border-2'} object-cover shadow-lg`;

    const showAvatar = showLogo && Boolean(avatarUrl);
    const showNameBlock = Boolean(displayName) || (showGame && Boolean(gameName));
    const showMsg = showMessage && Boolean(message?.trim());
    const showCover = showBoxArt && Boolean(boxArtUrl);
    const pe = interactive ? 'pointer-events-auto' : 'pointer-events-none';

    const layers: ReactNode[] = [];

    if (showAvatar) {
        layers.push(
            <div
                key="logo"
                data-hud-layer="logo"
                className={`absolute flex w-max select-none ${pe}`}
                style={layerShell(
                    interactive,
                    draggingId === 'logo',
                    hudOffsetStyle(logoOffset)
                )}
                onPointerDown={
                    interactive
                        ? (e) => onLayerPointerDown?.('logo', e)
                        : undefined
                }
            >
                <img
                    src={avatarUrl!}
                    alt=""
                    width={56}
                    height={56}
                    className={avatarClass}
                    style={{ borderColor: accent }}
                    referrerPolicy="no-referrer"
                    draggable={false}
                />
            </div>
        );
    }

    if (showNameBlock) {
        layers.push(
            <div
                key="name"
                data-hud-layer="name"
                className={`absolute w-max max-w-[78%] select-none ${pe}`}
                style={layerShell(
                    interactive,
                    draggingId === 'name',
                    hudOffsetStyle(nameOffset)
                )}
                onPointerDown={
                    interactive
                        ? (e) => onLayerPointerDown?.('name', e)
                        : undefined
                }
            >
                <div
                    className={`min-w-0 backdrop-blur-sm ${
                        compact
                            ? 'rounded-[1.2cqw] px-[1.4cqw] py-[0.85cqw]'
                            : 'rounded-xl px-3 py-2'
                    }`}
                    style={{ backgroundColor: chipBg }}
                >
                    {displayName ? (
                        <p
                            className={`truncate font-bold leading-tight drop-shadow ${fonts.name}`}
                            style={{ color: nameHex }}
                        >
                            {displayName}
                        </p>
                    ) : null}
                    {showGame && gameName ? (
                        <p
                            className={`mt-0.5 truncate ${fonts.game}`}
                            style={{ color: gameResolved }}
                        >
                            {gameName}
                        </p>
                    ) : null}
                </div>
            </div>
        );
    }

    if (showMsg) {
        layers.push(
            <div
                key="msg"
                data-hud-layer="message"
                className={`absolute w-max max-w-[78%] select-none ${pe}`}
                style={layerShell(
                    interactive,
                    draggingId === 'message',
                    hudOffsetStyle(messageOffset)
                )}
                onPointerDown={
                    interactive
                        ? (e) => onLayerPointerDown?.('message', e)
                        : undefined
                }
            >
                <p
                    className={`max-w-md rounded-lg font-semibold shadow ${fonts.message} ${
                        compact
                            ? 'rounded-[0.9cqw] px-[1.4cqw] py-[0.55cqw] leading-snug'
                            : 'px-3 py-1.5'
                    }`}
                    style={{ backgroundColor: msgBg, color: msgTextHex }}
                >
                    {message}
                </p>
            </div>
        );
    }

    if (showCover) {
        layers.push(
            <div
                key="boxart"
                data-hud-layer="boxart"
                className={`absolute w-max select-none ${pe}`}
                style={layerShell(
                    interactive,
                    draggingId === 'boxart',
                    hudOffsetStyle(boxArtOffset)
                )}
                onPointerDown={
                    interactive
                        ? (e) => onLayerPointerDown?.('boxart', e)
                        : undefined
                }
            >
                <img
                    src={boxArtUrl!}
                    alt=""
                    width={144}
                    height={192}
                    className={`${boxArtSizeClass(boxArtSize, compact)} rounded-md object-cover shadow-[0_8px_24px_rgba(0,0,0,0.55)] ring-1 ring-white/20`}
                    referrerPolicy="no-referrer"
                    draggable={false}
                />
            </div>
        );
    }

    return <>{layers}</>;
}
