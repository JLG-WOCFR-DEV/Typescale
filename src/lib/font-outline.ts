import type { PathCommand } from 'fontkit';
import { useSyncExternalStore } from 'react';
import { FACE_BOLD_FILES, FACE_FILES } from '../data/font-files';
import { referenceBuffer, useReferenceFonts, getReferenceSnapshot } from './reference-fonts';
import { parseOutlineFace } from './outline-client';
import { clusterXs, rayHit, type Pt } from './path-geom';

export type OutlineMetrics = {
    unitsPerEm: number;
    ascent: number;
    descent: number;
    capHeight: number;
    xHeight: number;
    lineGap: number;
    familyName: string;
    capFromOs2: boolean;
    xFromOs2: boolean;
};

export type GlyphContour = {
    d: string;
    area: number;
    hole: boolean;
    samples: Pt[];
    bbox: { minX: number; minY: number; maxX: number; maxY: number };
};

export type GlyphOutline = {
    char: string;
    d: string;
    commands: PathCommand[];
    contours: GlyphContour[];
    advanceWidth: number;
    bbox: { minX: number; minY: number; maxX: number; maxY: number };
    leftBearing: number;
    rightBearing: number;
};

export type FileAxis = {
    tag: string;
    name: string;
    min: number;
    default: number;
    max: number;
};

export type FileNameRecords = {
    family?: string;
    subfamily?: string;
    full?: string;
    postScript?: string;
    version?: string;
    copyright?: string;
    license?: string;
    licenseUrl?: string;
};

export type OutlineKind = 'quadratic' | 'cubic' | 'mixed' | 'empty';

export type FileSheet = {
    type: 'TTF' | 'WOFF' | 'WOFF2';
    familyName: string;
    postscriptName: string;
    unitsPerEm: number;
    numGlyphs: number;
    features: string[];
    axes: FileAxis[];
    outline: OutlineKind;
    /** Selected name-table strings exposed by fontkit; not every localized record. */
    nameRecords?: FileNameRecords;
    /** Metadata from the post table. It does not prove how the outlines were drawn. */
    italicAngle?: number;
    /** Nominal Unicode cmap coverage. It does not establish language support. */
    codePoints?: number[];
    /** Nominal cmap glyph IDs and optional parser-exposed names, before shaping. */
    nominalGlyphs?: Record<string, { id: number; name?: string }>;
    /** Top-level directory tags only; table payload semantics are not validated. */
    tables?: string[];
};

export type LayoutOpts = {
    /** Table GPOS `kern` via fontkit — pas HarfBuzz, pas le CSS. */
    kern?: boolean;
    /** Interlettrage uniforme, en em, entre glyphes (pas après le dernier). */
    trackingEm?: number;
};

export type ShapedGlyph = {
    char: string;
    x: number;
    advance: number;
    xOffset: number;
    outline: GlyphOutline | null;
};

export type ShapedRun = {
    glyphs: ShapedGlyph[];
    width: number;
    kern: boolean;
};

export type LoadedFace = {
    metrics: OutlineMetrics;
    sheet: FileSheet;
    glyph: (char: string) => GlyphOutline | null;
    /** Faux si le code point tombe sur .notdef. */
    hasGlyph: (char: string) => boolean;
    /** Chasse brute (hmtx), y compris l’espace — pas de GPOS / kern. */
    advance: (char: string) => number;
    /** Mise en page fontkit. Ligatures coupées pour isoler le crénage. */
    layout: (text: string, opts?: LayoutOpts) => ShapedRun;
};

const cache = new Map<string, Promise<LoadedFace>>();
const localCache = new WeakMap<ArrayBuffer, Promise<LoadedFace>>();

class MissingOutlineFileError extends Error {
    constructor(fileId: string) {
        super(`No exact font file for ${fileId}`);
        this.name = 'MissingOutlineFileError';
    }
}

function bundledOutlineUrl(fileId: string): string | undefined {
    fileId = fileId.replace(/^bundled:/, '');
    if (fileId.endsWith('-bold-italic')) return undefined;
    if (fileId.endsWith('-bold')) return FACE_BOLD_FILES[fileId.slice(0, -5)];
    return FACE_FILES[fileId];
}

function dropIfRejected<K>(
    map: { get(key: K): Promise<LoadedFace> | undefined; delete(key: K): boolean },
    key: K,
    job: Promise<LoadedFace>
) {
    job.catch(() => {
        if (map.get(key) === job) map.delete(key);
    });
    return job;
}

