import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import { FACES } from '../data/library';
import { i18n } from '../i18n/config';
import { ensureProject, getActiveProject, setProjectSetting } from '../lib/project-workspace';
import { PairingWorkshop } from './PairingWorkshop';

const downloadBlob = vi.hoisted(() => vi.fn());
vi.mock('../lib/zip-store', async importOriginal => ({
    ...(await importOriginal<typeof import('../lib/zip-store')>()),
    downloadBlob,
}));
vi.mock('../lib/font-outline', () => ({
    useFaceOutline: () => ({
        status: 'ready',
        face: { metrics: { xHeight: 500, unitsPerEm: 1000 } },
    }),
}));
vi.mock('../lib/reference-fonts', async importOriginal => ({
    ...(await importOriginal<typeof import('../lib/reference-fonts')>()),
    useReferenceFonts: () => ({ fonts: [], loading: false, restoreError: false, revision: 0 }),
}));

beforeEach(async () => {
    downloadBlob.mockReset();
    await i18n.changeLanguage('fr');
});

it('selects a contextual recipe, persists its settings and exports without font binaries', () => {
    render(<PairingWorkshop face={FACES[0]} />);
    fireEvent.click(screen.getByRole('button', { name: /Fraunces \+ Inter/i }));
    expect(screen.getByRole('heading', { name: /Fraunces \+ Inter/i })).toBeVisible();
    expect(getActiveProject('garamond')?.settings['pairing.recipe']).toBe('fraunces-inter');

    fireEvent.click(screen.getByRole('button', { name: 'Comparaison A/B' }));
    const headings = screen.getAllByText('Une archive publique ouvre ses portes');
    expect(headings).toHaveLength(2);
    for (const heading of headings) expect(heading).toHaveStyle({ fontWeight: 700 });
    fireEvent.change(screen.getByRole('slider', { name: 'Corps du titre' }), {
        target: { value: '72' },
    });
    expect(screen.getAllByText('Une archive publique ouvre ses portes')[0]).toHaveStyle({
        fontSize: '72px',
    });
    fireEvent.click(screen.getByRole('radio', { name: 'Comparer à hauteur d’x' }));
    expect(getActiveProject('garamond')?.settings['pairing.comparison']).toBe('x-height');

    fireEvent.click(screen.getByRole('button', { name: 'Exporter JSON' }));
    fireEvent.click(screen.getByRole('button', { name: 'Exporter CSS' }));
    expect(downloadBlob).toHaveBeenCalledTimes(2);
    expect(downloadBlob.mock.calls.map(([, name]) => name)).toEqual([
        'atelier-pairing-fraunces-inter.json',
        'atelier-pairing-fraunces-inter.css',
    ]);
});

it('renders safe controls when an older project contains removed ids and out-of-range values', () => {
    ensureProject('garamond', 'Projet ancien');
    setProjectSetting('garamond', 'pairing.recipe', 'recette-supprimee');
    setProjectSetting('garamond', 'pairing.titleFace', 'famille-supprimee');
    setProjectSetting('garamond', 'pairing.titleSize', 999);
    setProjectSetting('garamond', 'pairing.bodySize', -12);

    render(<PairingWorkshop face={FACES[0]} />);

    expect(screen.getByRole('heading', { name: 'Source Sans 3 + Source Serif 4' })).toBeVisible();
    expect(screen.getByRole('slider', { name: 'Corps du titre' })).toHaveValue('72');
    expect(screen.getByRole('slider', { name: 'Corps du texte' })).toHaveValue('16');
    expect(screen.getByRole('combobox', { name: 'Famille du titre' })).toHaveValue('gill');
});

it('preserves the partner and role order from projects saved before recipes', () => {
    ensureProject('garamond', 'Pairing historique');
    setProjectSetting('garamond', 'pairing.partner', 'frutiger');
    setProjectSetting('garamond', 'pairing.swapped', true);
    setProjectSetting('garamond', 'pairing.matchX', true);
    render(<PairingWorkshop face={FACES[0]} />);
    expect(screen.getByRole('combobox', { name: 'Famille du titre' })).toHaveValue('garamond');
    expect(screen.getByRole('combobox', { name: 'Famille du texte' })).toHaveValue('frutiger');
    expect(screen.getByRole('radio', { name: 'Comparer à hauteur d’x' })).toBeChecked();
    fireEvent.click(screen.getByRole('button', { name: /Fraunces \+ Inter/i }));
    expect(screen.getByRole('combobox', { name: 'Famille du titre' })).toHaveValue('fraunces');
    expect(screen.getByRole('combobox', { name: 'Famille du texte' })).toHaveValue('helvetica');
});
