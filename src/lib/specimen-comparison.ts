import { useEffect, useSyncExternalStore } from 'react';
import { fontCatalogueEntry, type CatalogueReferenceFont } from '../data/font-catalogue';
import { FACES, type FaceId } from '../data/library';
import { FACE_FILES } from '../data/font-files';
import { MAX_FONT_IMPORT_BYTES } from './import-limits';
import { readSpecimenComparison, writeSpecimenComparison } from './specimen-comparison-storage';

export function specimenFont(faceId: FaceId, references: readonly CatalogueReferenceFont[]) {
    const face = FACES.find(item => item.id === faceId)!;
    const regular = references.find(font => font.faceId === faceId && font.slot === 'regular');
    // The comparison only uses the roman cut. An imported italic must not label it as local.
    const fonts = regular ? [regular] : [];
    return {
        entry: fontCatalogueEntry(face, fonts),
        references: fonts,
        source: regular?.buffer ?? `url("${FACE_FILES[faceId]}")`,
    };
}

export type SpecimenFont = ReturnType<typeof specimenFont>;
export type Comparison = {
    pinned: SpecimenFont;
    current: SpecimenFont;
    text: string;
    size: number;
};
type Snapshot = {
    comparison: Comparison | null;
    storage: 'loading' | 'saving' | 'saved' | 'memory';
    error: 'restore' | 'save' | null;
};
const INITIAL: Snapshot = { comparison: null, storage: 'loading', error: null };
let snapshot = INITIAL;
let startup: Promise<void> | undefined;
let writes = Promise.resolve();
let revision = 0;
let epoch = 0;
let restored = false;
const listeners = new Set<() => void>();

function publish(next: Snapshot) {
    snapshot = next;
    listeners.forEach(listener => listener());
}

function copyFont(font: SpecimenFont) {
    // Keep independent bytes, not the mutable "Atelier reference" CSS alias. Replacing or
    // deleting an imported reference elsewhere must never change the pinned comparison.
    const references = font.references.map(reference => ({
        ...reference,
        buffer: reference.buffer?.slice(0),
    }));
    return specimenFont(font.entry.courseFaceId, references);
}

function storedFont(font: SpecimenFont) {
    const reference = font.references[0];
    return {
        faceId: font.entry.courseFaceId,
        reference: reference
            ? {
                  name: reference.name,
                  familyName: reference.familyName,
                  buffer: reference.buffer,
                  contentHash: reference.contentHash,
              }
            : null,
    };
}

function record(value: unknown): value is Record<string, unknown> {
    return !!value && typeof value === 'object';
}

function fontBuffer(value: unknown): value is ArrayBuffer {
    try {
        // Structured-cloned buffers can originate in another realm; instanceof is insufficient.
        const size = Object.getOwnPropertyDescriptor(
            ArrayBuffer.prototype,
            'byteLength'
        )!.get!.call(value) as number;
        return size > 0 && size <= MAX_FONT_IMPORT_BYTES;
    } catch {
        return false;
    }
}

function restoredFont(value: unknown): SpecimenFont | null {
    if (!record(value)) return null;
    const face = FACES.find(item => item.id === value.faceId);
    if (!face) return null;
    if (value.reference === null) return specimenFont(face.id, []);
    const reference = value.reference;
    if (
        !record(reference) ||
        typeof reference.name !== 'string' ||
        !reference.name ||
        reference.name.length > 512 ||
        typeof reference.familyName !== 'string' ||
        !reference.familyName ||
        reference.familyName.length > 256 ||
        !fontBuffer(reference.buffer) ||
        (reference.contentHash !== undefined &&
            (typeof reference.contentHash !== 'string' ||
                !/^[a-f0-9]{64}$/.test(reference.contentHash)))
    )
        return null;
    return specimenFont(face.id, [
        {
            faceId: face.id,
            slot: 'regular',
            storage: 'local',
            name: reference.name,
            familyName: reference.familyName,
            buffer: reference.buffer,
            contentHash: reference.contentHash,
        },
    ]);
}

