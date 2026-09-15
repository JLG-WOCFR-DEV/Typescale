import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, expect, it } from 'vitest';
import { FACES } from '../data/library';
import { i18n } from '../i18n/config';
import { ShapingRoom } from './ShapingRoom';

beforeEach(async () => {
    await i18n.changeLanguage('fr');
});

it('labels its input and announces the inspected units', () => {
    render(<ShapingRoom face={FACES[0]} />);

    const input = screen.getByRole('textbox', { name: 'Texte à inspecter' });
    fireEvent.change(input, { target: { value: '👩‍🔬' } });

    expect(screen.getByRole('status')).toHaveTextContent('3 code points, 1 graphèmes, 1 runs.');
    expect(screen.getByText('U+200D')).toBeVisible();
    expect(screen.getByText(/HarfBuzz n’est pas exécuté dans le navigateur/)).toBeVisible();
    expect(screen.getByText(/Pas de trace figée/)).toBeVisible();
});

it('shows a versioned HarfBuzz glyph buffer for a tagged sample', () => {
    render(<ShapingRoom face={FACES[0]} />);

    fireEvent.click(screen.getByRole('button', { name: 'Ligature latine' }));

    expect(screen.getByRole('heading', { name: 'Trace HarfBuzz de référence' })).toBeVisible();
    expect(screen.getByText(/hb-shape 14\.3\.0 · EB Garamond/)).toBeVisible();
    expect(
        screen.getByRole('table', { name: 'Buffer de glyphes produit par HarfBuzz' })
    ).toBeVisible();
    expect(screen.getByText('131')).toBeVisible();
});
