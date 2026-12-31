import { readScopedPref, writeScopedPref } from '@/core/session/localPrefs';

const PREF_KEY = 'lp_support_prompt';
const ACTION_EVENT = 'losperris:support-action';

/** Cada cuántas acciones distintas vuelve a salir el aviso. */
export const SUPPORT_PROMPT_EVERY = 5;
/** Cambios seguidos cuentan como la misma acción. */
export const SUPPORT_PROMPT_GESTURE_MS = 8_000;
/** Espera tras la acción, para no pisar el aviso de «copiado». */
export const SUPPORT_PROMPT_AFTER_ACTION_MS = 1_200;

export const SUPPORT_PROJECT_URL = 'https://www.paypal.me/Ponssjean';

type SupportPromptRecord = {
    actionsSince: number;
};

function readRecord(userId: string): SupportPromptRecord {
    const raw = readScopedPref(PREF_KEY, userId);
    if (!raw) return { actionsSince: 0 };
    try {
        const parsed = JSON.parse(raw) as Partial<SupportPromptRecord>;
        return {
            actionsSince: typeof parsed.actionsSince === 'number' ? parsed.actionsSince : 0
        };
    } catch {
        return { actionsSince: 0 };
    }
}

function writeRecord(userId: string, record: SupportPromptRecord): void {
    writeScopedPref(PREF_KEY, userId, JSON.stringify(record));
}

/** Suma una acción y devuelve cuántas van desde la última vez que se mostró. */
export function recordProductAction(userId: string): number {
    const next = readRecord(userId).actionsSince + 1;
    writeRecord(userId, { actionsSince: next });
    return next;
}

export function resetProductActions(userId: string): void {
    writeRecord(userId, { actionsSince: 0 });
}

/** Una acción hecha: copiar un comando, guardar una alerta o cambiar un overlay. */
export function noteProductAction(): void {
    if (typeof window === 'undefined') return;
    window.dispatchEvent(new Event(ACTION_EVENT));
}

export function onProductAction(listener: () => void): () => void {
    if (typeof window === 'undefined') return () => {};
    window.addEventListener(ACTION_EVENT, listener);
    return () => window.removeEventListener(ACTION_EVENT, listener);
}
