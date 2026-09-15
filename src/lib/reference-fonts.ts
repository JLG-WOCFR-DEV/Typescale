import { useEffect, useSyncExternalStore } from 'react';
import { FACES, type Face, type FaceId } from '../data/library';
import { MAX_FONT_IMPORT_BYTES } from './import-limits';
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
    storage: 'local' | 'memory';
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
let startup: Promise<void> | undefined;
let operation: Promise<unknown> = Promise.resolve();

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
    return {
        ...face,
        cssFamily: `"${cssFamily(face.id)}", ${face.cssFamily}`,
        reference: fonts.map(font => ({
            slot: font.slot,
            name: font.name,
            familyName: font.familyName,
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
export function referenceBuffer(fileId: string): ArrayBuffer | undefined {
    const italic = fileId.endsWith('-italic');
    const id = italic ? fileId.slice(0, -7) : fileId;
    return snapshot.fonts.find(
        font => font.faceId === id && font.slot === (italic ? 'italic' : 'regular')
    )?.buffer;
}

function validateTarget(faceId: string, slot: string): asserts slot is ReferenceSlot {
    if (!FACES.some(face => face.id === faceId) || !REFERENCE_SLOTS.includes(slot as ReferenceSlot))
        throw new Error('invalid');
}
async function inspect(file: ReferenceFontFile): Promise<string> {
    if (
        !/\.(otf|ttf|woff2?)$/i.test(file.name) ||
        file.buffer.byteLength === 0 ||
        file.buffer.byteLength > MAX_FONT_IMPORT_BYTES
    )
        throw new Error('invalid');
    const { inspectOutlineBuffer } = await import('./outline-client');
    return inspectOutlineBuffer(file.buffer);
}

// Prepare a complete style set before publishing. Missing styles use the same
// bundled files as the outline inspector, rather than synthetic local italics.
async function prepareCss(faceId: FaceId, fonts: readonly ReferenceFont[]): Promise<FontFace[]> {
    if (!fonts.some(font => font.faceId === faceId)) return [];
    const { FACE_FILES, FACE_BOLD_FILES } = await import('../data/font-files');
    return Promise.all(
        REFERENCE_SLOTS.map(async slot => {
            const imported = fonts.find(font => font.faceId === faceId && font.slot === slot);
            const italic = slot === 'italic' || slot === 'boldItalic';
            const bold = slot === 'bold' || slot === 'boldItalic';
            const fallback = italic
                ? (FACE_FILES[`${faceId}-italic`] ?? FACE_FILES[faceId])
                : bold
                  ? FACE_BOLD_FILES[faceId]
                  : FACE_FILES[faceId];
            const font = new FontFace(cssFamily(faceId), imported?.buffer ?? `url("${fallback}")`, {
                style: italic ? 'italic' : 'normal',
                weight: bold ? '700' : '400',
                display: 'swap',
            });
            return font.load();
        })
    );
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
            for (const file of await readReferenceFiles()) {
                try {
                    validateTarget(file.faceId, file.slot);
                    if (file.key !== `${file.faceId}:${file.slot}`) throw new Error('invalid');
                    durableKeys.add(file.key);
                    restored.push({
                        ...file,
                        faceId: file.faceId as FaceId,
                        slot: file.slot,
                        familyName: await inspect(file),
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
        for (const face of FACES) {
            const fonts = restored.filter(font => font.faceId === face.id);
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
        const entry: ReferenceFont = {
            ...source,
            familyName: await inspect(source),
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
        if (!entry) return;
        const next = snapshot.fonts.filter(font => font.key !== key);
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
