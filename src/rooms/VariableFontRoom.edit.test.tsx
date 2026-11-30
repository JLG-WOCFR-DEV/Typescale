import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FACES } from '../data/library';
import type { GlyphOutline, OutlineMetrics } from '../lib/font-outline';
import { VariableFontRoom } from './VariableFontRoom';

const fixture = vi.hoisted(() => {
    const metrics: OutlineMetrics = {
        unitsPerEm: 1000,
        ascent: 800,
        descent: -200,
        capHeight: 700,
        xHeight: 500,
        lineGap: 0,
        familyName: 'Fixture',
        capFromOs2: true,
        xFromOs2: true,
    };
    const glyph: GlyphOutline = {
        char: 'n',
        d: 'M 80 0 L 80 500 L 160 500 L 160 0 Z',
        commands: [
            { command: 'moveTo', args: [80, 0] },
            { command: 'lineTo', args: [80, 500] },
            { command: 'lineTo', args: [160, 500] },
            { command: 'lineTo', args: [160, 0] },
            { command: 'closePath', args: [] },
        ],
        contours: [],
        advanceWidth: 520,
        bbox: { minX: 80, minY: 0, maxX: 460, maxY: 500 },
        leftBearing: 80,
        rightBearing: 60,
    };
    return { face: { metrics, glyph: () => ({ ...glyph }) } };
});

vi.mock('../lib/font-outline', async importOriginal => {
    const actual = await importOriginal<typeof import('../lib/font-outline')>();
    return {
        ...actual,
        useFaceOutline: () => ({ status: 'ready' as const, face: fixture.face }),
    };
});

describe('VariableFontRoom editing', () => {
    it('mirrors a new point on both masters, undoes it, and compiles the axis', async () => {
        render(<VariableFontRoom face={FACES[0]} />);
        const editor = await screen.findByRole('region', {
            name: 'Éditeur de glyphe pour « n »',
        });
        expect(screen.getByText(/n : 9 commandes, compatibles/)).toBeVisible();

        fireEvent.click(within(editor).getByRole('button', { name: 'Point suivant' }));
        fireEvent.click(within(editor).getByRole('button', { name: 'Point suivant' }));
        fireEvent.click(within(editor).getByRole('button', { name: 'Ajouter un point' }));
        // Ten commands in the Regular, and still compatible: the Bold followed.
        expect(await screen.findByText(/n : 10 commandes, compatibles/)).toBeVisible();

        fireEvent.click(within(editor).getByRole('button', { name: 'Annuler' }));
        expect(await screen.findByText(/n : 9 commandes, compatibles/)).toBeVisible();

        fireEvent.click(screen.getByRole('button', { name: /Axe/ }));
        const inside = await screen.findByRole('region', { name: 'Dans le fichier' });
        for (const tag of ['glyf', 'gvar', 'fvar', 'HVAR', 'STAT']) {
            expect(within(inside).getByText(tag)).toBeVisible();
        }
        // .notdef, space, n and o — all four interpolate, none is reported frozen.
        expect(within(inside).getByText(/4 glyphes/)).toBeVisible();
        expect(within(inside).queryByText('Glyphes figés sur l’axe')).toBeNull();
        expect(screen.getByRole('button', { name: 'Fonte variable .ttf' })).toBeEnabled();
    });
});
