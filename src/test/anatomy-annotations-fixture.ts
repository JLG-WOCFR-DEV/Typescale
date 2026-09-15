import type { GlyphContour, GlyphOutline, OutlineMetrics } from '../lib/font-outline';
import type { VerifiedAnatomyExample } from '../data/anatomy-annotations';

export function matchingMetrics(example: VerifiedAnatomyExample): OutlineMetrics {
    return {
        unitsPerEm: example.fingerprint.unitsPerEm,
        ascent: 1007,
        descent: -298,
        capHeight: 650,
        xHeight: 400,
        lineGap: 0,
        familyName: example.familyName,
        capFromOs2: true,
        xFromOs2: true,
    };
}

export function matchingGlyph(example: VerifiedAnatomyExample): GlyphOutline {
    const { bbox, advanceWidth, contourCount, commandCount } = example.fingerprint;
    const contours = Array.from({ length: contourCount }, (_, index): GlyphContour => ({
        d: `M${index} ${index}H${index + 1}V${index + 1}Z`,
        area: index === 0 ? 100 : -10,
        hole: index > 0,
        samples: [],
        bbox: { ...bbox },
    }));
    return {
        char: example.glyph,
        d: contours.map(contour => contour.d).join(''),
        commands: Array.from({ length: commandCount }, () => ({
            command: 'closePath' as const,
            args: [],
        })),
        contours,
        advanceWidth,
        bbox: { ...bbox },
        leftBearing: bbox.minX,
        rightBearing: advanceWidth - bbox.maxX,
    };
}
