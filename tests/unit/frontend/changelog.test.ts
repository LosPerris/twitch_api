import { CHANGELOG } from '@/features/changelog/changelog';

describe('changelog', () => {
    test('ids únicos y fechas válidas', () => {
        const ids = CHANGELOG.map((entry) => entry.id);
        expect(new Set(ids).size).toBe(ids.length);
        for (const entry of CHANGELOG) {
            expect(entry.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
            expect(entry.title.es.length).toBeGreaterThan(3);
            expect(entry.summary.en.length).toBeGreaterThan(3);
            expect(entry.sections.length).toBeGreaterThan(0);
            expect(entry.sections[0]?.items[0]?.pt.length).toBeGreaterThan(3);
        }
    });

    test('lo más nuevo va primero', () => {
        const dates = CHANGELOG.map((entry) => entry.date);
        const sorted = [...dates].sort((a, b) => (a < b ? 1 : a > b ? -1 : 0));
        expect(dates).toEqual(sorted);
    });
});
