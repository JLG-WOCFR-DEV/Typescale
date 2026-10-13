import { describe, expect, it } from 'vitest';
import { FACES } from './library';
import {
    deduplicateCatalogue,
    fontCatalogueEntry,
    sameFontFileSet,
    sameRenderedRegularFile,
    type CatalogueReferenceFont,
} from './font-catalogue';

const face = (id: (typeof FACES)[number]['id']) => FACES.find(item => item.id === id)!;

describe('font catalogue', () => {
    it('offers Inter under its own name using the existing bundled cuts', () => {
        const inter = fontCatalogueEntry(face('inter'));
        expect(inter).toMatchObject({
            courseFaceId: 'inter',
            courseFamily: 'Inter',
            renderedFamily: 'Inter',
            relationship: 'course-family',
        });
        expect(inter.cuts.map(cut => cut.slot)).toEqual(['regular', 'italic', 'bold']);
        expect(sameFontFileSet(inter, fontCatalogueEntry(face('helvetica')))).toBe(true);
        expect(face('inter').substitute).toBeUndefined();
    });

    it('separates the course family from the actual rendered family', () => {
        const helvetica = fontCatalogueEntry(face('helvetica'));
        expect(helvetica).toMatchObject({
            courseFaceId: 'helvetica',
            courseFamily: 'Helvetica',
            renderedFamily: 'Inter',
            relationship: 'teaching-substitute',
        });
        expect(helvetica.cuts.map(cut => cut.slot)).toEqual(['regular', 'italic', 'bold']);
        expect(helvetica.cuts[0]).toMatchObject({
            provenance: { kind: 'bundled', packageName: '@fontsource/inter' },
            license: { status: 'unknown' },
            features: { status: 'unknown' },
            italicConstruction: { status: 'unknown' },
            smallCaps: { status: 'unknown' },
            tabularFigures: { status: 'unknown' },
        });
    });

    it('identifies Gill and Frutiger as the same rendered regular file', () => {
        const gill = fontCatalogueEntry(face('gill'));
        const frutiger = fontCatalogueEntry(face('frutiger'));
        expect(sameRenderedRegularFile(gill, frutiger)).toBe(true);
        expect(sameFontFileSet(gill, frutiger)).toBe(true);
        expect(deduplicateCatalogue([gill, frutiger])).toEqual([gill]);
        expect(gill.courseFamily).not.toBe(frutiger.courseFamily);
    });

    it('uses imported file identity and keeps uninspected metadata unknown', () => {
        const local: CatalogueReferenceFont = {
            faceId: 'helvetica',
            slot: 'regular',
            familyName: 'Neue Haas Grotesk Text',
            name: 'NHG-Regular.otf',
            storage: 'local',
            contentHash: 'abc123',
        };
        const entry = fontCatalogueEntry(face('helvetica'), [local]);
        expect(entry).toMatchObject({
            courseFamily: 'Helvetica',
            renderedFamily: 'Neue Haas Grotesk Text',
            relationship: 'local-reference',
        });
        expect(entry.cuts.find(cut => cut.slot === 'regular')).toMatchObject({
            fileIdentity: 'sha256:abc123',
            provenance: { kind: 'local-import', fileName: 'NHG-Regular.otf' },
            version: { status: 'unknown' },
            axes: { status: 'unknown' },
            languages: { status: 'unknown' },
        });
    });

    it('can compare legacy local references by exact bytes when no hash exists', () => {
        const bytes = new Uint8Array([1, 2, 3]).buffer;
        const first: CatalogueReferenceFont = {
            faceId: 'gill',
            slot: 'regular',
            familyName: 'Local family',
            name: 'local.ttf',
            storage: 'memory',
            buffer: bytes,
        };
        const second: CatalogueReferenceFont = {
            ...first,
            faceId: 'frutiger',
            buffer: bytes.slice(0),
        };
        expect(
            sameRenderedRegularFile(
                fontCatalogueEntry(face('gill'), [first]),
                fontCatalogueEntry(face('frutiger'), [second]),
                [first],
                [second]
            )
        ).toBe(true);
        const different = { ...second, buffer: new Uint8Array([4, 5, 6]).buffer };
        const mixed = [first, different];
        expect(
            sameRenderedRegularFile(
                fontCatalogueEntry(face('gill'), mixed),
                fontCatalogueEntry(face('frutiger'), mixed),
                mixed,
                mixed
            )
        ).toBe(false);
        const entry = fontCatalogueEntry(face('gill'), [first]);
        expect(deduplicateCatalogue([entry])).toEqual([entry]);
    });
});
