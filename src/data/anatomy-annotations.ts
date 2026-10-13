import type { AnatomyTermId } from './anatomy';
import type { GlyphOutline, OutlineMetrics } from '../lib/font-outline';
import { ANATOMY_VARIANT_ANNOTATIONS } from './anatomy-variant-annotations';

export type AnatomyCoordinate = 'baseline' | 'xHeight' | 'capHeight' | 'glyphTop' | 'glyphBottom';

type Point = Readonly<{ x: number; y: number }>;
type Bounds = Readonly<{ minX: number; minY: number; maxX: number; maxY: number }>;

export type AnatomyAnnotationRecipePrimitive =
    | Readonly<{
          kind: 'shape';
          id: string;
          source:
              | Readonly<{ type: 'glyph' }>
              | Readonly<{ type: 'contours'; indexes: readonly number[] }>
              | Readonly<{ type: 'path'; d: string }>;
          fillRule?: 'nonzero' | 'evenodd';
      }>
    | Readonly<{
          kind: 'segment';
          id: string;
          d: string;
          strokeWidth: number;
      }>
    | Readonly<{
          kind: 'guide';
          id: string;
          coordinate: AnatomyCoordinate;
      }>
    | Readonly<{
          kind: 'measure';
          id: string;
          from: AnatomyCoordinate;
          to: AnatomyCoordinate;
          anchor: 'left' | 'right';
      }>
    | Readonly<{
          kind: 'sidebearings';
          id: string;
      }>;

export type AnatomyShapePrimitive = Readonly<{
    kind: 'shape';
    id: string;
    d: string;
    fillRule: 'nonzero' | 'evenodd';
}>;

export type AnatomySegmentPrimitive = Readonly<{
    kind: 'segment';
    id: string;
    d: string;
    strokeWidth: number;
}>;

export type AnatomyGuidePrimitive = Readonly<{
    kind: 'guide';
    id: string;
    coordinate: AnatomyCoordinate;
    x1: number;
    x2: number;
    y: number;
    value: number;
}>;

export type AnatomyMeasurePrimitive = Readonly<{
    kind: 'measure';
    id: string;
    from: Point;
    to: Point;
    value: number;
    signed: true;
}>;

export type AnatomySpacePrimitive = Readonly<{
    kind: 'space';
    id: string;
    side: 'left' | 'right';
    x1: number;
    x2: number;
    y1: number;
    y2: number;
    value: number;
    negative: boolean;
}>;

export type AnatomyAnnotationPrimitive =
    | AnatomyShapePrimitive
    | AnatomySegmentPrimitive
    | AnatomyGuidePrimitive
    | AnatomyMeasurePrimitive
    | AnatomySpacePrimitive;

export type AnatomyOutlineFingerprint = Readonly<{
    unitsPerEm: number;
    advanceWidth: number;
    bbox: Bounds;
    contourCount: number;
    commandCount: number;
}>;

export type AnatomyAnnotationVerification = Readonly<{
    familyName: string;
    postscriptName: string;
    fontPackage: string;
    fontVersion: string;
    fontFile: string;
    reviewedOn: string;
}>;

export type VerifiedAnatomyExample = Readonly<{
    key: string;
    faceId: string;
    familyName: string;
    term: AnatomyTermId;
    glyph: string;
    description: string;
    verification: AnatomyAnnotationVerification;
    fingerprint: AnatomyOutlineFingerprint;
    recipe: readonly AnatomyAnnotationRecipePrimitive[];
}>;

export type AnatomyAnnotationQuery = Readonly<{
    faceId: string;
    term: AnatomyTermId;
    glyph: GlyphOutline;
    metrics: OutlineMetrics;
}>;

export type AnatomyAnnotationResult =
    | Readonly<{
          status: 'ready';
          key: string;
          example: VerifiedAnatomyExample;
          primitives: readonly AnatomyAnnotationPrimitive[];
      }>
    | Readonly<{
          status: 'unavailable';
          key: string;
          reason: 'not-registered' | 'font-mismatch' | 'outline-mismatch';
      }>;

