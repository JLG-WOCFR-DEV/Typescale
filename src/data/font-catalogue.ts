import { FACE_BOLD_FILES, FACE_FILES } from './font-files';
import type { Face, FaceId } from './library';

export type FontCutSlot = 'regular' | 'italic' | 'bold' | 'boldItalic';

export type UnknownFontMetadata = {
    status: 'unknown';
};

export type VerifiedFontMetadata<T> = {
    status: 'verified';
    value: T;
    evidence: 'bundled-manifest' | 'font-inspection';
};

export type FontMetadata<T> = UnknownFontMetadata | VerifiedFontMetadata<T>;

export type FontFileProvenance =
    | {
          kind: 'bundled';
          packageName: string;
      }
    | {
          kind: 'local-import';
          fileName: string;
          storage: 'local' | 'memory' | 'project';
      };

export type FontCatalogueCut = {
    slot: FontCutSlot;
    /** CSS assignment only; it does not prove how an imported design was constructed. */
    style: 'normal' | 'italic';
    weight: 400 | 700;
    familyName: string;
    fileName?: string;
    /** URL for bundled files, or a content hash when an imported file was hashed. */
    fileIdentity?: string;
    provenance: FontFileProvenance;
    version: FontMetadata<string>;
    license: FontMetadata<string>;
    axes: FontMetadata<readonly string[]>;
    languages: FontMetadata<readonly string[]>;
    features: FontMetadata<readonly string[]>;
    italicConstruction: FontMetadata<'italic' | 'oblique' | 'roman'>;
    smallCaps: FontMetadata<boolean>;
    tabularFigures: FontMetadata<boolean>;
};

export type FontCatalogueEntry = {
    /** Stable identifier used by saved projects and course routes. */
    courseFaceId: FaceId;
    /** Historical family or genre being taught. */
    courseFamily: string;
    /** Digital family that supplies the currently rendered files. */
    renderedFamily: string;
    cssFamily: string;
    relationship: 'course-family' | 'teaching-substitute' | 'local-reference';
    cuts: readonly FontCatalogueCut[];
};

export type CatalogueReferenceFont = {
    faceId: FaceId;
    slot: FontCutSlot;
    familyName: string;
    name: string;
    storage: 'local' | 'memory' | 'project';
    contentHash?: string;
    buffer?: ArrayBuffer;
};

const UNKNOWN = { status: 'unknown' } as const;

const BUNDLED_FAMILIES: Record<FaceId, { familyName: string; packageName: string }> = {
    garamond: { familyName: 'EB Garamond', packageName: '@fontsource/eb-garamond' },
    jenson: {
        familyName: 'Cormorant Garamond',
        packageName: '@fontsource/cormorant-garamond',
    },
    baskerville: {
        familyName: 'Libre Baskerville',
        packageName: '@fontsource/libre-baskerville',
    },
    times: { familyName: 'Source Serif 4', packageName: '@fontsource/source-serif-4' },
    didot: { familyName: 'Bodoni Moda', packageName: '@fontsource/bodoni-moda' },
    slab: { familyName: 'Roboto Slab', packageName: '@fontsource/roboto-slab' },
    franklin: { familyName: 'Libre Franklin', packageName: '@fontsource/libre-franklin' },
    futura: { familyName: 'Jost', packageName: '@fontsource/jost' },
    helvetica: { familyName: 'Inter', packageName: '@fontsource/inter' },
    gill: { familyName: 'Source Sans 3', packageName: '@fontsource/source-sans-3' },
    frutiger: { familyName: 'Source Sans 3', packageName: '@fontsource/source-sans-3' },
    courier: { familyName: 'Courier Prime', packageName: '@fontsource/courier-prime' },
    fraunces: { familyName: 'Fraunces', packageName: '@fontsource/fraunces' },
    inter: { familyName: 'Inter', packageName: '@fontsource/inter' },
};

function cutCoordinates(slot: FontCutSlot) {
    return {
        style:
            slot === 'italic' || slot === 'boldItalic' ? ('italic' as const) : ('normal' as const),
        weight: slot === 'bold' || slot === 'boldItalic' ? (700 as const) : (400 as const),
    };
}

