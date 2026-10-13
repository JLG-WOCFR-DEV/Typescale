import { describe, expect, it } from 'vitest';
import { ANATOMY_TERM_SEQUENCE, ANATOMY_TERMS } from '../data/anatomy';
import { FACES } from '../data/library';
import {
    activeAnatomyTerm,
    anatomyFamilyLabel,
    anatomyNeighbors,
    canonicalExample,
    charWhenSelectingMode,
    charWhenSelectingTerm,
    exploreCharFor,
    exploreFaceIds,
    formatAnatomyMetric,
    resolveAnatomyMode,
    resolveExploreFaceId,
    resolveStudyExample,
    studyExamplesFor,
} from './anatomy-selection';

const garamond = FACES[0]!;
const stem = activeAnatomyTerm('stem');
const shoulder = activeAnatomyTerm('shoulder');

describe('resolveAnatomyMode', () => {
    it('n’accepte qu’explore, le reste est learn', () => {
        expect(resolveAnatomyMode('explore')).toBe('explore');
        expect(resolveAnatomyMode('learn')).toBe('learn');
        expect(resolveAnatomyMode('')).toBe('learn');
        expect(resolveAnatomyMode('other')).toBe('learn');
    });
});

describe('anatomyFamilyLabel', () => {
    it('prend le nom de fichier local, sinon la famille CSS', () => {
        expect(anatomyFamilyLabel(garamond)).toBe('EB Garamond');
        expect(
            anatomyFamilyLabel({
                ...garamond,
                reference: [
                    { slot: 'regular', name: 'Garamond.otf', familyName: 'Adobe Garamond' },
                ],
            })
        ).toBe('Adobe Garamond');
    });
});

describe('study examples', () => {
    it('expose les deux variations et revient au canonique si le terme change', () => {
        expect(studyExamplesFor(stem).map(example => example.id)).toEqual([
            'canonical',
            'variantA',
            'variantB',
            'counterexample',
        ]);
        expect(canonicalExample(stem).char).toBe('H');
        expect(resolveStudyExample(stem, { term: 'stem', id: 'counterexample' }).id).toBe(
            'counterexample'
        );
        expect(resolveStudyExample(stem, { term: 'bowl', id: 'counterexample' }).id).toBe(
            'canonical'
        );
    });
});

describe('explore selection', () => {
    it('conserve un glyphe du terme, sinon le premier', () => {
        expect(exploreCharFor(stem, 'n')).toBe('n');
        expect(exploreCharFor(stem, 'Q')).toBe('H');
        expect(exploreCharFor(shoulder, 'n')).toBe('n');
    });

    it('propose les faces d’exemples plus la face du projet', () => {
        const ids = exploreFaceIds('garamond', stem);
        expect(ids[0]).toBe('garamond');
        expect(new Set(ids).size).toBe(ids.length);
        expect(resolveExploreFaceId(ids, 'baskerville', 'garamond')).toBe('baskerville');
        expect(resolveExploreFaceId(ids, 'courier', 'garamond')).toBe('garamond');
    });
});

describe('anatomyNeighbors', () => {
    it('suit la séquence des chapitres, 17 termes', () => {
        expect(ANATOMY_TERM_SEQUENCE).toHaveLength(17);
        expect(ANATOMY_TERM_SEQUENCE[0]).toBe('stem');
        expect(ANATOMY_TERM_SEQUENCE.at(-1)).toBe('capheight');
        expect(anatomyNeighbors('stem')).toMatchObject({
            previous: null,
            next: 'bowl',
            index: 0,
            total: 17,
        });
        expect(anatomyNeighbors('capheight')).toMatchObject({
            previous: 'xheight',
            next: null,
            index: 16,
            total: 17,
        });
        expect(ANATOMY_TERMS).toHaveLength(17);
    });
});

describe('charWhenSelecting', () => {
    it('prend le canonique en Apprendre, le glyphe préféré en Explorer', () => {
        expect(charWhenSelectingTerm({ mode: 'learn', nextTerm: shoulder, storedChar: 'H' })).toBe(
            'n'
        );
        expect(
            charWhenSelectingTerm({ mode: 'explore', nextTerm: shoulder, storedChar: 'n' })
        ).toBe('n');
        expect(
            charWhenSelectingMode({
                nextMode: 'learn',
                term: stem,
                canonicalChar: 'H',
                displayChar: 'n',
            })
        ).toBe('H');
        expect(
            charWhenSelectingMode({
                nextMode: 'explore',
                term: stem,
                canonicalChar: 'H',
                displayChar: 'H',
            })
        ).toBe('H');
    });
});

describe('formatAnatomyMetric', () => {
    it('signe les approches et utilise le moins typographique', () => {
        expect(formatAnatomyMetric(10, true)).toBe('+10');
        expect(formatAnatomyMetric(-5, true)).toBe('−5');
        expect(formatAnatomyMetric(1000)).toBe('1000');
    });
});