const EB_GARAMOND_VERIFICATION = {
    familyName: 'EB Garamond',
    postscriptName: 'EBGaramond-Regular',
    fontPackage: '@fontsource/eb-garamond',
    fontVersion: '5.3.0',
    fontFile: 'eb-garamond-latin-400-normal.woff2',
    reviewedOn: '2026-09-03',
} as const satisfies AnatomyAnnotationVerification;

const GLYPH_FINGERPRINTS = {
    I: fingerprint(340, [19, -5, 322, 653], 1, 38),
    o: fingerprint(495, [35, -14, 460, 414], 2, 31),
    c: fingerprint(407, [35, -15, 372, 414], 1, 32),
    H: fingerprint(810, [37, -5, 770, 653], 1, 82),
    n: fingerprint(528, [24, -3, 505, 430], 1, 66),
    g: fingerprint(435, [11, -290, 441, 416], 3, 76),
    Q: fingerprint(763, [45, -248, 879, 664], 2, 52),
    A: fingerprint(692, [-2, -5, 697, 686], 2, 79),
    d: fingerprint(506, [35, -19, 504, 704], 2, 59),
    p: fingerprint(519, [19, -285, 484, 426], 2, 74),
    x: fingerprint(430, [10, -4, 425, 405], 1, 88),
} as const;

/**
 * Curated against the exact packaged outlines. Every entry is an
 * explicit (face, term, glyph) contract. There is deliberately no family,
 * glyph, contour, or geometric fallback.
 */
