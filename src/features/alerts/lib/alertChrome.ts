export type AlertFrameShape = 'none' | 'card' | 'pill';
export type AlertLegacyCard = 'glass' | 'solid' | 'none';

export type AlertChrome = {
    cardStyle: AlertLegacyCard;
    frameShape: AlertFrameShape;
    borderWidth: number;
    radiusPx: number;
    blurPx: number;
    frameOpacity: number;
    letterSpacing: number;
    textOpacity: number;
    outlineWidth: number;
};

function clampInt(raw: unknown, min: number, max: number, fallback: number): number {
    const n = Math.round(Number(raw));
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
}

function shapeOf(raw: unknown): AlertFrameShape | null {
    const v = String(raw ?? '').trim().toLowerCase();
    if (v === 'none' || v === 'card' || v === 'pill') return v;
    return null;
}

function cardOf(raw: unknown): AlertLegacyCard {
    const v = String(raw ?? '').trim().toLowerCase();
    if (v === 'solid') return 'solid';
    if (v === 'none') return 'none';
    return 'glass';
}

function fromCard(card: AlertLegacyCard): Pick<AlertChrome, 'frameShape' | 'borderWidth' | 'radiusPx' | 'blurPx'> {
    if (card === 'none') return { frameShape: 'none', borderWidth: 0, radiusPx: 16, blurPx: 0 };
    if (card === 'solid') return { frameShape: 'card', borderWidth: 1, radiusPx: 16, blurPx: 0 };
    return { frameShape: 'card', borderWidth: 1, radiusPx: 16, blurPx: 16 };
}

export function cardFromChrome(shape: AlertFrameShape, blurPx: number): AlertLegacyCard {
    if (shape === 'none') return 'none';
    return blurPx > 0 ? 'glass' : 'solid';
}

export const DEFAULT_ALERT_CHROME: AlertChrome = {
    cardStyle: 'glass',
    frameShape: 'card',
    borderWidth: 1,
    radiusPx: 16,
    blurPx: 16,
    frameOpacity: 100,
    letterSpacing: 0,
    textOpacity: 100,
    outlineWidth: 0
};

export function resolveAlertChrome(parsed: Partial<AlertChrome> | null | undefined): AlertChrome {
    const card = cardOf(parsed?.cardStyle);
    const base = fromCard(card);
    const frameShape = shapeOf(parsed?.frameShape) ?? base.frameShape;
    const blurPx =
        parsed?.blurPx == null ? base.blurPx : clampInt(parsed.blurPx, 0, 40, base.blurPx);
    const borderWidth =
        frameShape === 'none'
            ? 0
            : parsed?.borderWidth == null
              ? base.borderWidth
              : clampInt(parsed.borderWidth, 0, 8, base.borderWidth);
    return {
        cardStyle: cardFromChrome(frameShape, frameShape === 'none' ? 0 : blurPx),
        frameShape,
        borderWidth,
        radiusPx:
            parsed?.radiusPx == null
                ? frameShape === 'pill'
                    ? 999
                    : base.radiusPx
                : clampInt(parsed.radiusPx, 0, 999, base.radiusPx),
        blurPx: frameShape === 'none' ? 0 : blurPx,
        frameOpacity: clampInt(parsed?.frameOpacity, 0, 100, 100),
        letterSpacing: clampInt(parsed?.letterSpacing, -8, 24, 0),
        textOpacity: clampInt(parsed?.textOpacity, 20, 100, 100),
        outlineWidth: clampInt(parsed?.outlineWidth, 0, 8, 0)
    };
}

export function readAlertChrome(params: URLSearchParams, legacyCard: AlertLegacyCard): AlertChrome {
    return resolveAlertChrome({
        cardStyle: legacyCard,
        frameShape: (params.get('shape') as AlertFrameShape) || undefined,
        borderWidth: params.get('bw') == null ? undefined : Number(params.get('bw')),
        radiusPx: params.get('rp') == null ? undefined : Number(params.get('rp')),
        blurPx: params.get('blurpx') == null ? undefined : Number(params.get('blurpx')),
        frameOpacity: params.get('fop') == null ? undefined : Number(params.get('fop')),
        letterSpacing: params.get('ls') == null ? undefined : Number(params.get('ls')),
        textOpacity: params.get('topc') == null ? undefined : Number(params.get('topc')),
        outlineWidth: params.get('ow') == null ? undefined : Number(params.get('ow'))
    });
}

export function writeAlertChrome(urlObj: URL, chrome: AlertChrome): void {
    const p = urlObj.searchParams;
    const d = DEFAULT_ALERT_CHROME;
    if (chrome.cardStyle === 'solid' || chrome.cardStyle === 'none') p.set('card', chrome.cardStyle);
    else p.delete('card');
    const setNum = (key: string, value: number, fallback: number) => {
        if (value !== fallback) p.set(key, String(value));
        else p.delete(key);
    };
    if (chrome.frameShape !== d.frameShape) p.set('shape', chrome.frameShape);
    else p.delete('shape');
    setNum('bw', chrome.borderWidth, d.borderWidth);
    setNum('rp', chrome.radiusPx, d.radiusPx);
    setNum('blurpx', chrome.blurPx, d.blurPx);
    setNum('fop', chrome.frameOpacity, d.frameOpacity);
    setNum('ls', chrome.letterSpacing, d.letterSpacing);
    setNum('topc', chrome.textOpacity, d.textOpacity);
    setNum('ow', chrome.outlineWidth, d.outlineWidth);
}

export function alertFrameBoxStyle(chrome: AlertChrome, borderColor: string, backgroundColor: string): Record<string, string | number | undefined> {
    const frameless = chrome.frameShape === 'none';
    return {
        padding: frameless ? '4px' : '16px 20px',
        borderStyle: frameless || chrome.borderWidth <= 0 ? 'none' : 'solid',
        borderWidth: frameless ? 0 : chrome.borderWidth,
        borderRadius: frameless ? 0 : chrome.frameShape === 'pill' ? 999 : chrome.radiusPx,
        borderColor: frameless ? 'transparent' : borderColor,
        backgroundColor: frameless ? 'transparent' : backgroundColor,
        opacity: frameless ? 1 : chrome.frameOpacity / 100,
        backdropFilter: !frameless && chrome.blurPx > 0 ? `blur(${chrome.blurPx}px)` : undefined,
        boxShadow:
            !frameless && chrome.cardStyle === 'solid'
                ? '0 8px 24px rgba(0,0,0,0.28)'
                : undefined
    };
}

export function alertTextChromeStyle(chrome: Pick<AlertChrome, 'letterSpacing' | 'textOpacity' | 'outlineWidth'>): Record<string, string | number> {
    return {
        letterSpacing: `${chrome.letterSpacing}px`,
        opacity: chrome.textOpacity / 100,
        ...(chrome.outlineWidth > 0
            ? { WebkitTextStroke: `${chrome.outlineWidth}px rgba(0,0,0,0.85)` }
            : {})
    };
}
