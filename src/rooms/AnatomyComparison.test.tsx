import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { resolveAnatomyComparisonStudy } from '../data/anatomy-comparisons';
import type { GlyphOutline, LoadedFace, OutlineMetrics } from '../lib/font-outline';
import {
    AnatomyComparison,
    comparisonFactors,
    comparisonScale,
    resolveComparisonScale,
} from './AnatomyComparison';

const fixture = vi.hoisted(() => {
    const glyph: GlyphOutline = {
        char: 'I',
        d: 'M 0 0 L 500 0 L 500 700 L 0 700 Z',
        commands: [],
        contours: [],
        advanceWidth: 520,
        bbox: { minX: 0, minY: 0, maxX: 500, maxY: 700 },
        leftBearing: 0,
        rightBearing: 20,
    };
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
    const face: LoadedFace = {
        metrics,
        sheet: {
            type: 'WOFF2',
            familyName: 'Fixture',
            postscriptName: 'Fixture-Regular',
            unitsPerEm: 1000,
            numGlyphs: 100,
            features: [],
            axes: [],
            outline: 'cubic',
        },
        glyph: char => ({ ...glyph, char }),
        hasGlyph: () => true,
        advance: () => 520,
        layout: text => ({
            glyphs: [...text].map((char, index) => ({
                char,
                x: index * 520,
                advance: 520,
                xOffset: 0,
                outline: { ...glyph, char },
            })),
            width: [...text].length * 520,
            kern: false,
        }),
    };
    const missingFaceIds = new Set<string>();
    const errorFaceIds = new Set<string>();
    const retry = vi.fn();
    const useFaceOutline = vi.fn((faceId: string) => {
        if (errorFaceIds.has(faceId)) {
            return { status: 'error' as const, message: 'Fixture error', retry };
        }
        return {
            status: 'ready' as const,
            face: {
                ...face,
                hasGlyph: () => !missingFaceIds.has(faceId),
            },
        };
    });
    return { face, useFaceOutline, missingFaceIds, errorFaceIds, retry };
});

vi.mock('../lib/font-outline', async importOriginal => ({
    ...(await importOriginal<typeof import('../lib/font-outline')>()),
    useFaceOutline: fixture.useFaceOutline,
}));

describe('AnatomyComparison', () => {
    beforeEach(() => {
        fixture.useFaceOutline.mockClear();
        fixture.missingFaceIds.clear();
        fixture.errorFaceIds.clear();
        fixture.retry.mockClear();
    });

    it('renders the same real file glyph in both selected families', () => {
        render(
            <AnatomyComparison
                study={resolveAnatomyComparisonStudy('serifJoin')}
                onStudy={vi.fn()}
            />
        );

        expect(screen.getByRole('heading', { name: 'Comparer les dessins' })).toBeVisible();
        expect(
            screen.getByRole('img', { name: /I · EB Garamond · contour du fichier/ })
        ).toBeVisible();
        expect(
            screen.getByRole('img', { name: /I · Bodoni Moda · contour du fichier/ })
        ).toBeVisible();
        expect(fixture.useFaceOutline).toHaveBeenCalledWith('bundled:garamond');
        expect(fixture.useFaceOutline).toHaveBeenCalledWith('bundled:didot');
    });

    it('exposes all studies through a labelled native select', () => {
        const onStudy = vi.fn();
        render(
            <AnatomyComparison
                study={resolveAnatomyComparisonStudy('serifJoin')}
                onStudy={onStudy}
            />
        );

        const select = screen.getByLabelText('Étude comparative');
        expect(select.querySelectorAll('option')).toHaveLength(22);
        fireEvent.change(select, { target: { value: 'apertureE' } });
        expect(onStudy).toHaveBeenCalledWith('apertureE');
    });

    it('normalizes either em size or x-height from file metrics', () => {
        expect(comparisonScale(fixture.face, 'equalEm')).toBeCloseTo(0.76);
        expect(comparisonScale(fixture.face, 'equalXHeight')).toBeCloseTo(0.84);
        expect(comparisonScale(fixture.face, 'equalCapHeight')).toBeCloseTo(660 / 700);
    });

    it('loads the true italic and lets the learner change normalization', () => {
        render(
            <AnatomyComparison
                study={resolveAnatomyComparisonStudy('romanItalicA')}
                onStudy={vi.fn()}
            />
        );
        expect(fixture.useFaceOutline).toHaveBeenCalledWith('bundled:garamond-italic');
        expect(screen.getByRole('heading', { name: 'EB Garamond · Italique' })).toBeVisible();
        const image = screen.getByRole('img', { name: 'a · EB Garamond · contour du fichier' });
        const before = image.querySelector('path')!.getAttribute('transform');
        fireEvent.change(screen.getByLabelText('Échelle'), { target: { value: 'equalCapHeight' } });
        expect(image.querySelector('path')!.getAttribute('transform')).not.toBe(before);
    });

    it('keeps deep descenders inside the comparison with the same fit for both fonts', () => {
        const deep: LoadedFace = {
            ...fixture.face,
            layout: text => {
                const run = fixture.face.layout(text, { kern: false });
                return {
                    ...run,
                    glyphs: run.glyphs.map(item => ({
                        ...item,
                        outline: { ...item.outline!, bbox: { ...item.outline!.bbox, minY: -600 } },
                    })),
                };
            },
        };
        const [left, right] = comparisonFactors(deep, fixture.face, 'Q', 'equalXHeight');
        expect(600 * left).toBeLessThanOrEqual(240);
        expect(left).toBe(right);
    });

    it('keeps missing glyphs and file errors explicit', () => {
        fixture.missingFaceIds.add('bundled:garamond');
        fixture.errorFaceIds.add('bundled:didot');
        render(
            <AnatomyComparison
                study={resolveAnatomyComparisonStudy('serifJoin')}
                onStudy={vi.fn()}
            />
        );

        expect(screen.getByText(/ne contient pas tous les signes/)).toBeVisible();
        fireEvent.click(screen.getByRole('button', { name: /Réessayer/ }));
        expect(fixture.retry).toHaveBeenCalledOnce();
        expect(screen.queryByRole('img')).not.toBeInTheDocument();
    });

    it('fits multi-sign studies with one shared shrink after metric normalization', () => {
        const wideFace: LoadedFace = {
            ...fixture.face,
            layout: text => ({
                ...fixture.face.layout(text, { kern: false }),
                width: 2400,
            }),
        };
        const [left, right] = comparisonFactors(wideFace, fixture.face, '0O', 'equalEm');

        expect(2400 * left).toBeCloseTo(1080);
        expect(left).toBeCloseTo(right);
    });

    it('falls both files back to equal em when one x-height is unavailable', () => {
        const missingXHeight: LoadedFace = {
            ...fixture.face,
            metrics: { ...fixture.face.metrics, xHeight: 0 },
        };
        const [left, right] = comparisonFactors(missingXHeight, fixture.face, 'a', 'equalXHeight');

        expect(resolveComparisonScale(missingXHeight, fixture.face, 'equalXHeight')).toBe(
            'equalEm'
        );
        expect(left).toBeCloseTo(0.76);
        expect(right).toBeCloseTo(0.76);
    });
});