export const ANATOMY_ANNOTATION_REGISTRY = [
    example(
        'stem',
        'H',
        GLYPH_FINGERPRINTS.H,
        [
            { kind: 'segment', id: 'left-stem', d: 'M170 99L170 551', strokeWidth: 54 },
            { kind: 'segment', id: 'right-stem', d: 'M642 100L642 552', strokeWidth: 54 },
        ],
        'Les axes centraux des deux fûts du H.'
    ),
    example(
        'bowl',
        'o',
        GLYPH_FINGERPRINTS.o,
        [{ kind: 'shape', id: 'bowl', source: { type: 'glyph' } }],
        'La panse complète du o, avec son contrepoinçon préservé par le tracé composé.'
    ),
    example(
        'counter',
        'o',
        GLYPH_FINGERPRINTS.o,
        [{ kind: 'shape', id: 'counter', source: { type: 'contours', indexes: [1] } }],
        'Le contour intérieur vérifié du o.'
    ),
    example(
        'serif',
        'I',
        GLYPH_FINGERPRINTS.I,
        [
            { kind: 'segment', id: 'head-serif', d: 'M52 635Q170 652 289 624', strokeWidth: 22 },
            { kind: 'segment', id: 'foot-serif', d: 'M48 18Q170 -3 293 18', strokeWidth: 22 },
        ],
        'Les empattements de tête et de pied du I.'
    ),
    example(
        'shoulder',
        'n',
        GLYPH_FINGERPRINTS.n,
        [
            {
                kind: 'shape',
                id: 'shoulder',
                source: {
                    type: 'path',
                    d: 'M165 347Q200 380 239.5 397Q279 414 326 414Q375 414 407 374Q439 334 439 275L369 272Q369 316 344.5 340.5Q320 365 279 366Q243 366 216 354.5Q189 343 168 326Z',
                },
            },
        ],
        'La matière courbe entre le premier fût et le second montant du n.'
    ),
    example(
        'aperture',
        'c',
        GLYPH_FINGERPRINTS.c,
        [
            {
                kind: 'segment',
                id: 'aperture',
                d: 'M329 319Q359 247 361 204Q363 151 351 88',
                strokeWidth: 12,
            },
        ],
        'L’axe de l’espace ouvert entre les deux terminaisons du c.'
    ),
    example(
        'terminal',
        'c',
        GLYPH_FINGERPRINTS.c,
        [
            {
                kind: 'segment',
                id: 'upper-terminal',
                d: 'M308 330Q338 311 365 342Q384 365 360 379Q335 397 311 405',
                strokeWidth: 20,
            },
            {
                kind: 'segment',
                id: 'lower-terminal',
                d: 'M351 88Q372 100 372 79Q372 70 357 48Q341 28 319 13.5',
                strokeWidth: 20,
            },
        ],
        'Les deux fins de trait libres du c.'
    ),
    example(
        'crossbar',
        'H',
        GLYPH_FINGERPRINTS.H,
        [
            {
                kind: 'shape',
                id: 'crossbar',
                source: { type: 'path', d: 'M210 307H602V345H210Z' },
            },
        ],
        'La traverse horizontale entre les deux fûts du H.'
    ),
    example(
        'ear',
        'g',
        GLYPH_FINGERPRINTS.g,
        [
            {
                kind: 'shape',
                id: 'ear',
                source: {
                    type: 'path',
                    d: 'M306 395Q330 388 344 386.5Q358 385 373 385Q385 385 403 386.5Q421 388 428 388Q441 388 441 373Q441 364 431 354Q426 349 423 349H396Q369 349 366 341Q363 329 361 313Q360 343 344 365Q329 384 306 395Z',
                },
            },
        ],
        'L’appendice supérieur droit du g à deux étages.'
    ),
    example(
        'loop',
        'g',
        GLYPH_FINGERPRINTS.g,
        [{ kind: 'shape', id: 'loop', source: { type: 'contours', indexes: [0, 1] } }],
        'Les deux contours vérifiés qui composent la boucle inférieure du g.'
    ),
    example(
        'tail',
        'Q',
        GLYPH_FINGERPRINTS.Q,
        [
            {
                kind: 'shape',
                id: 'tail',
                source: {
                    type: 'path',
                    d: 'M744 -248Q672 -248 621.5 -227.5Q571 -207 523 -173Q484 -145 449 -119.5Q414 -94 365 -54Q330 -25 300.5 -12.5Q271 0 250 10L475 -2Q467 -4 467 -9Q467 -14 471 -18Q500 -49 530.5 -75.5Q561 -102 598 -129Q648 -165 691.5 -178.5Q735 -192 793 -192Q811 -192 826.5 -190Q842 -188 849 -185Q864 -181 868 -181Q879 -181 879 -189Q879 -198 875.5 -203Q872 -208 861 -215Q833 -232 802.5 -240Q772 -248 744 -248Z',
                },
            },
        ],
        'La queue diagonale du Q, isolée avant sa jonction avec l’ovale.'
    ),
    example(
        'ascender',
        'd',
        GLYPH_FINGERPRINTS.d,
        [
            { kind: 'guide', id: 'ascender-top', coordinate: 'glyphTop' },
            {
                kind: 'measure',
                id: 'ascender-measure',
                from: 'xHeight',
                to: 'glyphTop',
                anchor: 'right',
            },
        ],
        'La partie visible du d entre la hauteur d’x et le sommet de son contour.'
    ),
    example(
        'descender',
        'p',
        GLYPH_FINGERPRINTS.p,
        [
            { kind: 'guide', id: 'descender-bottom', coordinate: 'glyphBottom' },
            {
                kind: 'measure',
                id: 'descender-measure',
                from: 'baseline',
                to: 'glyphBottom',
                anchor: 'right',
            },
        ],
        'La partie visible du p entre la ligne de base et le bas de son contour.'
    ),
    example(
        'baseline',
        'n',
        GLYPH_FINGERPRINTS.n,
        [{ kind: 'guide', id: 'baseline', coordinate: 'baseline' }],
        'La ligne de base y = 0 du fichier de fonte.'
    ),
    example(
        'xheight',
        'x',
        GLYPH_FINGERPRINTS.x,
        [
            { kind: 'guide', id: 'x-height-line', coordinate: 'xHeight' },
            {
                kind: 'measure',
                id: 'x-height-measure',
                from: 'baseline',
                to: 'xHeight',
                anchor: 'right',
            },
        ],
        'La valeur sxHeight du fichier, mesurée depuis la ligne de base.'
    ),
    example(
        'capheight',
        'H',
        GLYPH_FINGERPRINTS.H,
        [
            { kind: 'guide', id: 'cap-height-line', coordinate: 'capHeight' },
            {
                kind: 'measure',
                id: 'cap-height-measure',
                from: 'baseline',
                to: 'capHeight',
                anchor: 'right',
            },
        ],
        'La valeur sCapHeight du fichier, mesurée depuis la ligne de base.'
    ),
    example(
        'sidebearing',
        'A',
        GLYPH_FINGERPRINTS.A,
        [{ kind: 'sidebearings', id: 'sidebearings' }],
        'Les deux approches négatives du A, entre l’origine, l’encre et la chasse.'
    ),
    ...ANATOMY_VARIANT_ANNOTATIONS,
] as const satisfies readonly VerifiedAnatomyExample[];

