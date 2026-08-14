import { useCallback, useEffect, useState } from "react";
import type { TdGlyph } from "./td-outline";

const KEY = "atelier-td-font-v2";

export type TdDraft = {
  faceId: string;
  familyName: string;
  glyphs: TdGlyph[];
  bold: TdGlyph[];
};

function read(): TdDraft | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const d = JSON.parse(raw) as TdDraft;
    return { ...d, bold: d.bold ?? [] };
  } catch {
    return null;
  }
}

function write(draft: TdDraft) {
  sessionStorage.setItem(KEY, JSON.stringify(draft));
}

export function useTdDraft(faceId: string): {
  glyphs: TdGlyph[];
  bold: TdGlyph[];
  upsert: (glyph: TdGlyph) => void;
  upsertMany: (list: TdGlyph[]) => void;
  setMasters: (regular: TdGlyph[], bold: TdGlyph[]) => void;
  remove: (char: string) => void;
  clear: () => void;
} {
  const [glyphs, setGlyphs] = useState<TdGlyph[]>([]);
  const [bold, setBold] = useState<TdGlyph[]>([]);

  useEffect(() => {
    const d = read();
    if (d?.faceId === faceId) {
      setGlyphs(d.glyphs);
      setBold(d.bold ?? []);
    } else {
      setGlyphs([]);
      setBold([]);
    }
  }, [faceId]);

  const persist = useCallback(
    (next: TdGlyph[], nextBold: TdGlyph[]) => {
      setGlyphs(next);
      setBold(nextBold);
      write({ faceId, familyName: "Atelier TD", glyphs: next, bold: nextBold });
    },
    [faceId],
  );

  const upsert = useCallback(
    (glyph: TdGlyph) => {
      persist([...glyphs.filter((g) => g.char !== glyph.char), glyph], bold);
    },
    [glyphs, bold, persist],
  );

  const upsertMany = useCallback(
    (list: TdGlyph[]) => {
      const map = new Map(glyphs.map((g) => [g.char, g]));
      for (const g of list) map.set(g.char, g);
      persist([...map.values()], bold);
    },
    [glyphs, bold, persist],
  );

  const setMasters = useCallback(
    (regular: TdGlyph[], nextBold: TdGlyph[]) => {
      persist(regular, nextBold);
    },
    [persist],
  );

  const remove = useCallback(
    (char: string) => {
      persist(
        glyphs.filter((g) => g.char !== char),
        bold.filter((g) => g.char !== char),
      );
    },
    [glyphs, bold, persist],
  );

  const clear = useCallback(() => persist([], []), [persist]);

  return { glyphs, bold, upsert, upsertMany, setMasters, remove, clear };
}
