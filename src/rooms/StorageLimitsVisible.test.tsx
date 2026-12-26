import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WorkspaceNotice } from '../components/WorkspaceNotice';
import { FACES } from '../data/library';
import { i18n } from '../i18n/config';
import { MAX_TEXT_IMPORT_BYTES } from '../lib/import-limits';
import {
    MAX_TEXT_SETTING_LENGTH,
    WORKSPACE_KEY,
    createProject,
    getActiveProject,
    parsePortableProject,
    resetWorkspaceStoreForTests,
} from '../lib/project-workspace';
import { FonteRoom } from './FonteRoom';

const downloadBlob = vi.hoisted(() => vi.fn());

vi.mock('../lib/zip-store', async importOriginal => ({
    ...(await importOriginal<typeof import('../lib/zip-store')>()),
    downloadBlob,
}));

vi.mock('../lib/font-outline', async importOriginal => {
    const actual = await importOriginal<typeof import('../lib/font-outline')>();
    return {
        ...actual,
        useFaceOutline: () => ({ status: 'loading' as const }),
    };
});

beforeEach(async () => {
    downloadBlob.mockReset();
    await i18n.changeLanguage('fr');
});

afterEach(() => {
    vi.restoreAllMocks();
});

function buildMultibytePortableJson(targetChars: number): string {
    const settings: Record<string, string> = {};
    const base = {
        format: 'atelier-project-v1' as const,
        sourceFaceId: 'garamond',
        familyName: 'Accents multioctets',
        glyphs: [],
        bold: [],
        settings,
        revisions: [],
    };
    const chunk = 'é'.repeat(MAX_TEXT_SETTING_LENGTH);
    let i = 0;
    while (JSON.stringify(base).length + MAX_TEXT_SETTING_LENGTH + 40 < targetChars) {
        settings[`k${String(i).padStart(3, '0')}`] = chunk;
        i += 1;
    }
    settings.tail = '';
    const rem = targetChars - JSON.stringify(base).length;
    settings.tail = 'é'.repeat(Math.max(0, Math.min(MAX_TEXT_SETTING_LENGTH, rem)));
    return JSON.stringify(base);
}

describe('Ticket 0.1 — Divergences observables via les commandes visibles', () => {
    it('R4 visible : affiche le mode mémoire sur refus de quota et exporte la copie mémoire', async () => {
        createProject('garamond', 'Avant panne');
        const durableBefore = localStorage.getItem(WORKSPACE_KEY);

        render(
            <>
                <WorkspaceNotice />
                <FonteRoom face={FACES[0]} />
            </>
        );
        expect(screen.getByText('Sauvegardé localement')).toBeVisible();

        vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
            throw new DOMException('Quota exceeded', 'QuotaExceededError');
        });

        const familyInput = screen.getByLabelText('Nom du projet / de la famille');
        fireEvent.change(familyInput, { target: { value: 'Sauvegarde en mémoire' } });

        const alerts = screen.getAllByRole('alert');
        expect(
            alerts.some(el =>
                el.textContent?.includes('Mémoire seulement — exportez le projet avant de quitter.')
            )
        ).toBe(true);
        expect(screen.queryByText('Sauvegardé localement')).not.toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: 'Exporter JSON' }));
        expect(downloadBlob).toHaveBeenCalledTimes(1);
        const [blob, filename] = downloadBlob.mock.calls[0] as [Blob, string];
        expect(filename).toMatch(/atelier\.json$/);
        const exportedText = await blob.text();
        expect(JSON.parse(exportedText).familyName).toBe('Sauvegarde en mémoire');

        // Durable storage remained untouched on reload
        vi.restoreAllMocks();
        expect(localStorage.getItem(WORKSPACE_KEY)).toBe(durableBefore);
        resetWorkspaceStoreForTests();
        expect(getActiveProject('garamond')?.familyName).toBe('Avant panne');
    });

    it('R3 visible : capture la divergence entre file.size (octets UTF-8) dans FonteRoom et text.length dans parsePortableProject', async () => {
        // 5 000 000 UTF-16 chars with 'é' => ~9.5 MiB UTF-8
        const json = buildMultibytePortableJson(5_000_000);
        const bytes = new TextEncoder().encode(json).byteLength;
        expect(json.length).toBeLessThan(MAX_TEXT_IMPORT_BYTES);
        expect(bytes).toBeGreaterThan(MAX_TEXT_IMPORT_BYTES);
        // API / paste path accepts the exact same payload
        expect(parsePortableProject(json)).not.toBeNull();

        // Visible file import in FonteRoom rejects it because File.size counts UTF-8 bytes
        const { container } = render(<FonteRoom face={FACES[0]} />);
        const file = new File([json], 'accents-multioctets.json', { type: 'application/json' });
        expect(file.size).toBe(bytes);

        fireEvent.change(container.querySelector('input[type="file"]')!, {
            target: { files: [file] },
        });

        expect(await screen.findByRole('alert')).toHaveTextContent(
            /dépasse la limite d’import de 8 Mio/i
        );
    });
});