function decode(value: unknown): Comparison {
    if (
        !record(value) ||
        value.version !== 1 ||
        typeof value.text !== 'string' ||
        value.text.length > 300 ||
        typeof value.size !== 'number' ||
        !Number.isFinite(value.size) ||
        value.size < 16 ||
        value.size > 72
    )
        throw new Error('Invalid comparison');
    const pinned = restoredFont(value.pinned);
    const current = restoredFont(value.current);
    if (!pinned || !current) throw new Error('Invalid comparison fonts');
    return { pinned, current, text: value.text, size: value.size };
}

export function initializeSpecimenComparison(): Promise<void> {
    const generation = epoch;
    const version = revision;
    startup ??= readSpecimenComparison()
        .then(value => {
            if (epoch !== generation || revision !== version) return;
            const comparison = value == null ? null : decode(value);
            restored = !!comparison;
            publish({ comparison, storage: 'saved', error: null });
        })
        .catch(() => {
            if (epoch === generation && revision === version)
                publish({ ...snapshot, storage: 'memory', error: 'restore' });
        });
    return startup;
}

/** Restore B once on page load; later course navigation continues to select B normally. */
export function takeRestoredComparisonFace(): FaceId | null {
    if (!restored) return null;
    restored = false;
    return snapshot.comparison?.current.entry.courseFaceId ?? null;
}

function save(comparison: Comparison | null): Promise<void> {
    const version = ++revision;
    const generation = epoch;
    const value = comparison
        ? {
              version: 1,
              pinned: storedFont(comparison.pinned),
              current: storedFont(comparison.current),
              text: comparison.text,
              size: comparison.size,
          }
        : null;
    publish({ comparison, storage: 'saving', error: null });
    // Serialize writes and skip superseded edits, avoiding repeated copies of large fonts
    // while typing. An older write can never overwrite a newer edit or a closed comparison.
    writes = writes
        .then(async () => {
            if (epoch !== generation || revision !== version) return;
            await writeSpecimenComparison(value);
            if (epoch === generation && revision === version)
                publish({ ...snapshot, storage: 'saved', error: null });
        })
        .catch(() => {
            if (epoch === generation && revision === version)
                publish({ ...snapshot, storage: 'memory', error: 'save' });
        });
    return writes;
}

export function pinSpecimen(font: SpecimenFont, text: string) {
    const previous = snapshot.comparison;
    const pinned = copyFont(font);
    return save({
        pinned,
        current: pinned,
        text: previous?.text ?? text.slice(0, 300),
        size: previous?.size ?? 36,
    });
}

export function setComparisonFont(font: SpecimenFont) {
    if (snapshot.comparison) return save({ ...snapshot.comparison, current: copyFont(font) });
}

export function swapSpecimenComparison() {
    const comparison = snapshot.comparison;
    if (comparison)
        return save({ ...comparison, pinned: comparison.current, current: comparison.pinned });
}

export function setComparisonText(text: string) {
    if (snapshot.comparison) return save({ ...snapshot.comparison, text: text.slice(0, 300) });
}

export function setComparisonSize(size: number) {
    if (snapshot.comparison && Number.isFinite(size))
        return save({ ...snapshot.comparison, size: Math.max(16, Math.min(72, size)) });
}

export function clearSpecimenComparison() {
    restored = false;
    return save(null);
}

export function retrySpecimenComparisonStorage() {
    if (snapshot.error === 'restore') {
        startup = undefined;
        publish({ ...snapshot, storage: 'loading', error: null });
        return initializeSpecimenComparison();
    }
    return save(snapshot.comparison);
}

function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}

export const getSpecimenComparison = () => snapshot.comparison;
export const getSpecimenComparisonSnapshot = () => snapshot;

/** The comparison and its imported roman files stay in this browser, outside project exports. */
export function useSpecimenComparison() {
    const state = useSyncExternalStore(
        subscribe,
        getSpecimenComparisonSnapshot,
        getSpecimenComparisonSnapshot
    );
    useEffect(() => {
        void initializeSpecimenComparison();
    }, []);
    return state;
}

export function resetSpecimenComparisonForTests() {
    epoch++;
    revision = 0;
    snapshot = INITIAL;
    startup = undefined;
    writes = Promise.resolve();
    restored = false;
}
