import { useCallback, useMemo, useState } from 'react';
import { useRequiredSession } from '@/core/session/useSession';
import { readScopedPref, writeScopedPref } from '@/core/session/localPrefs';
import { ANNOUNCEMENT_DISMISS_PREF } from '@/features/dashboard/announcements/announcements';
import { CHANGELOG, type ChangelogEntry } from './changelog';

function dismissKey(id: string): string {
    return `${ANNOUNCEMENT_DISMISS_PREF}_${id}`;
}

function isDismissed(id: string, userId: string | undefined): boolean {
    return readScopedPref(dismissKey(id), userId) === '1';
}

/** Entradas del changelog que todavía no se marcaron como leídas. */
export function useChangelogNotes() {
    const session = useRequiredSession();
    const userId = session.userId;
    const [tick, setTick] = useState(0);

    const notes = useMemo(() => {
        void tick;
        return CHANGELOG.filter((entry) => entry.notify && !isDismissed(entry.id, userId));
    }, [tick, userId]);

    const dismissAll = useCallback(() => {
        for (const entry of CHANGELOG) {
            if (!entry.notify) continue;
            writeScopedPref(dismissKey(entry.id), userId, '1');
        }
        setTick((n) => n + 1);
    }, [userId]);

    return { notes: notes as ChangelogEntry[], dismissAll };
}