function forgetFaceOutline(faceId: string) {
    const local = referenceBuffer(faceId);
    if (local) localCache.delete(local);
    cache.delete(faceId);
}

export function loadFaceOutline(
    faceId: string,
    options: { signal?: AbortSignal } = {}
): Promise<LoadedFace> {
    // Curated lessons retain the exact files used to verify their annotations.
    const local = faceId.startsWith('bundled:') ? undefined : referenceBuffer(faceId);
    if (local) {
        let parsed = localCache.get(local);
        if (!parsed) {
            parsed = parseOutlineFace(local, options.signal);
            localCache.set(local, parsed);
            dropIfRejected(localCache, local, parsed);
        }
        return parsed;
    }
    const url = bundledOutlineUrl(faceId);
    if (!url) return Promise.reject(new MissingOutlineFileError(faceId));
    const hit = cache.get(faceId);
    if (hit) return hit;
    const job = fetch(url, { signal: options.signal })
        .then(r => {
            if (!r.ok) throw new Error(`Police ${r.status}`);
            return r.arrayBuffer();
        })
        .then(ab => parseOutlineFace(ab, options.signal));
    cache.set(faceId, job);
    return dropIfRejected(cache, faceId, job);
}

export function retryFaceOutline(faceId: string) {
    forgetFaceOutline(faceId);
    const store = faceStores.get(storeKey(faceId, getReferenceSnapshot().revision));
    store?.retry();
}

export function resetFaceOutlineForTests() {
    cache.clear();
    faceStores.clear();
}

/** Corps métrique du fichier : ascent − descent + lineGap, en em. */
export function metricLineEm(m: OutlineMetrics): number {
    return (m.ascent - m.descent + m.lineGap) / m.unitsPerEm;
}

/** Blanc entre deux encres consécutives, en unités du fichier. */
export function inkGap(a: ShapedGlyph, b: ShapedGlyph): number | null {
    if (!a.outline || !b.outline) return null;
    return b.x + b.outline.bbox.minX - (a.x + a.outline.bbox.maxX);
}

export type CounterBand = {
    x: number;
    width: number;
    y0: number;
    y1: number;
};

/**
 * Contrepoinçon interne. o : le trou. n / H : l’intervalle entre astes.
 * Unités du fichier, coordonnées du glyphe.
 */
export function counterBand(glyph: GlyphOutline, y0: number, y1: number): CounterBand | null {
    const hole = glyph.contours
        .filter(c => c.hole)
        .sort((a, b) => Math.abs(b.area) - Math.abs(a.area))[0];
    if (hole) {
        const width = hole.bbox.maxX - hole.bbox.minX;
        if (width <= 0) return null;
        return {
            x: hole.bbox.minX,
            width,
            y0: hole.bbox.minY,
            y1: hole.bbox.maxY,
        };
    }
    const stems = findStems(glyph, y0, y1);
    if (stems.length < 2) return null;
    const width = stems[1].minX - stems[0].maxX;
    if (width <= 0) return null;
    return { x: stems[0].maxX, width, y0, y1 };
}

export type FaceState =
    | { status: 'loading' }
    | { status: 'ready'; face: LoadedFace }
    | {
          status: 'error';
          message: string;
          reason?: 'missing-file';
          retry: () => void;
      };

type FaceStore = {
    getSnapshot: () => FaceState;
    subscribe: (listener: () => void) => () => void;
    retry: () => void;
};

const faceStores = new Map<string, FaceStore>();

function storeKey(faceId: string, revision: number) {
    return `${faceId}:${revision}`;
}

