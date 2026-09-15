import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FACES } from '../data/library';
import { i18n } from '../i18n/config';
import { FileRoom } from './FileRoom';

vi.mock('../lib/font-outline', async importOriginal => {
    const actual = await importOriginal<typeof import('../lib/font-outline')>();
    const face = {
        metrics: {
            unitsPerEm: 1000,
            ascent: 800,
            descent: -200,
            capHeight: 700,
            xHeight: 500,
            lineGap: 0,
            familyName: 'Audit Sans',
            capFromOs2: true,
            xFromOs2: true,
        },
        sheet: {
            type: 'WOFF2',
            familyName: 'Audit Sans',
            postscriptName: 'AuditSans-Regular',
            unitsPerEm: 1000,
            numGlyphs: 42,
            features: ['kern'],
            axes: [],
            outline: 'quadratic' as const,
        },
        glyph: (char: string) => ({
            char,
            d: '',
            commands: [],
            contours: [],
            advanceWidth: 486,
            bbox: { minX: 31, minY: 0, maxX: 447, maxY: 500 },
            leftBearing: 31,
            rightBearing: 39,
        }),
        hasGlyph: () => true,
        advance: () => 486,
        layout: () => ({ glyphs: [], width: 0, kern: false }),
    };

    return {
        ...actual,
        useFaceOutline: () => ({ status: 'ready' as const, face }),
    };
});

describe('FileRoom metrics', () => {
    it('separates the head UPM from the selected glyph hmtx metrics', async () => {
        await i18n.changeLanguage('en');
        render(<FileRoom face={FACES[0]} />);

        fireEvent.click(screen.getByRole('button', { name: /Tables/ }));

        expect(screen.getByText('Em square: 1000 font units.')).toBeVisible();
        expect(screen.getByText('“a”: 486-unit advance, LSB 31, RSB 39.')).toBeVisible();
        expect(screen.queryByText('Raw advance width in a 1000-unit em.')).not.toBeInTheDocument();
    });
});
