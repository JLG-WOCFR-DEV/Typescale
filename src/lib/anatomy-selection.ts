import {
    ANATOMY_TERMS,
    ANATOMY_TERM_SEQUENCE,
    preferredGlyph,
    type AnatomyExample,
    type AnatomyExampleId,
    type AnatomyModeId,
    type AnatomyTerm,
    type AnatomyTermId,
} from '../data/anatomy';
import type { Face, FaceId } from '../data/library';

export type AnatomyStudySelection = {
    term: AnatomyTermId;
    id: AnatomyExampleId;
};

export function anatomyFamilyLabel(face: Face): string {
    const regular = face.reference?.find(font => font.slot === 'regular');
    if (regular) return regular.familyName;
    return face.cssFamily.split(',')[0].replaceAll('"', '').trim();
}

export function resolveAnatomyMode(stored: string): AnatomyModeId {
    return stored === 'explore' ? 'explore' : 'learn';
}

export function activeAnatomyTerm(termId: AnatomyTermId): AnatomyTerm {
    return ANATOMY_TERMS.find(item => item.id === termId) ?? ANATOMY_TERMS[0];
}

export function canonicalExample(term: AnatomyTerm): AnatomyExample {
    return term.examples.find(example => example.id === 'canonical') ?? term.examples[0];
}

export function studyExamplesFor(term: AnatomyTerm): AnatomyExample[] {
    return term.examples.filter(example => example.id !== 'variantB');
}

export function resolveStudyExample(
    term: AnatomyTerm,
    selection: AnatomyStudySelection
): AnatomyExample {
    const canonical = canonicalExample(term);
    if (selection.term !== term.id) return canonical;
    return term.examples.find(example => example.id === selection.id) ?? canonical;
}

export function exploreCharFor(term: AnatomyTerm, storedChar: string): string {
    return term.glyphs.split(/\s+/).includes(storedChar)
        ? storedChar
        : preferredGlyph(term, storedChar);
}

export function exploreFaceIds(courseFaceId: FaceId, term: AnatomyTerm): FaceId[] {
    return [...new Set([courseFaceId, ...term.examples.map(example => example.faceId)])];
}

export function resolveExploreFaceId(
    available: readonly FaceId[],
    requested: FaceId,
    fallback: FaceId
): FaceId {
    return available.includes(requested) ? requested : fallback;
}

export function anatomyNeighbors(termId: AnatomyTermId): {
    previous: AnatomyTermId | null;
    next: AnatomyTermId | null;
    index: number;
    total: number;
} {
    const index = ANATOMY_TERM_SEQUENCE.indexOf(termId);
    const total = ANATOMY_TERM_SEQUENCE.length;
    return {
        previous: index > 0 ? ANATOMY_TERM_SEQUENCE[index - 1]! : null,
        next: index >= 0 && index < total - 1 ? ANATOMY_TERM_SEQUENCE[index + 1]! : null,
        index: index < 0 ? 0 : index,
        total,
    };
}

export function charWhenSelectingTerm({
    mode,
    nextTerm,
    storedChar,
}: {
    mode: AnatomyModeId;
    nextTerm: AnatomyTerm;
    storedChar: string;
}): string {
    return mode === 'learn'
        ? canonicalExample(nextTerm).char
        : preferredGlyph(nextTerm, storedChar);
}

export function charWhenSelectingMode({
    nextMode,
    term,
    canonicalChar,
    displayChar,
}: {
    nextMode: AnatomyModeId;
    term: AnatomyTerm;
    canonicalChar: string;
    displayChar: string;
}): string {
    return nextMode === 'learn' ? canonicalChar : preferredGlyph(term, displayChar);
}

export function formatAnatomyMetric(value: number, signed = false): string {
    const rounded = Math.round(value);
    return signed && rounded > 0 ? `+${rounded}` : String(rounded).replace('-', '−');
}
