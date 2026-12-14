import {
    useCallback,
    useEffect,
    useId,
    useLayoutEffect,
    useRef,
    useState,
    type PointerEvent as ReactPointerEvent
} from 'react';
import { createPortal } from 'react-dom';
import { toolConfigInput } from '@/core/utils/tw';

type Hsv = { h: number; s: number; v: number };

function clamp(n: number, min: number, max: number): number {
    return Math.min(max, Math.max(min, n));
}

function normalizeHex(raw: string, fallback = '#9146ff'): string {
    const v = raw.trim();
    if (/^#[0-9a-fA-F]{6}$/.test(v)) return v.toLowerCase();
    if (/^#[0-9a-fA-F]{3}$/.test(v)) {
        const r = v[1]!;
        const g = v[2]!;
        const b = v[3]!;
        return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
    }
    if (/^[0-9a-fA-F]{6}$/.test(v)) return `#${v.toLowerCase()}`;
    return fallback.toLowerCase();
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
    const h = normalizeHex(hex).slice(1);
    return {
        r: parseInt(h.slice(0, 2), 16),
        g: parseInt(h.slice(2, 4), 16),
        b: parseInt(h.slice(4, 6), 16)
    };
}

function rgbToHex(r: number, g: number, b: number): string {
    const to = (n: number) =>
        clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
    return `#${to(r)}${to(g)}${to(b)}`;
}

function rgbToHsv(r: number, g: number, b: number): Hsv {
    const rn = r / 255;
    const gn = g / 255;
    const bn = b / 255;
    const max = Math.max(rn, gn, bn);
    const min = Math.min(rn, gn, bn);
    const d = max - min;
    let h = 0;
    if (d !== 0) {
        if (max === rn) h = ((gn - bn) / d) % 6;
        else if (max === gn) h = (bn - rn) / d + 2;
        else h = (rn - gn) / d + 4;
        h *= 60;
        if (h < 0) h += 360;
    }
    const s = max === 0 ? 0 : d / max;
    return { h, s, v: max };
}

function hsvToRgb(h: number, s: number, v: number): { r: number; g: number; b: number } {
    const c = v * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = v - c;
    let rp = 0;
    let gp = 0;
    let bp = 0;
    if (h < 60) [rp, gp, bp] = [c, x, 0];
    else if (h < 120) [rp, gp, bp] = [x, c, 0];
    else if (h < 180) [rp, gp, bp] = [0, c, x];
    else if (h < 240) [rp, gp, bp] = [0, x, c];
    else if (h < 300) [rp, gp, bp] = [x, 0, c];
    else [rp, gp, bp] = [c, 0, x];
    return {
        r: (rp + m) * 255,
        g: (gp + m) * 255,
        b: (bp + m) * 255
    };
}

function hexToHsv(hex: string): Hsv {
    const { r, g, b } = hexToRgb(hex);
    return rgbToHsv(r, g, b);
}

function hsvToHex(hsv: Hsv): string {
    const { r, g, b } = hsvToRgb(hsv.h, hsv.s, hsv.v);
    return rgbToHex(r, g, b);
}

function hueToHex(h: number): string {
    return hsvToHex({ h, s: 1, v: 1 });
}

const PANEL_W = 248;
const PANEL_GAP = 8;

const QUICK_SWATCHES = [
    '#9146ff',
    '#00ff66',
    '#ef4444',
    '#00f0ff',
    '#f59e0b',
    '#ffffff',
    '#ec4899',
    '#3b82f6'
] as const;

export type ColorPickerProps = {
    value: string;
    onChange: (hex: string) => void;
    disabled?: boolean;
    'aria-label'?: string;
    className?: string;
    size?: 'sm' | 'md';
};

export function ColorPicker({
    value,
    onChange,
    disabled = false,
    'aria-label': ariaLabel = 'Color',
    className = '',
    size = 'md'
}: ColorPickerProps) {
    const panelId = useId();
    const btnRef = useRef<HTMLButtonElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const svRef = useRef<HTMLDivElement>(null);
    const hueRef = useRef<HTMLDivElement>(null);
    const [open, setOpen] = useState(false);
    const [panelPos, setPanelPos] = useState<{ top: number; left: number } | null>(null);
    const hex = normalizeHex(value);
    const [hsv, setHsv] = useState<Hsv>(() => hexToHsv(hex));
    const [hexDraft, setHexDraft] = useState(hex);
    const dragKind = useRef<'sv' | 'hue' | null>(null);
    const hsvRef = useRef(hsv);
    hsvRef.current = hsv;

    useEffect(() => {
        if (dragKind.current) return;
        const next = normalizeHex(value);
        setHsv(hexToHsv(next));
        setHexDraft(next);
    }, [value]);

    const commit = useCallback(
        (next: Hsv) => {
            setHsv(next);
            const out = hsvToHex(next);
            setHexDraft(out);
            onChange(out);
        },
        [onChange]
    );

    const placePanel = useCallback(() => {
        const btn = btnRef.current;
        if (!btn || typeof window === 'undefined') return;
        const rect = btn.getBoundingClientRect();
        const approxH = 280;
        let left = rect.left;
        if (left + PANEL_W > window.innerWidth - 8) {
            left = Math.max(8, rect.right - PANEL_W);
        }
        let top = rect.bottom + PANEL_GAP;
        if (top + approxH > window.innerHeight - 8) {
            top = Math.max(8, rect.top - approxH - PANEL_GAP);
        }
        setPanelPos({ top, left });
    }, []);

    useLayoutEffect(() => {
        if (!open) {
            setPanelPos(null);
            return;
        }
        placePanel();
        const onWin = () => placePanel();
        window.addEventListener('resize', onWin);
        window.addEventListener('scroll', onWin, true);
        return () => {
            window.removeEventListener('resize', onWin);
            window.removeEventListener('scroll', onWin, true);
        };
    }, [open, placePanel]);

    useEffect(() => {
        if (!open) return;
        const onDoc = (e: MouseEvent) => {
            const t = e.target as Node;
            if (btnRef.current?.contains(t)) return;
            if (panelRef.current?.contains(t)) return;
            setOpen(false);
        };
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setOpen(false);
        };
        document.addEventListener('mousedown', onDoc);
        document.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('mousedown', onDoc);
            document.removeEventListener('keydown', onKey);
        };
    }, [open]);

    const pointSv = (clientX: number, clientY: number) => {
        const box = svRef.current?.getBoundingClientRect();
        if (!box || box.width < 1 || box.height < 1) return;
        const s = clamp((clientX - box.left) / box.width, 0, 1);
        const v = clamp(1 - (clientY - box.top) / box.height, 0, 1);
        commit({ ...hsvRef.current, s, v });
    };

    const pointHue = (clientX: number) => {
        const box = hueRef.current?.getBoundingClientRect();
        if (!box || box.width < 1) return;
        const h = clamp(((clientX - box.left) / box.width) * 360, 0, 359.99);
        commit({ ...hsvRef.current, h });
    };

    const onSvPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
        if (disabled) return;
        e.preventDefault();
        dragKind.current = 'sv';
        e.currentTarget.setPointerCapture(e.pointerId);
        pointSv(e.clientX, e.clientY);
    };

    const onHuePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
        if (disabled) return;
        e.preventDefault();
        dragKind.current = 'hue';
        e.currentTarget.setPointerCapture(e.pointerId);
        pointHue(e.clientX);
    };

    const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
        if (!dragKind.current) return;
        if (dragKind.current === 'sv') pointSv(e.clientX, e.clientY);
        else pointHue(e.clientX);
    };

    const onPointerUp = () => {
        dragKind.current = null;
    };

    const swatchSize = size === 'sm' ? 'size-5' : 'size-8';

    const panel =
        open && panelPos && typeof document !== 'undefined'
            ? createPortal(
                  <div
                      ref={panelRef}
                      id={panelId}
                      role="dialog"
                      aria-label={ariaLabel}
                      className="fixed z-[80] rounded-xl border border-border-subtle bg-bg-secondary p-3 shadow-xl shadow-black/50"
                      style={{
                          top: panelPos.top,
                          left: panelPos.left,
                          width: PANEL_W
                      }}
                  >
                      <div
                          ref={svRef}
                          className="relative h-36 w-full cursor-crosshair touch-none overflow-hidden rounded-lg"
                          style={{
                              backgroundColor: hueToHex(hsv.h),
                              backgroundImage:
                                  'linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent)'
                          }}
                          onPointerDown={onSvPointerDown}
                          onPointerMove={onPointerMove}
                          onPointerUp={onPointerUp}
                          onPointerCancel={onPointerUp}
                      >
                          <span
                              className="pointer-events-none absolute size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow"
                              style={{
                                  left: `${hsv.s * 100}%`,
                                  top: `${(1 - hsv.v) * 100}%`,
                                  backgroundColor: hex
                              }}
                          />
                      </div>

                      <div
                          ref={hueRef}
                          className="relative mt-2.5 h-3 w-full cursor-ew-resize touch-none overflow-hidden rounded-full"
                          style={{
                              background:
                                  'linear-gradient(to right, #f00 0%, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00 100%)'
                          }}
                          onPointerDown={onHuePointerDown}
                          onPointerMove={onPointerMove}
                          onPointerUp={onPointerUp}
                          onPointerCancel={onPointerUp}
                      >
                          <span
                              className="pointer-events-none absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow"
                              style={{
                                  left: `${(hsv.h / 360) * 100}%`,
                                  backgroundColor: hueToHex(hsv.h)
                              }}
                          />
                      </div>

                      <div className="mt-2.5 flex items-center gap-2">
                          <span
                              className="size-8 shrink-0 rounded-lg border border-border-subtle"
                              style={{ backgroundColor: hex }}
                              aria-hidden
                          />
                          <input
                              type="text"
                              value={hexDraft.toUpperCase()}
                              spellCheck={false}
                              aria-label="HEX"
                              className={`${toolConfigInput} min-w-0 flex-1 font-mono uppercase`}
                              onChange={(e) => {
                                  const raw = e.target.value;
                                  setHexDraft(raw.startsWith('#') ? raw : `#${raw}`);
                              }}
                              onBlur={() => {
                                  const next = normalizeHex(hexDraft, hex);
                                  setHexDraft(next);
                                  setHsv(hexToHsv(next));
                                  onChange(next);
                              }}
                              onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                      (e.target as HTMLInputElement).blur();
                                  }
                              }}
                          />
                      </div>

                      <div className="mt-2.5 grid grid-cols-8 gap-1">
                          {QUICK_SWATCHES.map((swatch) => (
                              <button
                                  key={swatch}
                                  type="button"
                                  title={swatch}
                                  aria-label={swatch}
                                  onClick={() => {
                                      const next = normalizeHex(swatch);
                                      setHsv(hexToHsv(next));
                                      setHexDraft(next);
                                      onChange(next);
                                  }}
                                  className={`size-5 rounded-md border transition ${
                                      hex === swatch
                                          ? 'border-white/70 ring-1 ring-primary/50'
                                          : 'border-white/15 hover:border-white/40'
                                  }`}
                                  style={{ backgroundColor: swatch }}
                              />
                          ))}
                      </div>
                  </div>,
                  document.body
              )
            : null;

    return (
        <div className={`inline-flex ${className}`}>
            <button
                ref={btnRef}
                type="button"
                disabled={disabled}
                aria-label={ariaLabel}
                aria-expanded={open}
                aria-controls={open ? panelId : undefined}
                onClick={() => !disabled && setOpen((v) => !v)}
                className={`${swatchSize} shrink-0 rounded-lg border border-border-subtle p-0.5 transition hover:border-border-strong disabled:cursor-not-allowed disabled:opacity-50`}
            >
                <span
                    className="block size-full rounded-md"
                    style={{ backgroundColor: hex }}
                />
            </button>
            {panel}
        </div>
    );
}
