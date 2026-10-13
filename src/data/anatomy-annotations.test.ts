import { describe, expect, it } from 'vitest';
import { ANATOMY_TERMS, type AnatomyTermId } from './anatomy';
import {
    ANATOMY_ANNOTATION_REGISTRY,
    resolveAnatomyAnnotation,
    verifiedAnatomyExample,
    verifiedAnatomyExamplesFor,
    type VerifiedAnatomyExample,
} from './anatomy-annotations';
import { matchingGlyph, matchingMetrics } from '../test/anatomy-annotations-fixture';

describe('verified anatomy annotation registry', () => {
    it('contains one explicit canonical example for every anatomy term', () => {
        const expectedTerms = ANATOMY_TERMS.map(term => term.id).sort();
        const registeredTerms = ANATOMY_ANNOTATION_REGISTRY.filter(
            example => example.faceId === 'garamond'
        )
            .map(example => example.term)
            .sort();
        const keys = ANATOMY_ANNOTATION_REGISTRY.map(example => example.key);

        expect(registeredTerms).toEqual(expectedTerms);
        expect(new Set(keys).size).toBe(keys.length);
        for (const term of expectedTerms) {
            expect(verifiedAnatomyExample(term)).toMatchObject({ term, faceId: 'garamond' });
        }
    });

    it('never falls back to another glyph, term, family, or outline', () => {
        const bowl = requiredExample('bowl');
        const glyph = matchingGlyph(bowl);
        const metrics = matchingMetrics(bowl);

        expect(
            resolveAnatomyAnnotation({ faceId: 'baskerville', term: 'bowl', glyph, metrics })
        ).toEqual({
            status: 'unavailable',
            key: 'baskerville:bowl:o',
            reason: 'not-registered',
        });
        expect(
            resolveAnatomyAnnotation({
                faceId: 'garamond',
                term: 'bowl',
                glyph: { ...glyph, char: 'd' },
                metrics,
            })
        ).toMatchObject({ status: 'unavailable', reason: 'not-registered' });
        expect(
            resolveAnatomyAnnotation({
                faceId: 'garamond',
                term: 'bowl',
                glyph,
                metrics: { ...metrics, familyName: 'Different Garamond' },
            })
        ).toMatchObject({ status: 'unavailable', reason: 'font-mismatch' });
        expect(
            resolveAnatomyAnnotation({
                faceId: 'garamond',
                term: 'bowl',
                glyph: { ...glyph, advanceWidth: glyph.advanceWidth + 2 },
                metrics,
            })
        ).toMatchObject({ status: 'unavailable', reason: 'outline-mismatch' });
    });

    it('resolves every registered recipe into at least one SVG primitive', () => {
        for (const example of ANATOMY_ANNOTATION_REGISTRY) {
            const result = resolveAnatomyAnnotation({
                faceId: example.faceId,
                term: example.term,
                glyph: matchingGlyph(example),
                metrics: matchingMetrics(example),
            });
            expect(result.status, example.key).toBe('ready');
            if (result.status !== 'ready')
                throw new Error(`${example.key}: annotation unavailable`);
            expect(result.primitives.length, example.key).toBeGreaterThan(0);
        }
    });

    it('preserves the compound o path for the bowl and selects only its verified counter contour', () => {
        const example = requiredExample('bowl');
        const glyph = matchingGlyph(example);
        const metrics = matchingMetrics(example);
        const bowl = resolveAnatomyAnnotation({ faceId: 'garamond', term: 'bowl', glyph, metrics });
        const counter = resolveAnatomyAnnotation({
            faceId: 'garamond',
            term: 'counter',
            glyph,
            metrics,
        });

        expect(bowl).toMatchObject({
            status: 'ready',
            primitives: [{ kind: 'shape', d: glyph.d, fillRule: 'nonzero' }],
        });
        expect(counter).toMatchObject({
            status: 'ready',
            primitives: [{ kind: 'shape', d: glyph.contours[1].d }],
        });
    });

    it('derives guides and signed measures from the supplied font metrics', () => {
        const example = requiredExample('xheight');
        const glyph = matchingGlyph(example);
        const metrics = { ...matchingMetrics(example), xHeight: 437 };
        const result = resolveAnatomyAnnotation({
            faceId: example.faceId,
            term: example.term,
            glyph,
            metrics,
        });

        expect(result).toMatchObject({
            status: 'ready',
            primitives: [
                { kind: 'guide', coordinate: 'xHeight', y: 437, value: 437 },
                { kind: 'measure', from: { y: 0 }, to: { y: 437 }, value: 437, signed: true },
            ],
        });
    });

    it('measures visible ascenders and descenders against glyph bounds, not hhea bounds', () => {
        const ascender = requiredExample('ascender');
        const ascenderGlyph = matchingGlyph(ascender);
        const ascenderResult = resolveAnatomyAnnotation({
            faceId: ascender.faceId,
            term: ascender.term,
            glyph: ascenderGlyph,
            metrics: matchingMetrics(ascender),
        });
        expect(ascenderResult).toMatchObject({
            status: 'ready',
            primitives: [
                { kind: 'guide', coordinate: 'glyphTop', y: 704 },
                { kind: 'measure', from: { y: 400 }, to: { y: 704 }, value: 304 },
            ],
        });

        const descender = requiredExample('descender');
        const descenderGlyph = matchingGlyph(descender);
        const descenderResult = resolveAnatomyAnnotation({
            faceId: descender.faceId,
            term: descender.term,
            glyph: descenderGlyph,
            metrics: matchingMetrics(descender),
        });
        expect(descenderResult).toMatchObject({
            status: 'ready',
            primitives: [
                { kind: 'guide', coordinate: 'glyphBottom', y: -285 },
                { kind: 'measure', from: { y: 0 }, to: { y: -285 }, value: -285 },
            ],
        });
    });

    it('limits sidebearing spaces to the glyph bounding box', () => {
        const example = requiredExample('sidebearing');
        const glyph = {
            ...matchingGlyph(example),
            leftBearing: 999,
            rightBearing: 999,
        };
        const result = resolveAnatomyAnnotation({
            faceId: example.faceId,
            term: example.term,
            glyph,
            metrics: matchingMetrics(example),
        });

        expect(result).toMatchObject({
            status: 'ready',
            primitives: [
                { kind: 'space', y1: -5, y2: 686, value: -2 },
                { kind: 'space', y1: -5, y2: 686, value: -5 },
            ],
        });
    });

    it('exposes family-specific availability', () => {
        expect(verifiedAnatomyExamplesFor('garamond', 'ear')).toHaveLength(1);
        expect(verifiedAnatomyExamplesFor('times', 'ear')).toHaveLength(1);
        expect(verifiedAnatomyExamplesFor('gill', 'ear')).toEqual([]);
    });
});

function requiredExample(term: AnatomyTermId): VerifiedAnatomyExample {
    const example = verifiedAnatomyExample(term);
    if (!example) throw new Error(`Missing fixture for ${term}`);
    return example;
}
