import { describe, expect, it, vi } from 'vitest';
import {
    PREFERENCES_KEY,
    localeFromSearch,
    localeSearch,
    normalizeLocale,
    readLocalePreference,
    resolveLocale,
    writeLocalePreference,
} from './locale';

describe('locale resolution', () => {
    it.each([
        ['fr-FR', 'fr'],
        ['fr_CA', 'fr'],
        ['en-US', 'en'],
        ['en-GB', 'en'],
        ['de-DE', null],
        ['', null],
    ])('normalizes %s', (value, expected) => {
        expect(normalizeLocale(value)).toBe(expected);
    });

    it('uses URL, then storage, then browser, then French', () => {
        expect(
            resolveLocale({
                search: '?lang=en',
                storedLocale: 'fr',
                browserLanguages: ['fr-FR'],
            })
        ).toBe('en');
        expect(resolveLocale({ search: '', storedLocale: 'en', browserLanguages: ['fr'] })).toBe(
            'en'
        );
        expect(
            resolveLocale({ search: '', storedLocale: null, browserLanguages: ['de', 'en-GB'] })
        ).toBe('en');
        expect(resolveLocale({ search: '', storedLocale: null, browserLanguages: ['de'] })).toBe(
            'fr'
        );
    });

    it('reads and writes the versioned preference safely', () => {
        const storage = new Map<string, string>();
        const api = {
            getItem: (key: string) => storage.get(key) ?? null,
            setItem: (key: string, value: string) => storage.set(key, value),
        };
        expect(writeLocalePreference(api, 'en')).toBe(true);
        expect(readLocalePreference(api)).toBe('en');
        expect(JSON.parse(storage.get(PREFERENCES_KEY) ?? '{}')).toEqual({
            version: 1,
            locale: 'en',
        });
    });

    it('survives unavailable storage', () => {
        expect(
            readLocalePreference({
                getItem: vi.fn(() => {
                    throw new Error('nope');
                }),
            })
        ).toBeNull();
        expect(
            writeLocalePreference(
                {
                    setItem: vi.fn(() => {
                        throw new Error('nope');
                    }),
                },
                'fr'
            )
        ).toBe(false);
    });

    it('updates only the lang query parameter', () => {
        expect(localeFromSearch('?preview=1&lang=en')).toBe('en');
        expect(localeSearch('fr', '?preview=1&lang=en')).toBe('?preview=1&lang=fr');
    });
});