const REGISTRY_BY_KEY = new Map(ANATOMY_ANNOTATION_REGISTRY.map(item => [item.key, item] as const));

if (REGISTRY_BY_KEY.size !== ANATOMY_ANNOTATION_REGISTRY.length) {
    throw new Error('Clé dupliquée dans ANATOMY_ANNOTATION_REGISTRY');
}

export function anatomyAnnotationKey(faceId: string, term: AnatomyTermId, glyph: string): string {
    return `${faceId}:${term}:${glyph}`;
}

export function verifiedAnatomyExample(term: AnatomyTermId): VerifiedAnatomyExample | undefined {
    return ANATOMY_ANNOTATION_REGISTRY.find(example => example.term === term);
}

export function verifiedAnatomyExamplesFor(
    faceId: string,
    term: AnatomyTermId
): readonly VerifiedAnatomyExample[] {
    return ANATOMY_ANNOTATION_REGISTRY.filter(
        example => example.faceId === faceId && example.term === term
    );
}

export function resolveAnatomyAnnotation(query: AnatomyAnnotationQuery): AnatomyAnnotationResult {
    const key = anatomyAnnotationKey(query.faceId, query.term, query.glyph.char);
    const item = REGISTRY_BY_KEY.get(key);
    if (!item) return { status: 'unavailable', key, reason: 'not-registered' };
    if (query.metrics.familyName !== item.familyName) {
        return { status: 'unavailable', key, reason: 'font-mismatch' };
    }
    if (!matchesFingerprint(query.glyph, query.metrics, item.fingerprint)) {
        return { status: 'unavailable', key, reason: 'outline-mismatch' };
    }
    const resolved = item.recipe.map(recipe =>
        resolvePrimitive(recipe, query.glyph, query.metrics)
    );
    if (resolved.some(primitives => primitives.length === 0)) {
        return { status: 'unavailable', key, reason: 'outline-mismatch' };
    }
    return {
        status: 'ready',
        key,
        example: item,
        primitives: resolved.flat(),
    };
}

function resolvePrimitive(
    recipe: AnatomyAnnotationRecipePrimitive,
    glyph: GlyphOutline,
    metrics: OutlineMetrics
): AnatomyAnnotationPrimitive[] {
    if (recipe.kind === 'shape') {
        const d = resolveShapePath(recipe, glyph);
        return d
            ? [{ kind: 'shape', id: recipe.id, d, fillRule: recipe.fillRule ?? 'nonzero' }]
            : [];
    }
    if (recipe.kind === 'segment') return [recipe];
    if (recipe.kind === 'guide') {
        return [guidePrimitive(recipe.id, recipe.coordinate, glyph, metrics)];
    }
    if (recipe.kind === 'measure') {
        const fromY = coordinateValue(recipe.from, glyph, metrics);
        const toY = coordinateValue(recipe.to, glyph, metrics);
        const padding = metrics.unitsPerEm * 0.06;
        const x = recipe.anchor === 'left' ? glyph.bbox.minX - padding : glyph.bbox.maxX + padding;
        return [
            {
                kind: 'measure',
                id: recipe.id,
                from: { x, y: fromY },
                to: { x, y: toY },
                value: toY - fromY,
                signed: true,
            },
        ];
    }
    const leftBearing = glyph.bbox.minX;
    const rightBearing = glyph.advanceWidth - glyph.bbox.maxX;
    return [
        {
            kind: 'space',
            id: `${recipe.id}-left`,
            side: 'left',
            x1: 0,
            x2: glyph.bbox.minX,
            y1: glyph.bbox.minY,
            y2: glyph.bbox.maxY,
            value: leftBearing,
            negative: leftBearing < 0,
        },
        {
            kind: 'space',
            id: `${recipe.id}-right`,
            side: 'right',
            x1: glyph.bbox.maxX,
            x2: glyph.advanceWidth,
            y1: glyph.bbox.minY,
            y2: glyph.bbox.maxY,
            value: rightBearing,
            negative: rightBearing < 0,
        },
    ];
}

