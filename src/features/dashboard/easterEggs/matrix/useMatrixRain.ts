import { useEffect, useRef, type RefObject } from 'react';
import { CANVAS_LAYERS, KATAKANA } from './matrixConstants';

/** Canvas digital rain — `step` is read via ref so the loop is not restarted per dialog. */
export function useMatrixRain(
    canvasRef: RefObject<HTMLCanvasElement | null>,
    stepRef: RefObject<number>
) {
    const animRef = useRef<number | null>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d', { alpha: false });
        if (!ctx) return;

        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        resize();
        window.addEventListener('resize', resize);

        const allDrops: { layerIdx: number; x: number; y: number }[] = [];
        CANVAS_LAYERS.forEach((layer, layerIdx) => {
            for (let i = 0; i < layer.count; i++) {
                allDrops.push({
                    layerIdx,
                    x: Math.random() * canvas.width,
                    y: Math.random() * canvas.height * -1 - 100,
                });
            }
        });

        let lastTime = 0;
        const FPS_INTERVAL = 1000 / 25;

        const render = (time: number) => {
            animRef.current = requestAnimationFrame(render);
            if (time - lastTime < FPS_INTERVAL) return;
            lastTime = time;

            ctx.globalCompositeOperation = 'source-over';
            ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            const isRedPill = stepRef.current === 200;

            CANVAS_LAYERS.forEach((layer, layerIdx) => {
                ctx.font = `${layer.fontSize}px monospace`;
                ctx.globalAlpha = layer.isBg ? 0.3 : 1.0;

                allDrops.forEach(drop => {
                    if (drop.layerIdx !== layerIdx) return;

                    const char = KATAKANA[Math.floor(Math.random() * KATAKANA.length)];

                    ctx.fillStyle = isRedPill
                        ? (layer.isBg ? '#440000' : '#990000')
                        : layer.color;
                    ctx.fillText(char, drop.x, drop.y - layer.fontSize);

                    if (layer.headColor) {
                        ctx.fillStyle = isRedPill ? '#ffaaaa' : layer.headColor;
                    }
                    ctx.fillText(char, drop.x, drop.y);

                    drop.y += layer.fontSize * layer.speed * (isRedPill ? 4 : 1);

                    if (drop.y > canvas.height && Math.random() > 0.9) {
                        drop.y = Math.random() * -100;
                        drop.x = Math.random() * canvas.width;
                    }
                });
            });

            ctx.globalAlpha = 1.0;
        };

        animRef.current = requestAnimationFrame(render);

        return () => {
            if (animRef.current !== null) cancelAnimationFrame(animRef.current);
            window.removeEventListener('resize', resize);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps -- step via stepRef; mount once
    }, []);
}