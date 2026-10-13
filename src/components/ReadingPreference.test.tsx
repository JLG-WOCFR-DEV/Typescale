import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
    READING_PREFERENCE_KEY,
    resetReadingPreferenceForTests,
    setReadingPreference,
    type ReadingPreferenceSnapshot,
} from '../lib/reading-preference';
import { ReadingPreference } from './ReadingPreference';

const CSS = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'index.css'), 'utf8');

describe('ReadingPreference', () => {
    beforeEach(() => {
        resetReadingPreferenceForTests();
    });
    afterEach(() => vi.restoreAllMocks());

    it('restores a saved preference and applies it globally', async () => {
        localStorage.setItem(
            READING_PREFERENCE_KEY,
            JSON.stringify({ version: 1, mode: 'projection' })
        );
        render(<ReadingPreference />);

        expect(screen.getByRole('combobox', { name: 'Confort de lecture' })).toHaveValue(
            'projection'
        );
        await waitFor(() =>
            expect(document.documentElement).toHaveAttribute(
                'data-reading-preference',
                'projection'
            )
        );
    });

    it('persists independently without changing locale or project settings', () => {
        const locale = JSON.stringify({ version: 1, locale: 'en' });
        const workspace = JSON.stringify({ version: 1, projects: [{ settings: { zoom: 2 } }] });
        localStorage.setItem('atelier.preferences.v1', locale);
        localStorage.setItem('atelier-workspace-v1', workspace);
        render(<ReadingPreference />);

        fireEvent.change(screen.getByRole('combobox'), { target: { value: 'comfort' } });

        expect(JSON.parse(localStorage.getItem(READING_PREFERENCE_KEY) ?? '{}')).toEqual({
            version: 1,
            mode: 'comfort',
        });
        expect(localStorage.getItem('atelier.preferences.v1')).toBe(locale);
        expect(localStorage.getItem('atelier-workspace-v1')).toBe(workspace);
        expect(document.documentElement).toHaveAttribute('data-reading-preference', 'comfort');
    });

    it('keeps the selected mode in memory when local storage is unavailable', () => {
        vi.spyOn(localStorage, 'setItem').mockImplementationOnce(() => {
            throw new Error('quota');
        });
        render(<ReadingPreference />);

        fireEvent.change(screen.getByRole('combobox'), { target: { value: 'projection' } });

        expect(screen.getByRole('combobox')).toHaveValue('projection');
        expect(document.documentElement).toHaveAttribute('data-reading-preference', 'projection');
        expect(screen.getByRole('status')).toHaveTextContent('cette session');
    });

    it('falls back to standard in memory when reading local storage fails', async () => {
        vi.spyOn(localStorage, 'getItem').mockImplementationOnce(() => {
            throw new Error('blocked');
        });
        render(<ReadingPreference />);

        expect(screen.getByRole('combobox')).toHaveValue('standard');
        expect(screen.getByRole('status')).toHaveTextContent('cette session');
        await waitFor(() =>
            expect(document.documentElement).toHaveAttribute('data-reading-preference', 'standard')
        );
    });

    it('rejects an invalid runtime mode without writing it', () => {
        const unsafeSetter = setReadingPreference as unknown as (
            mode: unknown
        ) => ReadingPreferenceSnapshot;

        expect(unsafeSetter('giant')).toEqual({ mode: 'standard', storageStatus: 'saved' });
        expect(localStorage.getItem(READING_PREFERENCE_KEY)).toBeNull();
        expect(document.documentElement).not.toHaveAttribute('data-reading-preference');
    });

    it('scales explanatory tokens while preserving input, glyph, and specimen tokens', () => {
        expect(CSS).toMatch(/data-reading-preference='comfort'[\s\S]*--text-ui-body:\s*1\.125rem/);
        expect(CSS).toMatch(
            /data-reading-preference='projection'[\s\S]*--text-ui-body:\s*1\.25rem/
        );
        expect(CSS).toMatch(/data-reading-preference='comfort'[\s\S]*--text-ui-input:\s*1\.125rem/);
        expect(CSS).toMatch(
            /data-reading-preference='projection'[\s\S]*--text-ui-input:\s*1\.25rem/
        );
        for (const token of ['glyph-sm', 'glyph-md', 'glyph-lg', 'display']) {
            expect(
                CSS.match(
                    new RegExp(
                        `data-reading-preference='(?:comfort|projection)'[^{]*\\{[^}]*--text-ui-${token}:`,
                        'g'
                    )
                )
            ).toBeNull();
        }
        expect(CSS).toMatch(/body\s*\{[\s\S]*font-size:\s*1rem/);
    });
});
