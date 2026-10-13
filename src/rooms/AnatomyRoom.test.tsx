import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FACES } from '../data/library';
import type { GlyphOutline, OutlineMetrics } from '../lib/font-outline';
import { getWorkspaceSnapshot } from '../lib/project-workspace';
import * as referenceFonts from '../lib/reference-fonts';
import { AnatomyRoom } from './AnatomyRoom';

const fixture = vi.hoisted(() => {
    const metrics: OutlineMetrics = {
        unitsPerEm: 1000,
        ascent: 1007,
        descent: -298,
        capHeight: 650,
        xHeight: 400,
        lineGap: 0,
        familyName: 'Fixture',
        capFromOs2: true,
        xFromOs2: true,
    };
    const glyph: GlyphOutline = {
        char: 'H',
        d: 'M 10 -300 L 440 -300 L 440 700 L 10 700 Z',
        commands: [],
        contours: [],
        advanceWidth: 435,
        bbox: { minX: 10, minY: -300, maxX: 440, maxY: 700 },
        leftBearing: 10,
        rightBearing: -5,
    };
    const useFaceOutline = vi.fn((_faceId: string) => ({
        status: 'ready' as const,
        face: {
            metrics,
            glyph: (char: string) => ({ ...glyph, char }),
            hasGlyph: () => true,
            layout: (text: string) => ({
                glyphs: [...text].map((char, index) => ({
                    char,
                    x: index * glyph.advanceWidth,
                    advance: glyph.advanceWidth,
                    xOffset: 0,
                    outline: { ...glyph, char },
                })),
                width: [...text].length * glyph.advanceWidth,
                kern: false,
            }),
        },
    }));
    return { metrics, glyph, useFaceOutline };
});

vi.mock('../lib/font-outline', async importOriginal => ({
    ...(await importOriginal<typeof import('../lib/font-outline')>()),
    useFaceOutline: fixture.useFaceOutline,
}));

