import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FACES } from '../data/library';
import { i18n } from '../i18n/config';
import { AppariementRoom } from './AppariementRoom';
import { EchelleRoom } from './EchelleRoom';
import { EspaceRoom } from './EspaceRoom';
import { FileRoom } from './FileRoom';
import { RasterRoom } from './RasterRoom';

vi.mock('../lib/font-outline', async importOriginal => {
    const actual = await importOriginal<typeof import('../lib/font-outline')>();
    return {
        ...actual,
        useFaceOutline: () => ({ status: 'loading' as const }),
    };
});

vi.mock('../lib/raster', async importOriginal => {
    const actual = await importOriginal<typeof import('../lib/raster')>();
    return {
        ...actual,
        rasterGlyph: vi.fn().mockResolvedValue({ width: 1, height: 1, data: [] }),
        paintBitmap: vi.fn(),
    };
});

describe('rooms 06–10 in English', () => {
    it('translates File layers and table explanation', async () => {
        await i18n.changeLanguage('en');
        render(<FileRoom face={FACES[0]} />);

        expect(screen.getByRole('heading', { name: 'The file is not the letter' })).toBeVisible();
        fireEvent.click(screen.getByRole('button', { name: /Tables/ }));
        expect(screen.getByText(/An OpenType font is a directory/)).toBeVisible();
    });

    it('translates Raster controls and optical-size explanation', async () => {
        await i18n.changeLanguage('en');
        render(<RasterRoom face={FACES[0]} />);

        expect(screen.getByRole('heading', { name: 'The screen is not metal type' })).toBeVisible();
        expect(screen.getByRole('radio', { name: '11 CSS pixels' })).toBeVisible();
        fireEvent.click(screen.getByRole('button', { name: /opsz/ }));
        expect(screen.getByText(/same CSS size can use a different drawing/i)).toBeVisible();
    });

    it('translates Spacing controls and kerning lesson', async () => {
        await i18n.changeLanguage('en');
        render(<EspaceRoom face={FACES[0]} />);

        expect(
            screen.getByRole('heading', { name: 'White space is part of the drawing' })
        ).toBeVisible();
        expect(screen.getByLabelText('Tracking')).toBeVisible();
        fireEvent.click(screen.getByRole('button', { name: /Kerning/ }));
        expect(screen.getByText(/Kerning is not tracking/)).toBeVisible();
    });

    it('translates Scale hierarchy and page specimen', async () => {
        await i18n.changeLanguage('en');
        render(<EchelleRoom face={FACES[0]} />);

        expect(
            screen.getByRole('heading', { name: 'Display type is not enlarged body text' })
        ).toBeVisible();
        expect(screen.getByRole('heading', { name: 'Write to be read' })).toBeVisible();
        fireEvent.click(screen.getByRole('button', { name: /Measure/ }));
        expect(screen.getByLabelText('Measure in ch')).toBeVisible();
    });

    it('translates Font pairing roles and controls', async () => {
        await i18n.changeLanguage('en');
        render(<AppariementRoom face={FACES[0]} />);

        expect(screen.getByRole('heading', { name: 'Choose for a use' })).toBeVisible();
        expect(screen.getByRole('button', { name: 'Swap roles' })).toBeVisible();
        expect(screen.getByLabelText('Title family')).toBeVisible();
        expect(screen.getByLabelText('Body family')).toBeVisible();
        fireEvent.click(screen.getByRole('button', { name: 'A/B comparison' }));
        expect(
            screen.getAllByRole('heading', { name: 'A public archive opens its doors' })
        ).toHaveLength(2);
        expect(screen.getByLabelText('Compare at equal x-height')).toBeDisabled();
    });
});
