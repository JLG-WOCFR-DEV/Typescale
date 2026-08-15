import {
  create,
  type Font,
  type FontCollection,
  type Glyph,
  type PathCommand,
} from "fontkit";
import { useSyncExternalStore } from "react";
import { FACE_FILES } from "../data/font-files";
import {
  bboxOf,
  clusterXs,
  contourToSvg,
  rayHit,
  sampleCommands,
  shoelace,
  splitContours,
  type Pt,
} from "./path-geom";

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

export type OutlineKind = "quadratic" | "cubic" | "mixed" | "empty";

export type FileSheet = {
  type: Font["type"];
  familyName: string;
  postscriptName: string;
  unitsPerEm: number;
  numGlyphs: number;
  features: string[];
  axes: FileAxis[];
  outline: OutlineKind;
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

export function loadFaceOutline(faceId: string): Promise<LoadedFace> {
  const url = FACE_FILES[faceId];
  if (!url) return Promise.reject(new Error(`Pas de fichier pour ${faceId}`));
  const hit = cache.get(faceId);
  if (hit) return hit;
  const job = fetch(url)
    .then((r) => {
      if (!r.ok) throw new Error(`Police ${r.status}`);
      return r.arrayBuffer();
    })
    .then((ab) => {
      const font = create(new Uint8Array(ab) as never);
      if (isCollection(font)) {
        throw new Error("Collection TTC non supportée ici");
      }
      return wrapFont(font);
    });
  cache.set(faceId, job);
  return job;
}

function isCollection(font: Font | FontCollection): font is FontCollection {
  return "fonts" in font;
}

function wrapFont(f: Font): LoadedFace {
  const H = f.glyphForCodePoint("H".codePointAt(0)!);
  const x = f.glyphForCodePoint("x".codePointAt(0)!);
  const capFromOs2 = f.capHeight > 0;
  const xFromOs2 = f.xHeight > 0;
  const metrics: OutlineMetrics = {
    unitsPerEm: f.unitsPerEm,
    ascent: f.ascent,
    descent: f.descent,
    capHeight: capFromOs2 ? f.capHeight : H.bbox.maxY,
    xHeight: xFromOs2 ? f.xHeight : x.bbox.maxY,
    lineGap: f.lineGap,
    familyName: f.familyName,
    capFromOs2,
    xFromOs2,
  };

  return {
    metrics,
    sheet: {
      type: f.type,
      familyName: f.familyName,
      postscriptName: f.postscriptName,
      unitsPerEm: f.unitsPerEm,
      numGlyphs: f.numGlyphs,
      features: f.availableFeatures,
      axes: axesOf(f),
      outline: outlineKind(f),
    },
    hasGlyph(char: string) {
      if (!char) return false;
      return f.hasGlyphForCodePoint(char.codePointAt(0)!);
    },
    advance(char: string) {
      if (!char) return 0;
      const g = f.glyphForCodePoint(char.codePointAt(0)!);
      return g?.advanceWidth ?? 0;
    },
    glyph(char: string) {
      if (!char) return null;
      if (!f.hasGlyphForCodePoint(char.codePointAt(0)!)) return null;
      const g = f.glyphForCodePoint(char.codePointAt(0)!);
      return outlineFromGlyph(g, char);
    },
    layout(text: string, opts: LayoutOpts = {}) {
      return layoutRun(f, text, opts);
    },
  };
}

function outlineFromGlyph(g: Glyph | undefined, char: string): GlyphOutline | null {
  if (!g || !g.path.commands.length) return null;
  const groups = splitContours(g.path.commands);
  const raw = groups.map((commands) => {
    const samples = sampleCommands(commands);
    const area = shoelace(samples);
    return {
      d: contourToSvg(commands),
      area,
      hole: false,
      samples,
      bbox: bboxOf(samples),
    };
  });
  const largest = raw.reduce(
    (m, c) => (Math.abs(c.area) > Math.abs(m) ? c.area : m),
    raw[0]?.area ?? 0,
  );
  const contours: GlyphContour[] = raw.map((c) => ({
    ...c,
    hole: Math.abs(c.area) > 1 && c.area * largest < 0,
  }));
  const bbox = g.bbox;
  return {
    char,
    d: g.path.toSVG(),
    commands: g.path.commands,
    contours,
    advanceWidth: g.advanceWidth,
    bbox: {
      minX: bbox.minX,
      minY: bbox.minY,
      maxX: bbox.maxX,
      maxY: bbox.maxY,
    },
    leftBearing: bbox.minX,
    rightBearing: g.advanceWidth - bbox.maxX,
  };
}

function layoutRun(f: Font, text: string, opts: LayoutOpts): ShapedRun {
  const kern = !!opts.kern;
  const extra = (opts.trackingEm ?? 0) * f.unitsPerEm;
  const run = f.layout(text, {
    kern,
    liga: false,
    rlig: false,
    calt: false,
  });
  let x = 0;
  const glyphs: ShapedGlyph[] = run.glyphs.map((g, i) => {
    const char = g.codePoints.length
      ? String.fromCodePoint(...g.codePoints)
      : "";
    const pos = run.positions[i];
    const shaped: ShapedGlyph = {
      char,
      x: x + (pos?.xOffset ?? 0),
      advance: pos?.xAdvance ?? g.advanceWidth,
      xOffset: pos?.xOffset ?? 0,
      outline: outlineFromGlyph(g, char),
    };
    x += shaped.advance + (i < run.glyphs.length - 1 ? extra : 0);
    return shaped;
  });
  return { glyphs, width: x, kern };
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
export function counterBand(
  glyph: GlyphOutline,
  y0: number,
  y1: number,
): CounterBand | null {
  const hole = glyph.contours
    .filter((c) => c.hole)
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

function axesOf(f: Font): FileAxis[] {
  return Object.entries(f.variationAxes).flatMap(([tag, axis]) =>
    axis ? [{ tag, ...axis }] : [],
  );
}

function outlineKind(f: Font): OutlineKind {
  const g =
    f.glyphForCodePoint("a".codePointAt(0)!) ??
    f.glyphForCodePoint("o".codePointAt(0)!);
  if (!g?.path.commands.length) return "empty";
  let q = false;
  let c = false;
  for (const cmd of g.path.commands) {
    if (cmd.command === "quadraticCurveTo") q = true;
    if (cmd.command === "bezierCurveTo") c = true;
  }
  if (q && c) return "mixed";
  if (c) return "cubic";
  if (q) return "quadratic";
  return "empty";
}

type FaceState =
  | { status: "loading" }
  | { status: "ready"; face: LoadedFace }
  | { status: "error"; message: string };

type FaceStore = {
  getSnapshot: () => FaceState;
  subscribe: (listener: () => void) => () => void;
};

const faceStores = new Map<string, FaceStore>();

function faceStore(faceId: string): FaceStore {
  const existing = faceStores.get(faceId);
  if (existing) return existing;
  let state: FaceState = { status: "loading" };
  let started = false;
  const listeners = new Set<() => void>();
  const publish = (next: FaceState) => {
    state = next;
    for (const listener of listeners) listener();
  };
  const store: FaceStore = {
    getSnapshot: () => state,
    subscribe: (listener) => {
      listeners.add(listener);
      if (!started) {
        started = true;
        void loadFaceOutline(faceId).then(
          (face) => publish({ status: "ready", face }),
          (error: unknown) => publish({
            status: "error",
            message: error instanceof Error ? error.message : "Police illisible",
          }),
        );
      }
      return () => listeners.delete(listener);
    },
  };
  faceStores.set(faceId, store);
  return store;
}

export function useFaceOutline(faceId: string): FaceState {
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
    .filter((c) => !c.hole)
    .sort((a, b) => Math.abs(b.area) - Math.abs(a.area))[0];
  const inner = glyph.contours
    .filter((c) => c.hole)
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
  return widths.filter((w) => w > 0);
}

export function findStems(
  glyph: GlyphOutline,
  y0: number,
  y1: number,
): StemBand[] {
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
  return clusterXs(xs, gap).flatMap((band) =>
    band.max - band.min < gap * 4
      ? [{ minX: band.min, maxX: band.max }]
      : [],
  );
}
