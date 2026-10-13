import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import { FACES } from '../data/library';
import { i18n } from '../i18n/config';
import { ensureProject, getActiveProject, setProjectSetting } from '../lib/project-workspace';
import { HistoricalAtlas } from './HistoricalAtlas';

const fixture = vi.hoisted(() => ({ missing: false, error: false, retry: vi.fn() }));
vi.mock('../lib/font-outline', () => ({
    useFaceOutline: (id: string) =>
        fixture.error
            ? { status: 'error', retry: fixture.retry }
            : {
                  status: 'ready',
                  face: {
                      metrics: {
                          familyName:
                              id === 'helvetica'
                                  ? 'Inter'
                                  : id === 'atlas-bodoni'
                                    ? 'Bodoni Moda'
                                    : id === 'didot'
                                      ? 'Imported Didot'
                                      : 'EB Garamond',
                          capHeight: 700,
                          descent: -200,
                      },
                      hasGlyph: () => !fixture.missing,
                      glyph: (char: string) => ({
                          char,
                          d: 'M0 0L100 0L100 100Z',
                          advanceWidth: 500,
                          bbox: { minX: 0, maxX: 100, minY: 0, maxY: 100 },
                      }),
                  },
              },
}));
vi.mock('../lib/reference-fonts', () => ({ useReferenceFonts: () => ({ fonts: [] }) }));

beforeEach(async () => {
    fixture.missing = false;
    fixture.error = false;
    fixture.retry.mockClear();
    await i18n.changeLanguage('fr');
});

it('persists the atlas choice independently of the course face and names the rendered substitute', () => {
    const onClose = vi.fn();
    render(<HistoricalAtlas face={FACES[0]} onClose={onClose} />);
    expect(
        screen.getByRole('heading', { name: 'Des noms, des dessins, des histoires' })
    ).toHaveFocus();
    fireEvent.change(screen.getByLabelText('Famille à étudier'), {
        target: { value: 'helvetica' },
    });
    expect(screen.getByText('Famille réellement chargée : Inter')).toBeVisible();
    expect(screen.getByText(/Inter, affiché ici par défaut/)).toBeVisible();
    expect(getActiveProject('garamond')?.settings['historyAtlas.family']).toBe('helvetica');
    expect(screen.getByRole('img')).toContainHTML('<path');
    fireEvent.click(screen.getByRole('button', { name: 'Fermer l’atlas' }));
    expect(onClose).toHaveBeenCalledOnce();
});

it('recovers obsolete saved selections and does not draw a fallback for a missing glyph', () => {
    ensureProject('garamond', 'Archive');
    setProjectSetting('garamond', 'historyAtlas.family', 'removed');
    setProjectSetting('garamond', 'historyAtlas.glyph', 'removed');
    fixture.missing = true;
    render(<HistoricalAtlas face={FACES[0]} onClose={vi.fn()} />);
    expect(screen.getByLabelText('Famille à étudier')).toHaveValue('garamond');
    expect(screen.getByLabelText('Caractère à observer')).toHaveValue('a');
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(
        'Ce fichier ne contient pas le caractère choisi.'
    );
});

it('loads Bodoni from a dedicated bundled file rather than the Didot course slot', () => {
    render(<HistoricalAtlas face={FACES[0]} onClose={vi.fn()} />);
    fireEvent.change(screen.getByLabelText('Famille à étudier'), {
        target: { value: 'bodoni' },
    });
    expect(screen.getByText('Famille réellement chargée : Bodoni Moda')).toBeVisible();
    expect(screen.getByText(/fichier embarqué propre au dossier/)).toBeVisible();
    expect(screen.queryByText('Imported Didot')).not.toBeInTheDocument();
    expect(getActiveProject('garamond')?.settings['historyAtlas.family']).toBe('bodoni');
    expect(screen.getByRole('img')).toContainHTML('<path');
});

it('keeps Univers readable without drawing another course outline', () => {
    render(<HistoricalAtlas face={FACES[0]} onClose={vi.fn()} />);
    fireEvent.change(screen.getByLabelText('Famille à étudier'), {
        target: { value: 'univers' },
    });
    expect(screen.getByRole('heading', { name: 'Univers' })).toBeVisible();
    expect(screen.getByText(/Aucun fichier de cette famille n’est embarqué/)).toBeVisible();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Caractère à observer')).not.toBeInTheDocument();
    expect(getActiveProject('garamond')?.settings['historyAtlas.family']).toBe('univers');
});

it('lists contemporary dossiers without drawing a substitute outline', () => {
    render(<HistoricalAtlas face={FACES[0]} onClose={vi.fn()} />);
    fireEvent.change(screen.getByLabelText('Famille à étudier'), {
        target: { value: 'noto' },
    });
    expect(screen.getByRole('heading', { name: 'Noto' })).toBeVisible();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.queryByText('Imported Didot')).not.toBeInTheDocument();
    expect(screen.queryByText('Famille réellement chargée : EB Garamond')).not.toBeInTheDocument();
});

it('keeps sources available when a file fails and exposes retry', () => {
    fixture.error = true;
    render(<HistoricalAtlas face={FACES[0]} onClose={vi.fn()} />);
    expect(screen.getByRole('alert')).toHaveTextContent(
        'Le contour de cette fonte n’est pas disponible.'
    );
    expect(screen.getByRole('heading', { name: 'Bibliographie du dossier' })).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: /Réessayer/i }));
    expect(fixture.retry).toHaveBeenCalledOnce();
});
