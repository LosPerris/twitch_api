/** CSS compartido preview overlay (Follow / Bits motion). */
export const OVERLAY_PREVIEW_MOTION_CSS = `
@keyframes ovPrevEnterFade { from { opacity: 0 } to { opacity: 1 } }
@keyframes ovPrevExitFade { from { opacity: 1 } to { opacity: 0 } }
@keyframes ovPrevEnterSlide { from { opacity: 0; transform: translateX(28px) } to { opacity: 1; transform: none } }
@keyframes ovPrevExitSlide { from { opacity: 1; transform: none } to { opacity: 0; transform: translateX(-28px) } }
@keyframes ovPrevEnterZoom { from { opacity: 0; transform: scale(0.92) } to { opacity: 1; transform: none } }
@keyframes ovPrevExitZoom { from { opacity: 1; transform: none } to { opacity: 0; transform: scale(0.94) } }
@keyframes ovPrevEnterPop { from { opacity: 0; transform: scale(0.84) } to { opacity: 1; transform: none } }
@keyframes ovPrevExitPop { from { opacity: 1; transform: none } to { opacity: 0; transform: scale(1.06) } }
.ov-prev-enter-fade { animation: ovPrevEnterFade var(--ov-prev-enter-ms, 420ms) ease-out both }
.ov-prev-exit-fade { animation: ovPrevExitFade var(--ov-prev-exit-ms, 400ms) ease-in both }
.ov-prev-enter-slide { animation: ovPrevEnterSlide var(--ov-prev-enter-ms, 420ms) cubic-bezier(0.22,1,0.36,1) both }
.ov-prev-exit-slide { animation: ovPrevExitSlide var(--ov-prev-exit-ms, 400ms) ease-in both }
.ov-prev-enter-zoom { animation: ovPrevEnterZoom var(--ov-prev-enter-ms, 420ms) cubic-bezier(0.22,1,0.36,1) both }
.ov-prev-exit-zoom { animation: ovPrevExitZoom var(--ov-prev-exit-ms, 400ms) ease-in both }
.ov-prev-enter-pop { animation: ovPrevEnterPop var(--ov-prev-enter-ms, 420ms) cubic-bezier(0.34,1.4,0.64,1) both }
.ov-prev-exit-pop { animation: ovPrevExitPop var(--ov-prev-exit-ms, 400ms) ease-in both }
@media (prefers-reduced-motion: reduce) {
  .ov-prev-enter-fade, .ov-prev-exit-fade, .ov-prev-enter-slide, .ov-prev-exit-slide,
  .ov-prev-enter-zoom, .ov-prev-exit-zoom, .ov-prev-enter-pop, .ov-prev-exit-pop { animation: none !important }
}
`;

/** Hold de preview acotado para no bloquear la UI si holdSec es alto. */
export function previewHoldMs(holdSec: number | undefined, fallback = 1600): number {
    const sec = Number(holdSec);
    if (!Number.isFinite(sec) || sec <= 0) return fallback;
    return Math.min(8000, Math.max(800, Math.round(sec * 1000)));
}