function bundledCuts(faceId: FaceId): FontCatalogueCut[] {
    const source = BUNDLED_FAMILIES[faceId];
    const files: Partial<Record<FontCutSlot, string>> = {
        regular: FACE_FILES[faceId],
        italic: FACE_FILES[`${faceId}-italic`],
        bold: FACE_BOLD_FILES[faceId],
    };
    return (Object.entries(files) as [FontCutSlot, string | undefined][]).flatMap(([slot, url]) =>
        url
            ? [
                  {
                      slot,
                      ...cutCoordinates(slot),
                      familyName: source.familyName,
                      fileIdentity: url,
                      provenance: {
                          kind: 'bundled' as const,
                          packageName: source.packageName,
                      },
                      version: UNKNOWN,
                      license: UNKNOWN,
                      axes: UNKNOWN,
                      languages: UNKNOWN,
                      features: UNKNOWN,
                      italicConstruction: UNKNOWN,
                      smallCaps: UNKNOWN,
                      tabularFigures: UNKNOWN,
                  },
              ]
            : []
    );
}

function referenceCut(reference: CatalogueReferenceFont): FontCatalogueCut {
    return {
        slot: reference.slot,
        ...cutCoordinates(reference.slot),
        familyName: reference.familyName,
        fileName: reference.name,
        fileIdentity: reference.contentHash ? `sha256:${reference.contentHash}` : undefined,
        provenance: {
            kind: 'local-import',
            fileName: reference.name,
            storage: reference.storage,
        },
        version: UNKNOWN,
        license: UNKNOWN,
        axes: UNKNOWN,
        languages: UNKNOWN,
        features: UNKNOWN,
        italicConstruction: UNKNOWN,
        smallCaps: UNKNOWN,
        tabularFigures: UNKNOWN,
    };
}

export function fontCatalogueEntry(
    face: Face,
    references: readonly CatalogueReferenceFont[] = []
): FontCatalogueEntry {
    const local = references.filter(reference => reference.faceId === face.id);
    const cuts = bundledCuts(face.id).filter(
        cut => !local.some(reference => reference.slot === cut.slot)
    );
    cuts.push(...local.map(referenceCut));
    const regular = local.find(reference => reference.slot === 'regular');
    const bundledFamily = BUNDLED_FAMILIES[face.id].familyName;
    const renderedFamily = regular?.familyName ?? bundledFamily;
    return {
        courseFaceId: face.id,
        courseFamily: face.name,
        renderedFamily,
        cssFamily: local.length
            ? `"Atelier reference ${face.id}", ${face.cssFamily}`
            : face.cssFamily,
        relationship: local.length
            ? 'local-reference'
            : renderedFamily === face.name
              ? 'course-family'
              : 'teaching-substitute',
        cuts,
    };
}

function buffersEqual(a?: ArrayBuffer, b?: ArrayBuffer) {
    if (!a || !b || a.byteLength !== b.byteLength) return false;
    const left = new Uint8Array(a);
    const right = new Uint8Array(b);
    return left.every((value, index) => value === right[index]);
}

function sameCut(
    a: FontCatalogueCut | undefined,
    b: FontCatalogueCut | undefined,
    referencesA: readonly CatalogueReferenceFont[] = [],
    referencesB: readonly CatalogueReferenceFont[] = []
) {
    if (!a || !b) return false;
    if (a.fileIdentity && b.fileIdentity) return a.fileIdentity === b.fileIdentity;
    const localA = referencesA.find(reference => reference.slot === a.slot);
    const localB = referencesB.find(reference => reference.slot === b.slot);
    return buffersEqual(localA?.buffer, localB?.buffer);
}

export function sameRenderedRegularFile(
    a: FontCatalogueEntry,
    b: FontCatalogueEntry,
    referencesA: readonly CatalogueReferenceFont[] = [],
    referencesB: readonly CatalogueReferenceFont[] = []
) {
    return sameCut(
        a.cuts.find(cut => cut.slot === 'regular'),
        b.cuts.find(cut => cut.slot === 'regular'),
        referencesA.filter(reference => reference.faceId === a.courseFaceId),
        referencesB.filter(reference => reference.faceId === b.courseFaceId)
    );
}

export function sameFontFileSet(a: FontCatalogueEntry, b: FontCatalogueEntry) {
    if (a.cuts.length !== b.cuts.length) return false;
    return a.cuts.every(cut => {
        const other = b.cuts.find(candidate => candidate.slot === cut.slot);
        return !!cut.fileIdentity && cut.fileIdentity === other?.fileIdentity;
    });
}

/** Keeps the first course entry for each actual regular file. Callers may retain the full list for role studies. */
export function deduplicateCatalogue(entries: readonly FontCatalogueEntry[]) {
    return entries.filter(
        (entry, index) =>
            !entries.slice(0, index).some(candidate => sameRenderedRegularFile(candidate, entry))
    );
}