function resolveShapePath(
    recipe: Extract<AnatomyAnnotationRecipePrimitive, { kind: 'shape' }>,
    glyph: GlyphOutline
): string | null {
    if (recipe.source.type === 'glyph') return glyph.d;
    if (recipe.source.type === 'path') return recipe.source.d;
    const contours = recipe.source.indexes.map(index => glyph.contours[index]);
    if (contours.some(contour => !contour)) return null;
    return contours.map(contour => contour!.d).join('');
}

function guidePrimitive(
    id: string,
    coordinate: AnatomyCoordinate,
    glyph: GlyphOutline,
    metrics: OutlineMetrics
): AnatomyGuidePrimitive {
    const padding = metrics.unitsPerEm * 0.08;
    return {
        kind: 'guide',
        id,
        coordinate,
        x1: Math.min(0, glyph.bbox.minX) - padding,
        x2: Math.max(glyph.advanceWidth, glyph.bbox.maxX) + padding,
        y: coordinateValue(coordinate, glyph, metrics),
        value: coordinateValue(coordinate, glyph, metrics),
    };
}

function coordinateValue(
    coordinate: AnatomyCoordinate,
    glyph: GlyphOutline,
    metrics: OutlineMetrics
): number {
    switch (coordinate) {
        case 'baseline':
            return 0;
        case 'xHeight':
            return metrics.xHeight;
        case 'capHeight':
            return metrics.capHeight;
        case 'glyphTop':
            return glyph.bbox.maxY;
        case 'glyphBottom':
            return glyph.bbox.minY;
    }
}

function matchesFingerprint(
    glyph: GlyphOutline,
    metrics: OutlineMetrics,
    expected: AnatomyOutlineFingerprint
): boolean {
    const tolerance = 0.5;
    return (
        metrics.unitsPerEm === expected.unitsPerEm &&
        near(glyph.advanceWidth, expected.advanceWidth, tolerance) &&
        near(glyph.bbox.minX, expected.bbox.minX, tolerance) &&
        near(glyph.bbox.minY, expected.bbox.minY, tolerance) &&
        near(glyph.bbox.maxX, expected.bbox.maxX, tolerance) &&
        near(glyph.bbox.maxY, expected.bbox.maxY, tolerance) &&
        glyph.contours.length === expected.contourCount &&
        glyph.commands.length === expected.commandCount
    );
}

function near(actual: number, expected: number, tolerance: number): boolean {
    return Math.abs(actual - expected) <= tolerance;
}

function fingerprint(
    advanceWidth: number,
    [minX, minY, maxX, maxY]: readonly [number, number, number, number],
    contourCount: number,
    commandCount: number
): AnatomyOutlineFingerprint {
    return {
        unitsPerEm: 1000,
        advanceWidth,
        bbox: { minX, minY, maxX, maxY },
        contourCount,
        commandCount,
    };
}

function example(
    term: AnatomyTermId,
    glyph: keyof typeof GLYPH_FINGERPRINTS,
    outlineFingerprint: AnatomyOutlineFingerprint,
    recipe: readonly AnatomyAnnotationRecipePrimitive[],
    description: string
): VerifiedAnatomyExample {
    return {
        key: anatomyAnnotationKey('garamond', term, glyph),
        faceId: 'garamond',
        familyName: EB_GARAMOND_VERIFICATION.familyName,
        term,
        glyph,
        description,
        verification: EB_GARAMOND_VERIFICATION,
        fingerprint: outlineFingerprint,
        recipe,
    };
}
