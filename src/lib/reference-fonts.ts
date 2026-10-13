import { useEffect, useSyncExternalStore } from 'react';
import { FACES, type Face, type FaceId } from '../data/library';
import { fontCatalogueEntry } from '../data/font-catalogue';
import { MAX_FONT_IMPORT_BYTES } from './import-limits';
import { readProjectReferenceFiles } from './project-reference-fonts';
import {
    deleteReferenceFile,
    readReferenceFiles,
    writeReferenceFile,
    type ReferenceFontFile,
} from './reference-font-storage';

export const REFERENCE_SLOTS = ['regular', 'italic', 'bold', 'boldItalic'] as const;
export type ReferenceSlot = (typeof REFERENCE_SLOTS)[number];
export type ReferenceFont = ReferenceFontFile & {
    faceId: FaceId;
    slot: ReferenceSlot;
    familyName: string;
    /** Empreinte calculée en mémoire ; les anciens enregistrements restent compatibles. */
    contentHash?: string;
    storage: 'local' | 'memory' | 'project';
};
type Snapshot = {
    revision: number;
    fonts: readonly ReferenceFont[];
    loading: boolean;
    restoreError: boolean;
};
let snapshot: Snapshot = { revision: 0, fonts: [], loading: true, restoreError: false };
const listeners = new Set<() => void>();
const cssFaces = new Map<FaceId, FontFace[]>();
const durableKeys = new Set<string>();
const projectFonts = new Map<string, ReferenceFont>();
let startup: Promise<void> | undefined;
let operation: Promise<unknown> = Promise.resolve();
let outlineInspector: Promise<typeof import('./outline-client')> | undefined;

export function subscribeReferenceFonts(listener: () => void) {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}
export const getReferenceSnapshot = () => snapshot;
function publish(
    fonts: readonly ReferenceFont[],
    loading = false,
    restoreError = snapshot.restoreError
) {
    snapshot = { revision: snapshot.revision + 1, fonts, loading, restoreError };
    listeners.forEach(listener => listener());
}
const cssFamily = (id: FaceId) => `Atelier reference ${id}`;
export function referenceFace(face: Face, references = snapshot.fonts): Face {
    const fonts = references.filter(font => font.faceId === face.id);
    if (!fonts.length) return face;
    const catalogue = fontCatalogueEntry(face, fonts);
    return {
        ...face,
        cssFamily: catalogue.cssFamily,
        renderedFamily: catalogue.renderedFamily,
        reference: fonts.map(font => ({
            slot: font.slot,
            name: font.name,
            familyName: font.familyName,
            contentHash: font.contentHash,
        })),
    };
}
export function useReferenceFonts() {
    const state = useSyncExternalStore(
        subscribeReferenceFonts,
        getReferenceSnapshot,
        getReferenceSnapshot
    );
    useEffect(() => {
        void initializeReferenceFonts();
    }, []);
    return state;
}

export function referenceFileId(faceId: string, slot: ReferenceSlot): string {
    if (slot === 'regular') return faceId;
    if (slot === 'italic') return `${faceId}-italic`;
    if (slot === 'bold') return `${faceId}-bold`;
    return `${faceId}-bold-italic`;
}

function referenceTarget(fileId: string): { faceId: string; slot: ReferenceSlot } {
    if (fileId.endsWith('-bold-italic')) {
        return { faceId: fileId.slice(0, -12), slot: 'boldItalic' };
    }
    if (fileId.endsWith('-italic')) {
        return { faceId: fileId.slice(0, -7), slot: 'italic' };
    }
    if (fileId.endsWith('-bold')) {
        return { faceId: fileId.slice(0, -5), slot: 'bold' };
    }
    return { faceId: fileId, slot: 'regular' };
}

export function referenceBuffer(fileId: string): ArrayBuffer | undefined {
    const target = referenceTarget(fileId);
    return snapshot.fonts.find(font => font.faceId === target.faceId && font.slot === target.slot)
        ?.buffer;
}

function validateTarget(faceId: string, slot: string): asserts slot is ReferenceSlot {
    if (!FACES.some(face => face.id === faceId) || !REFERENCE_SLOTS.includes(slot as ReferenceSlot))
        throw new Error('invalid');
}
async function contentHash(buffer: ArrayBuffer): Promise<string | undefined> {
    try {
        const digest = await globalThis.crypto?.subtle?.digest('SHA-256', buffer);
        if (!digest) return undefined;
        return [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, '0')).join('');
    } catch {
        return undefined;
    }
}
async function inspect(
    file: ReferenceFontFile
): Promise<{ familyName: string; contentHash?: string }> {
    if (
        !/\.(otf|ttf|woff2?)$/i.test(file.name) ||
        file.buffer.byteLength === 0 ||
        file.buffer.byteLength > MAX_FONT_IMPORT_BYTES
    )
        throw new Error('invalid');
    const { inspectOutlineBuffer } = await (outlineInspector ??= import('./outline-client'));
    const [familyName, hash] = await Promise.all([
        inspectOutlineBuffer(file.buffer),
        contentHash(file.buffer),
    ]);
    if (typeof familyName !== 'string' || !familyName.trim()) throw new Error('invalid');
    return { familyName, contentHash: hash };
}

