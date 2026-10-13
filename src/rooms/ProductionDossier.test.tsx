import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import { FACES } from '../data/library';
import { i18n } from '../i18n/config';
import { getActiveProject } from '../lib/project-workspace';
import { ProductionDossier } from './ProductionDossier';

const fixture = vi.hoisted(() => ({
    download: vi.fn(),
    zip: vi.fn((_files: { name: string; text: string }[]) => new Blob(['test'])),
}));
vi.mock('../lib/zip-store', () => ({ zipStore: fixture.zip, downloadBlob: fixture.download }));
vi.mock('../lib/font-outline', () => ({ useFaceOutline: () => ({ status: 'loading' }) }));

beforeEach(async () => {
    fixture.download.mockReset();
    fixture.zip.mockClear();
    await i18n.changeLanguage('fr');
});

it('saves evidence and exports a report without source files while metrics are unavailable', () => {
    render(<ProductionDossier face={FACES[0]} />);
    fireEvent.change(screen.getByLabelText('Répertoire visé'), { target: { value: 'editorial' } });
    const gate = screen.getByRole('group', { name: 'Fichiers, styles et métriques' });
    fireEvent.change(within(gate).getByLabelText('État déclaré'), {
        target: { value: 'exception' },
    });
    fireEvent.change(within(gate).getByLabelText('Preuve et limites'), {
        target: { value: 'FontBakery: missing glyphs remain.' },
    });
    expect(getActiveProject('garamond')?.settings['production.binary.evidence']).toBe(
        'FontBakery: missing glyphs remain.'
    );
    fireEvent.click(screen.getByRole('button', { name: 'Exporter ZIP' }));
    expect(screen.getByRole('status')).toHaveTextContent('Dossier préparé pour téléchargement.');
    const files = fixture.zip.mock.calls[0][0] as unknown as { name: string; text: string }[];
    expect(files.some(item => item.name.includes('.ufo'))).toBe(false);
    expect(files.find(item => item.name === 'dossier.json')?.text).toContain(
        'FontBakery: missing glyphs remain.'
    );
    expect(files.find(item => item.name === 'dossier.json')?.text).toContain(
        '"nativeToolsRunInBrowser": false'
    );
});

it('keeps project evidence when download preparation fails', () => {
    fixture.download.mockImplementationOnce(() => {
        throw new Error('download blocked');
    });
    render(<ProductionDossier face={FACES[0]} />);
    fireEvent.change(screen.getByLabelText('Origine des dessins et licence choisie'), {
        target: { value: 'Original exercise drawings' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Exporter ZIP' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Vos dessins restent dans le projet');
    expect(getActiveProject('garamond')?.settings['production.provenance']).toBe(
        'Original exercise drawings'
    );
});
