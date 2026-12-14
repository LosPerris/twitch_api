import { useEffect, useState } from 'react';

type Drop = {
    id: string;
    url: string;
    left: number;
    delay: number;
    duration: number;
    size: number;
};

type TimersEmoteRainProps = {
    urls: string[];
    token: number;
};

export const TIMERS_EMOTE_RAIN_CSS = `
@keyframes timersEmoteFall {
    0% { transform: translateY(-12px); opacity: 0; }
    12% { opacity: 1; }
    100% { transform: translateY(120px); opacity: 0; }
}
.timers-emote-drop {
    position: absolute;
    top: 0;
    object-fit: contain;
    animation-name: timersEmoteFall;
    animation-timing-function: ease-in;
    animation-fill-mode: forwards;
}
`;

export function TimersEmoteRain({ urls, token }: TimersEmoteRainProps) {
    const [drops, setDrops] = useState<Drop[]>([]);

    useEffect(() => {
        if (!token || urls.length === 0) return;
        const count = Math.min(12, Math.max(8, urls.length));
        const next = Array.from({ length: count }, (_, index) => ({
            id: `${token}-${index}`,
            url: urls[Math.floor(Math.random() * urls.length)] || urls[0]!,
            left: 4 + Math.random() * 88,
            delay: Math.random() * 0.28,
            duration: 1.05 + Math.random() * 0.45,
            size: 22 + Math.random() * 16
        }));
        setDrops(next);
        const clear = window.setTimeout(() => setDrops([]), 1700);
        return () => window.clearTimeout(clear);
    }, [token, urls]);

    if (drops.length === 0) return null;

    return (
        <div className="pointer-events-none absolute inset-x-[-30%] -top-2 bottom-0 z-20 overflow-hidden">
            {drops.map((drop) => (
                <img
                    key={drop.id}
                    src={drop.url}
                    alt=""
                    className="timers-emote-drop"
                    style={{
                        left: `${drop.left}%`,
                        width: drop.size,
                        height: drop.size,
                        animationDelay: `${drop.delay}s`,
                        animationDuration: `${drop.duration}s`
                    }}
                />
            ))}
        </div>
    );
}