function faceStore(faceId: string): FaceStore {
    const revision = getReferenceSnapshot().revision;
    const key = storeKey(faceId, revision);
    const existing = faceStores.get(key);
    if (existing) return existing;
    let state: FaceState = { status: 'loading' };
    let generation = 0;
    let started = false;
    let abort: AbortController | undefined;
    const listeners = new Set<() => void>();
    const publish = (next: FaceState) => {
        state = next;
        for (const listener of listeners) listener();
    };
    const load = (force = false) => {
        if (started && !force) return;
        started = true;
        abort?.abort();
        abort = new AbortController();
        const signal = abort.signal;
        const gen = ++generation;
        if (force) {
            forgetFaceOutline(faceId);
            publish({ status: 'loading' });
        }
        void loadFaceOutline(faceId, { signal }).then(
            face => {
                if (gen !== generation || getReferenceSnapshot().revision !== revision) return;
                publish({ status: 'ready', face });
            },
            (error: unknown) => {
                if (gen !== generation || getReferenceSnapshot().revision !== revision) return;
                if (error instanceof DOMException && error.name === 'AbortError') return;
                publish({
                    status: 'error',
                    message: error instanceof Error ? error.message : 'Police illisible',
                    reason: error instanceof MissingOutlineFileError ? 'missing-file' : undefined,
                    retry: () => load(true),
                });
            }
        );
    };
    const store: FaceStore = {
        getSnapshot: () => state,
        subscribe: listener => {
            listeners.add(listener);
            load(false);
            return () => listeners.delete(listener);
        },
        retry: () => load(true),
    };
    const stale: string[] = [];
    for (const oldKey of faceStores.keys()) {
        if (oldKey.startsWith(`${faceId}:`)) stale.push(oldKey);
    }
    for (const oldKey of stale) faceStores.delete(oldKey);
    faceStores.set(key, store);
    return store;
}

export function useFaceOutline(faceId: string): FaceState {
    useReferenceFonts();
    const store = faceStore(faceId);
    return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
}

export function oStress(glyph: GlyphOutline): {
    minAngle: number;
    maxAngle: number;
    minW: number;
    maxW: number;
    contrast: number;
} | null {
    const outer = glyph.contours
        .filter(c => !c.hole)
        .sort((a, b) => Math.abs(b.area) - Math.abs(a.area))[0];
    const inner = glyph.contours
        .filter(c => c.hole)
        .sort((a, b) => Math.abs(b.area) - Math.abs(a.area))[0];
    if (!outer || !inner) return null;

    const cx = (glyph.bbox.minX + glyph.bbox.maxX) / 2;
    const cy = (glyph.bbox.minY + glyph.bbox.maxY) / 2;
    let minW = Infinity;
    let maxW = 0;
    let minAngle = 0;
    let maxAngle = 0;

    for (let i = 0; i < 180; i++) {
        const ang = (i * Math.PI) / 180;
        const dir = { x: Math.cos(ang), y: Math.sin(ang) };
        const oHit = rayHit({ x: cx, y: cy }, dir, outer.samples);
        const iHit = rayHit({ x: cx, y: cy }, dir, inner.samples);
        if (!oHit || !iHit) continue;
        const w = Math.hypot(oHit.x - iHit.x, oHit.y - iHit.y);
        if (w < minW) {
            minW = w;
            minAngle = ang;
        }
        if (w > maxW) {
            maxW = w;
            maxAngle = ang;
        }
    }
    if (!isFinite(minW) || maxW === 0) return null;
    return {
        minAngle,
        maxAngle,
        minW,
        maxW,
        contrast: maxW / Math.max(minW, 0.01),
    };
}

export type StemBand = { minX: number; maxX: number };

export function stemWidthsAt(glyph: GlyphOutline, y: number): number[] {
    const xs: number[] = [];
    for (const c of glyph.contours) {
        if (c.hole) continue;
        const pts = c.samples;
        for (let i = 1; i < pts.length; i++) {
            const a = pts[i - 1];
            const b = pts[i];
            if ((a.y <= y && b.y > y) || (a.y > y && b.y <= y)) {
                const t = (y - a.y) / (b.y - a.y || 1);
                xs.push(a.x + t * (b.x - a.x));
            }
        }
    }
    xs.sort((a, b) => a - b);
    const widths: number[] = [];
    for (let i = 0; i + 1 < xs.length; i += 2) {
        widths.push(xs[i + 1] - xs[i]);
    }
    return widths.filter(w => w > 0);
}

export function findStems(glyph: GlyphOutline, y0: number, y1: number): StemBand[] {
    const xs: number[] = [];
    for (const c of glyph.contours) {
        if (c.hole) continue;
        const pts = c.samples;
        for (let i = 1; i < pts.length; i++) {
            const a = pts[i - 1];
            const b = pts[i];
            const midY = (a.y + b.y) / 2;
            if (midY < y0 || midY > y1) continue;
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            if (Math.abs(dx) < Math.abs(dy) * 0.4) {
                xs.push((a.x + b.x) / 2);
            }
        }
    }
    const gap = Math.max(12, (glyph.bbox.maxX - glyph.bbox.minX) * 0.08);
    return clusterXs(xs, gap).flatMap(band =>
        band.max - band.min < gap * 4 ? [{ minX: band.min, maxX: band.max }] : []
    );
}
