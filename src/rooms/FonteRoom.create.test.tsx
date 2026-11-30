import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FACES } from '../data/library';
import { sameStructure } from '../lib/bezier-studio';
import type { GlyphOutline, OutlineMetrics } from '../lib/font-outline';
import { WORKSPACE_KEY, type ProjectWorkspace } from '../lib/project-workspace';
import { FonteRoom } from './FonteRoom';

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
        bbox: { minX: 80, minY: 0, maxX: 160, maxY: 500 },
        leftBearing: 80,
        rightBearing: 360,
    };
    return { face: { metrics, glyph: () => ({ ...glyph }), hasGlyph: () => true } };
});

vi.mock('../lib/font-outline', async importOriginal => {
    const actual = await importOriginal<typeof import('../lib/font-outline')>();
    return {
        ...actual,
        useFaceOutline: () => ({ status: 'ready' as const, face: fixture.face }),
    };
});

function storedProject() {
    const workspace = JSON.parse(localStorage.getItem(WORKSPACE_KEY) ?? '{}') as ProjectWorkspace;
    return workspace.projects[0];
}

describe('FonteRoom glyph creation', () => {
    it('creates a glyph in both masters, then lets the Bold be drawn', async () => {
        render(<FonteRoom face={FACES[0]} />);
        const creator = await screen.findByRole('region', { name: 'Nouveau glyphe « n »' });
        // Nothing is drawn yet: there is no master to switch to.
        expect(screen.queryByRole('group', { name: 'Master à dessiner' })).toBeNull();

        fireEvent.click(
            within(creator).getByRole('button', { name: 'Créer « n » dans les deux masters' })
        );
        const editor = await screen.findByRole('region', { name: 'Éditeur de glyphe pour « n »' });
        expect(within(editor).getByText(/répliqués sur le master Bold \(700\)/)).toBeVisible();
        await waitFor(() => expect(storedProject().bold).toHaveLength(1));
        const { glyphs, bold } = storedProject();
        expect(glyphs[0]).toMatchObject({ char: 'n', advance: 520 });
        expect(sameStructure(glyphs[0].commands, bold[0].commands)).toBe(true);
        // The fixture has no measurable stem, so it is estimated at 72.8 units: the
        // automatic Bold moves each edge by 25, and the advance follows.
        expect(bold[0].advance).toBe(570);

        fireEvent.click(screen.getByRole('button', { name: 'Bold 700' }));
        const boldEditor = await screen.findByRole('region', {
            name: 'Éditeur de glyphe pour « n »',
        });
        expect(
            within(boldEditor).getByText(/répliqués sur le master Regular \(400\)/)
        ).toBeVisible();

        // A point added to the Bold lands in the Regular too.
        fireEvent.click(within(boldEditor).getByRole('button', { name: 'Point suivant' }));
        fireEvent.click(within(boldEditor).getByRole('button', { name: 'Point suivant' }));
        fireEvent.click(within(boldEditor).getByRole('button', { name: 'Ajouter un point' }));
        await waitFor(() => expect(storedProject().bold[0].commands).toHaveLength(6));
        expect(storedProject().glyphs[0].commands).toHaveLength(6);
    });

    it('rebuilds a Bold that is missing', async () => {
        localStorage.setItem(
            'atelier-td-font-v3:garamond',
            JSON.stringify({
                faceId: 'garamond',
                familyName: 'Essai',
                glyphs: [
                    {
                        char: 'n',
                        advance: 520,
                        commands: fixture.face.glyph().commands,
                        source: 'figma',
                    },
                ],
                bold: [],
            })
        );
        render(<FonteRoom face={FACES[0]} />);
        await screen.findByRole('region', { name: 'Éditeur de glyphe pour « n »' });
        expect(screen.getByText(/« n » n’existe pas en Bold/)).toBeVisible();

        fireEvent.click(screen.getByRole('button', { name: 'Générer le Bold depuis le Regular' }));
        await waitFor(() => expect(storedProject().bold).toHaveLength(1));
        expect(screen.queryByText(/n’existe pas en Bold/)).toBeNull();
        expect(storedProject().bold[0].advance).toBe(570);
    });

    it('builds the workshop n and o in both masters at once', async () => {
        render(<FonteRoom face={FACES[0]} />);
        await screen.findByRole('region', { name: 'Nouveau glyphe « n »' });
        fireEvent.click(screen.getByRole('button', { name: 'Construction du TD' }));
        await waitFor(() => expect(storedProject().bold).toHaveLength(2));
        const { glyphs, bold } = storedProject();
        expect(glyphs.map(glyph => glyph.char)).toEqual(['n', 'o']);
        expect(bold.map(glyph => glyph.char)).toEqual(['n', 'o']);
        glyphs.forEach((glyph, index) => {
            expect(sameStructure(glyph.commands, bold[index].commands)).toBe(true);
            expect(bold[index].commands).not.toEqual(glyph.commands);
        });
    });
});
