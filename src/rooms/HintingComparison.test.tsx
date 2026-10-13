import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import { i18n } from '../i18n/config';
import { HintingComparison } from './HintingComparison';

beforeEach(async () => {
    await i18n.changeLanguage('fr');
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
        createImageData: (width: number, height: number) => ({
            data: new Uint8ClampedArray(width * height * 4),
        }),
        putImageData: vi.fn(),
    } as unknown as CanvasRenderingContext2D);
});

it('selects font, ppem and real FreeType load modes with updated evidence', () => {
    render(<HintingComparison />);

    expect(screen.getByRole('img', { name: /EB Garamond, 11 ppem.*1:1/i })).toHaveStyle({
        width: '6px',
        height: '6px',
    });
    expect(screen.getByText(/Aucune instruction n’a été trouvée dans le glyphe n/)).toBeVisible();

    fireEvent.change(screen.getByRole('combobox', { name: 'Fonte de la preuve' }), {
        target: { value: 'inter' },
    });
    fireEvent.change(screen.getByRole('combobox', { name: 'Corps en ppem' }), {
        target: { value: '24' },
    });
    fireEvent.change(screen.getByRole('combobox', { name: 'Mode de chargement' }), {
        target: { value: 'autohint' },
    });

    expect(screen.getByRole('img', { name: /Inter, 24 ppem.*8×/i })).toBeVisible();
    expect(screen.getByText(/FT_LOAD_FORCE_AUTOHINT/)).toBeVisible();
    expect(screen.getByText(/auto-hinter analyse le contour/)).toBeVisible();
});

it('exposes engine, source and decompressed hashes without claiming platform equivalence', () => {
    render(<HintingComparison />);
    expect(screen.getAllByText(/FreeType 2\.14\.3/)[0]).toBeVisible();
    expect(screen.getByText('Source SHA-256')).toBeVisible();
    expect(screen.getByText('SFNT décompressé SHA-256')).toBeVisible();
    expect(screen.getByText(/Core Text, DirectWrite et les navigateurs/)).toBeVisible();
    expect(screen.getAllByRole('link')).toHaveLength(3);
});

it('uses the selected glyph’s native instructions and outline evidence', () => {
    render(<HintingComparison />);
    fireEvent.change(screen.getByRole('combobox', { name: 'Fonte de la preuve' }), {
        target: { value: 'ibm-plex-sans' },
    });
    expect(screen.getByText(/Le glyphe n contient 29 octets/)).toBeVisible();
    fireEvent.change(screen.getByRole('combobox', { name: 'Glyphe' }), { target: { value: 'o' } });
    expect(screen.getByText(/Le glyphe o contient 19 octets/)).toBeVisible();
    expect(
        screen.getByRole('img', { name: /Glyphe o, IBM Plex Sans, 11 ppem.*1:1/ })
    ).toBeVisible();
    expect(screen.getByText(/Écart au n : haut 0, bas 12 unités/)).toBeVisible();
    expect(screen.queryByText(/Même couverture que le mode sans hinting/)).not.toBeInTheDocument();
});