describe('Anatomy room', () => {
    let resize: (width: number, height: number) => void;

    beforeEach(() => {
        fixture.useFaceOutline.mockClear();
        vi.stubGlobal(
            'ResizeObserver',
            class {
                constructor(callback: ResizeObserverCallback) {
                    resize = (width, height) => {
                        callback(
                            [
                                {
                                    contentRect: new DOMRect(0, 0, width, height),
                                } as ResizeObserverEntry,
                            ],
                            this
                        );
                    };
                }
                observe() {
                    resize(500, 300);
                }
                unobserve() {}
                disconnect() {}
            }
        );
    });

    afterEach(() => {
        vi.unstubAllGlobals();
        vi.restoreAllMocks();
    });

    it('fits the outline and the visible guides when the viewport gets shorter', () => {
        render(<AnatomyRoom face={FACES[0]} />);

        function expectToFit(height: number) {
            const svg = screen.getByRole('img', { name: 'Glyphe H' });
            const transform = svg.querySelector('path[stroke]')?.closest('g[transform]');
            const values = transform
                ?.getAttribute('transform')
                ?.match(/-?\d+(?:\.\d+)?/g)
                ?.map(Number);
            expect(values).toHaveLength(6);
            const [scale, , , , x, y] = values!;
            const { bbox } = fixture.glyph;
            expect(x + bbox.minX * scale).toBeGreaterThanOrEqual(0);
            expect(x + bbox.maxX * scale).toBeLessThanOrEqual(396);
            expect(y - bbox.maxY * scale).toBeGreaterThanOrEqual(0);
            expect(y - bbox.minY * scale).toBeLessThanOrEqual(height);
            for (const label of svg.querySelectorAll('text')) {
                expect(Number(label.getAttribute('y'))).toBeGreaterThanOrEqual(12);
                expect(Number(label.getAttribute('y'))).toBeLessThanOrEqual(height - 12);
            }
        }

        expectToFit(300);
        act(() => resize(500, 180));
        expectToFit(180);
    });

    it('starts in Learn mode with canonical, two variations, and counterexample cards', () => {
        const { container } = render(<AnatomyRoom face={FACES[0]} />);
        const modes = screen.getByRole('group', { name: 'Mode d’étude' });
        expect(within(modes).getByRole('radio', { name: /^Apprendre/ })).toBeChecked();
        expect(within(modes).getByRole('radio', { name: /^Explorer/ })).not.toBeChecked();

        const examples = screen.getByRole('group', {
            name: 'Choisir cet exemple pour l’étudier',
        });
        expect(within(examples).getAllByRole('radio')).toHaveLength(4);
        expect(within(examples).getByRole('radio', { name: /^Exemple canonique/ })).toBeChecked();
        expect(within(examples).getByRole('radio', { name: /^Variation 1/ })).not.toBeChecked();
        expect(within(examples).getByRole('radio', { name: /^Contre-exemple/ })).not.toBeChecked();
        expect(screen.getByRole('img', { name: 'Glyphe H' })).toBeVisible();

        const status = screen.getByText(
            'Cette partie ne peut pas être isolée de façon fiable sur cet exemple.'
        );
        expect(status).toHaveAttribute('data-annotation-status', 'unavailable');
        expect(container.querySelector('[data-anatomy-annotation]')).toBeNull();
    });

    it('keeps curated examples on their verified files and uses local fonts in Explore', () => {
        vi.spyOn(referenceFonts, 'referenceFace').mockImplementation(face => ({
            ...face,
            cssFamily: 'Adobe Garamond Pro',
            renderedFamily: 'Adobe Garamond Pro',
            reference: [
                { slot: 'regular', name: 'Original.otf', familyName: 'Adobe Garamond Pro' },
            ],
        }));
        render(<AnatomyRoom face={FACES[0]} />);
        expect(fixture.useFaceOutline).toHaveBeenCalledWith('bundled:garamond');
        const examples = screen.getByRole('group', { name: 'Choisir cet exemple pour l’étudier' });
        expect(within(examples).getAllByText('EB Garamond')).toHaveLength(2);
        expect(within(examples).queryByText('Adobe Garamond Pro')).toBeNull();
        expect(within(examples).getByText(/Passez en mode Explorer/)).toBeVisible();
        fixture.useFaceOutline.mockClear();
        fireEvent.click(screen.getByRole('radio', { name: /^Explorer/ }));
        expect(fixture.useFaceOutline).toHaveBeenCalledWith('garamond');
        expect(fixture.useFaceOutline).toHaveBeenNthCalledWith(1, 'garamond');
        // The independent, documented comparator retains its curated files.
        expect(fixture.useFaceOutline).toHaveBeenCalledWith('bundled:garamond');
    });

    it('switches to Explore mode and exposes glyph, typeface, and metric controls', () => {
        render(<AnatomyRoom face={FACES[0]} />);
        const explore = screen.getByRole('radio', { name: /^Explorer/ });
        fireEvent.click(explore);

        expect(explore).toBeChecked();
        expect(
            screen.queryByRole('group', { name: 'Choisir cet exemple pour l’étudier' })
        ).not.toBeInTheDocument();
        const glyphs = screen.getByRole('group', { name: 'Caractères de la définition' });
        expect(within(glyphs).getAllByRole('radio')).toHaveLength(3);
        expect(within(glyphs).getByRole('radio', { name: 'H' })).toBeChecked();
        expect(screen.getByRole('group', { name: 'Comparer les fontes' })).toBeVisible();
        expect(screen.getByText('UPM')).toBeVisible();
    });

    it('groups all 17 terms into the three curriculum chapters', () => {
        render(<AnatomyRoom face={FACES[0]} />);
        const navigation = screen.getByRole('navigation', { name: 'Parties de la lettre' });
        const visibleForms = within(navigation).getByRole('group', { name: 'Formes visibles' });
        const spaces = within(navigation).getByRole('group', { name: 'Espaces et ouvertures' });
        const metrics = within(navigation).getByRole('group', { name: 'Lignes et métriques' });

        expect(within(visibleForms).getAllByRole('radio')).toHaveLength(9);
        expect(within(spaces).getAllByRole('radio')).toHaveLength(3);
        expect(within(metrics).getAllByRole('radio')).toHaveLength(5);
        expect(within(navigation).getAllByRole('radio')).toHaveLength(17);
        expect(within(navigation).getByRole('radio', { name: /^Aste\s*Stem$/ })).toBeChecked();
    });

    it('changes the term and canonical glyph as one coherent project setting', () => {
        render(<AnatomyRoom face={FACES[0]} />);
        const navigation = screen.getByRole('navigation', { name: 'Parties de la lettre' });
        const shoulder = within(navigation).getByRole('radio', { name: /^Épaule\s*Shoulder$/ });

        fireEvent.click(shoulder);

        expect(shoulder).toBeChecked();
        expect(screen.getByRole('heading', { name: /^Épaule\s*\(Shoulder\)$/ })).toBeVisible();
        expect(screen.getByRole('img', { name: 'Glyphe n' })).toBeVisible();
        expect(
            within(
                screen.getByRole('group', { name: 'Choisir cet exemple pour l’étudier' })
            ).getByRole('radio', { name: /^Exemple canonique/ })
        ).toBeChecked();

        const workspace = getWorkspaceSnapshot().workspace;
        const project = workspace.projects.find(
            item => item.id === workspace.activeByFace[FACES[0].id]
        );
        expect(project?.settings).toMatchObject({
            'anatomy.term': 'shoulder',
            'anatomy.char': 'n',
        });
    });

    it('compares the relevant bundled typefaces in Explore mode', () => {
        render(<AnatomyRoom face={FACES[0]} />);
        fireEvent.click(screen.getByRole('radio', { name: /^Explorer/ }));
        const comparison = screen.getByRole('group', { name: 'Comparer les fontes' });
        expect(within(comparison).getAllByRole('radio')).toHaveLength(3);
        expect(
            within(comparison).getByRole('radio', { name: 'EB Garamond · Fonte du projet' })
        ).toBeChecked();

        const baskerville = within(comparison).getByRole('radio', { name: 'Libre Baskerville' });
        fireEvent.click(baskerville);

        expect(baskerville).toBeChecked();
        expect(fixture.useFaceOutline).toHaveBeenCalledWith('baskerville');

        fireEvent.click(
            within(screen.getByRole('navigation', { name: 'Parties de la lettre' })).getByRole(
                'radio',
                { name: /^Oreille\s*Ear$/ }
            )
        );
        expect(screen.getByRole('img', { name: 'Glyphe g' })).toBeVisible();
        expect(
            within(screen.getByRole('group', { name: 'Comparer les fontes' })).getAllByRole('radio')
        ).toHaveLength(4);
    });
});