// Install only exact files. Browser synthesis may still occur at render time,
// but the registry never presents another cut as the requested source file.
async function prepareCss(faceId: FaceId, fonts: readonly ReferenceFont[]): Promise<FontFace[]> {
    if (!fonts.some(font => font.faceId === faceId)) return [];
    const { FACE_FILES, FACE_BOLD_FILES } = await import('../data/font-files');
    const prepared = await Promise.all(
        REFERENCE_SLOTS.map(async slot => {
            const imported = fonts.find(font => font.faceId === faceId && font.slot === slot);
            const italic = slot === 'italic' || slot === 'boldItalic';
            const bold = slot === 'bold' || slot === 'boldItalic';
            const bundled =
                slot === 'regular'
                    ? FACE_FILES[faceId]
                    : slot === 'italic'
                      ? FACE_FILES[`${faceId}-italic`]
                      : slot === 'bold'
                        ? FACE_BOLD_FILES[faceId]
                        : undefined;
            const source = imported?.buffer ?? (bundled ? `url("${bundled}")` : undefined);
            if (!source) return null;
            const font = new FontFace(cssFamily(faceId), source, {
                style: italic ? 'italic' : 'normal',
                weight: bold ? '700' : '400',
                display: 'swap',
            });
            return font.load();
        })
    );
    return prepared.filter(font => font !== null);
}
function installCss(faceId: FaceId, fonts: FontFace[]) {
    cssFaces.get(faceId)?.forEach(font => document.fonts.delete(font));
    fonts.forEach(font => document.fonts.add(font));
    cssFaces.set(faceId, fonts);
}

export function initializeReferenceFonts(): Promise<void> {
    startup ??= (async () => {
        const restored: ReferenceFont[] = [];
        let restoreError = false;
        try {
            const files = await readProjectReferenceFiles();
            // Each inspection creates a worker: cap simultaneous parsers at four.
            const queues = Array.from({ length: 4 }, () => Promise.resolve());
            const inspected: (ReferenceFont | undefined)[] = Array.from(
                { length: files.length },
                () => undefined
            );
            files.forEach((file, index) => {
                const queue = index % queues.length;
                queues[queue] = queues[queue].then(async () => {
                    try {
                        validateTarget(file.faceId, file.slot);
                        if (file.key !== `${file.faceId}:${file.slot}`) throw new Error('invalid');
                        const metadata = await inspect(file);
                        inspected[index] = {
                            ...file,
                            faceId: file.faceId as FaceId,
                            slot: file.slot,
                            ...metadata,
                            storage: 'project',
                        };
                    } catch {
                        restoreError = true;
                    }
                });
            });
            await Promise.all(queues);
            inspected.forEach(font => {
                if (font) projectFonts.set(font.key, font);
            });
        } catch {
            restoreError = true;
        }
        try {
            for (const file of await readReferenceFiles()) {
                try {
                    validateTarget(file.faceId, file.slot);
                    if (file.key !== `${file.faceId}:${file.slot}`) throw new Error('invalid');
                    durableKeys.add(file.key);
                    const metadata = await inspect(file);
                    restored.push({
                        ...file,
                        faceId: file.faceId as FaceId,
                        slot: file.slot,
                        ...metadata,
                        storage: 'local',
                    });
                } catch {
                    restoreError = true;
                }
            }
        } catch {
            /* Empty or unavailable storage: importing still works for this session. */
        }
        const ready: ReferenceFont[] = [];
        // A browser import overrides only its assigned cut, leaving the local pack intact.
        const merged = new Map(projectFonts);
        restored.forEach(font => merged.set(font.key, font));
        for (const face of FACES) {
            const fonts = [...merged.values()].filter(font => font.faceId === face.id);
            if (!fonts.length) continue;
            try {
                installCss(face.id, await prepareCss(face.id, fonts));
                ready.push(...fonts);
            } catch {
                restoreError = true;
            }
        }
        publish(ready, false, restoreError);
    })();
    return startup;
}

function serialize<T>(action: () => Promise<T>): Promise<T> {
    const next = operation.then(action);
    operation = next.catch(() => undefined);
    return next;
}
export function importReferenceFont(
    faceId: FaceId,
    slot: ReferenceSlot,
    file: File
): Promise<ReferenceFont> {
    return serialize(async () => {
        await initializeReferenceFonts();
        validateTarget(faceId, slot);
        if (file.size > MAX_FONT_IMPORT_BYTES) throw new Error('size');
        const source = {
            key: `${faceId}:${slot}`,
            faceId,
            slot,
            name: file.name,
            buffer: await file.arrayBuffer(),
        };
        const metadata = await inspect(source);
        const entry: ReferenceFont = {
            ...source,
            ...metadata,
            storage: 'local',
        };
        const next = [...snapshot.fonts.filter(font => font.key !== entry.key), entry];
        const prepared = await prepareCss(faceId, next);
        try {
            await writeReferenceFile(source);
            durableKeys.add(source.key);
        } catch {
            entry.storage = 'memory';
        }
        installCss(faceId, prepared);
        publish(next);
        return entry;
    });
}
export function removeReferenceFont(key: string): Promise<void> {
    return serialize(async () => {
        await initializeReferenceFonts();
        const entry = snapshot.fonts.find(font => font.key === key);
        if (!entry || entry.storage === 'project') return;
        const next = snapshot.fonts.filter(font => font.key !== key);
        const projectFont = projectFonts.get(key);
        if (projectFont) next.push(projectFont);
        const prepared = await prepareCss(entry.faceId, next);
        // Keep the active copy if a durable removal fails; never silently restore it on reload.
        try {
            await deleteReferenceFile(key);
            durableKeys.delete(key);
        } catch {
            if (durableKeys.has(key)) throw new Error('storage');
        }
        installCss(entry.faceId, prepared);
        publish(next);
    });
}
