import type { FaceId } from './library';
import type { RoomId } from '../rooms/registry';

export type StatementKind = 'fact' | 'convention' | 'advice' | 'fileObservation' | 'simulation';
export type EvidenceReview = 'sourced' | 'expertReviewed' | 'needsReview';

export type ContentSource = {
    title: string;
    url: string;
    language: 'fr' | 'en';
    edition: string | null;
    consultedOn: string;
};

export const CONTENT_SOURCES = {
    garamondOrigins: {
        title: 'Ministère de la Culture · Qui est l’inventeur du Garamond ?',
        url: 'https://garamond.culture.gouv.fr/fr/qui-est-linventeur-du-garamond',
        language: 'fr',
        edition: null,
        consultedOn: '2026-09-19',
    },
    anatomyTerms: {
        title: 'Monotype · A Glossary of Typographic Terms and Definitions',
        url: 'https://www.monotype.com/resources/typographic-terms',
        language: 'en',
        edition: null,
        consultedOn: '2026-09-19',
    },
    cmap: {
        title: 'Microsoft · cmap — Character to Glyph Index Mapping Table',
        url: 'https://learn.microsoft.com/en-us/typography/opentype/spec/cmap',
        language: 'en',
        edition: 'OpenType 1.9.1',
        consultedOn: '2026-09-19',
    },
    shaping: {
        title: 'HarfBuzz · What is HarfBuzz?',
        url: 'https://harfbuzz.github.io/what-is-harfbuzz.html',
        language: 'en',
        edition: null,
        consultedOn: '2026-09-19',
    },
} as const satisfies Record<string, ContentSource>;

export type ContentSourceId = keyof typeof CONTENT_SOURCES;
export type EvidenceId = 'garamond' | 'counter' | 'cmap';

export type ContentEvidence = {
    id: EvidenceId;
    kind: StatementKind;
    review: EvidenceReview;
    rooms: readonly RoomId[];
    faceIds?: readonly FaceId[];
    sources: readonly ContentSourceId[];
};

// A sourced claim is not a claim of expert or learner validation.
export const CONTENT_EVIDENCE: readonly ContentEvidence[] = [
    {
        id: 'garamond',
        kind: 'fact',
        review: 'sourced',
        rooms: ['specimen', 'histoire', 'classification'],
        faceIds: ['garamond'],
        sources: ['garamondOrigins'],
    },
    {
        id: 'counter',
        kind: 'convention',
        review: 'sourced',
        rooms: ['anatomie'],
        sources: ['anatomyTerms'],
    },
    {
        id: 'cmap',
        kind: 'fact',
        review: 'sourced',
        rooms: ['fichier', 'shaping'],
        sources: ['cmap', 'shaping'],
    },
];

export function evidenceForRoom(room: RoomId, faceId: FaceId): ContentEvidence[] {
    return CONTENT_EVIDENCE.filter(
        item => item.rooms.includes(room) && (!item.faceIds || item.faceIds.includes(faceId))
    );
}
