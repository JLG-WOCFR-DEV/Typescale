import { useCallback, useState } from "react";
import type { TdGlyph } from "./td-outline";

const KEY_PREFIX = "atelier-td-font-v3:";
export const DEFAULT_FAMILY_NAME = "Atelier TD";
export type DraftStorageStatus = "saved" | "memory";

export type TdDraft = {
  faceId: string;
  familyName: string;
  glyphs: TdGlyph[];
  bold: TdGlyph[];
};

function keyFor(faceId: string): string {
  return `${KEY_PREFIX}${encodeURIComponent(faceId)}`;
}

function isGlyph(value: unknown): value is TdGlyph {
  if (!value || typeof value !== "object") return false;
  const glyph = value as Partial<TdGlyph>;
  return (
    typeof glyph.char === "string" &&
    [...glyph.char].length === 1 &&
    typeof glyph.advance === "number" &&
    Number.isFinite(glyph.advance) &&
    glyph.advance > 0 &&
    Array.isArray(glyph.commands) &&
    (glyph.source === "figma" || glyph.source === "construction")
  );
}

function read(faceId: string): TdDraft | null {
  try {
    const raw = localStorage.getItem(keyFor(faceId));
    if (!raw) return null;
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object") return null;
    const draft = value as Partial<TdDraft>;
    if (
      draft.faceId !== faceId ||
      typeof draft.familyName !== "string" ||
      !Array.isArray(draft.glyphs) ||
      !draft.glyphs.every(isGlyph) ||
      (draft.bold !== undefined &&
        (!Array.isArray(draft.bold) || !draft.bold.every(isGlyph)))
    ) {
      return null;
    }
    return {
      faceId,
      familyName: draft.familyName,
      glyphs: draft.glyphs,
      bold: draft.bold ?? [],
    };
  } catch {
    return null;
  }
}

function write(draft: TdDraft): boolean {
  try {
    localStorage.setItem(keyFor(draft.faceId), JSON.stringify(draft));
    return true;
  } catch {
    // Le TD reste utilisable en mémoire si le stockage est indisponible ou plein.
    return false;
  }
}

export function effectiveFamilyName(value: string): string {
  return value.trim().replace(/\s+/g, " ") || DEFAULT_FAMILY_NAME;
}

export function projectFileStem(value: string): string {
  return effectiveFamilyName(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "Atelier-TD";
}

export function useTdDraft(faceId: string): {
  familyName: string;
  glyphs: TdGlyph[];
  bold: TdGlyph[];
  storageStatus: DraftStorageStatus;
  setFamilyName: (familyName: string) => void;
  upsert: (glyph: TdGlyph) => void;
  upsertMany: (list: TdGlyph[]) => void;
  setMasters: (regular: TdGlyph[], bold: TdGlyph[], familyName?: string) => void;
  remove: (char: string) => void;
  clear: () => void;
} {
  const initial = useState(() => read(faceId));
  const [familyName, setFamilyNameState] = useState(
    () => initial[0]?.familyName ?? DEFAULT_FAMILY_NAME,
  );
  const [glyphs, setGlyphs] = useState<TdGlyph[]>(
    () => initial[0]?.glyphs ?? [],
  );
  const [bold, setBold] = useState<TdGlyph[]>(() => initial[0]?.bold ?? []);
  const [storageStatus, setStorageStatus] = useState<DraftStorageStatus>("saved");

  const persist = useCallback(
    (next: TdGlyph[], nextBold: TdGlyph[], nextFamilyName = familyName) => {
      const safeFamilyName = nextFamilyName.slice(0, 200);
      setFamilyNameState(safeFamilyName);
      setGlyphs(next);
      setBold(nextBold);
      const saved = write({
        faceId,
        familyName: safeFamilyName,
        glyphs: next,
        bold: nextBold,
      });
      setStorageStatus(saved ? "saved" : "memory");
    },
    [faceId, familyName],
  );

  const setFamilyName = useCallback(
    (nextFamilyName: string) => persist(glyphs, bold, nextFamilyName),
    [glyphs, bold, persist],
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
    (regular: TdGlyph[], nextBold: TdGlyph[], nextFamilyName?: string) => {
      persist(regular, nextBold, nextFamilyName);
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

  return {
    familyName,
    glyphs,
    bold,
    storageStatus,
    setFamilyName,
    upsert,
    upsertMany,
    setMasters,
    remove,
    clear,
  };
}
