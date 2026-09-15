import { describe, expect, it } from 'vitest';
import type { OutlineMetrics, ShapedRun } from './font-outline';
import {
    almostEqual,
    bodyToEm,
    effectiveLeading,
    formatEm,
    formatUnits,
    glyphSidebands,
    kernShift,
    kernViewBox,
    leadingCollides,
    leadingLinePx,
    pairSpacing,
    runViewBox,
} from './espace-metrics';

const metrics: OutlineMetrics = {
    unitsPerEm: 1000,
    ascent: 800,
    descent: -200,
    capHeight: 700,
    xHeight: 500,
    lineGap: 0,
    familyName: 'Course',
    capFromOs2: true,
    xFromOs2: true,
};

function glyph(
    char: string,
    x: number,
    advance: number,
    minX: number,
    maxX: number
): ShapedRun['glyphs'][number] {
    return {
        char,
        x,
        advance,
        xOffset: 0,
        outline: {
            char,
            d: 'M0 0',
            commands: [],
            contours: [],
            advanceWidth: advance,
            bbox: { minX, minY: 0, maxX, maxY: 700 },
            leftBearing: minX,
            rightBearing: advance - maxX,
        },
    };
}

describe('formatEm / formatUnits', () => {
    it('signe les avances positives au-delà de 0,0005 em', () => {
        expect(formatEm(0.04)).toBe('+0.040 em');
        expect(formatEm(0.0005)).toBe('0.001 em');
        expect(formatEm(0)).toBe('0.000 em');
        expect(formatEm(-0.02)).toBe('-0.020 em');
        expect(formatEm(-0.0004)).toBe('0.000 em');
    });

    it('exprime un delta d’unités avec l’em', () => {
        expect(formatUnits(-40, 1000)).toBe('-40 / 1000 · -0.040 em');
        expect(formatUnits(12.4, 1000)).toBe('+12 / 1000 · +0.012 em');
    });
});

describe('leadingCollides', () => {
    it('utilise le corps (ascent−descent), pas lineGap', () => {
        expect(bodyToEm(metrics)).toBe(1);
        expect(leadingCollides(0.998, metrics)).toBe(true);
        expect(leadingCollides(1, metrics)).toBe(false);
        expect(leadingCollides(1.2, metrics)).toBe(false);
    });

    it('garde l’interligne métrique si le réglage est 0', () => {
        expect(effectiveLeading(0, 1.2)).toBe(1.2);
        expect(effectiveLeading(1.15, 1.2)).toBe(1.15);
    });
});

describe('almostEqual', () => {
    it('tolère 0,008 pour les presets d’interligne', () => {
        expect(almostEqual(1.2, 1.195)).toBe(true);
        expect(almostEqual(1.2, 1.19)).toBe(false);
    });
});

describe('glyphSidebands', () => {
    it('sépare approche positive et débord d’encre', () => {
        const bands = glyphSidebands(
            { bbox: { minX: 80, maxX: 420 }, rightBearing: 60 },
            480,
            metrics
        );
        expect(bands).toEqual({
            height: 1000,
            leftW: 80,
            rightW: 60,
            overL: 0,
            overR: 0,
            hitX: 0,
            hitWidth: 480,
        });
    });

    it('marque les débordements négatifs', () => {
        const bands = glyphSidebands(
            { bbox: { minX: -20, maxX: 520 }, rightBearing: -30 },
            490,
            metrics
        );
        expect(bands.overL).toBe(20);
        expect(bands.overR).toBe(30);
        expect(bands.leftW).toBe(0);
        expect(bands.rightW).toBe(0);
        expect(bands.hitX).toBe(-20);
        expect(bands.hitWidth).toBe(540);
    });
});

describe('pairSpacing / kernShift', () => {
    it('mesure l’écart d’encre et le delta de chasse', () => {
        const raw: ShapedRun = {
            glyphs: [glyph('A', 0, 500, 40, 460), glyph('V', 500, 500, 20, 480)],
            width: 1000,
            kern: false,
        };
        const kerned: ShapedRun = {
            glyphs: [glyph('A', 0, 500, 40, 460), glyph('V', 460, 500, 20, 480)],
            width: 960,
            kern: true,
        };
        expect(pairSpacing(raw, kerned)).toEqual({
            pairDelta: -40,
            gapRaw: 60,
            gapKern: 20,
        });
        const shift = kernShift(raw, kerned, true);
        expect(shift.delta).toBe(-40);
        expect(shift.showDelta).toBe(true);
        expect(kernShift(raw, kerned, false).showDelta).toBe(false);
    });
});

describe('viewBoxes', () => {
    it('fixe le padding des scènes approche et crénage', () => {
        expect(runViewBox(1000, metrics)).toBe('-24 -832 1056 1060');
        expect(kernViewBox(1000, 960, metrics)).toBe('-20 -828 1056 1052');
    });

    it('convertit l’interligne en pixels de preuve', () => {
        expect(leadingLinePx(1.2)).toBe(26.4);
    });
});
