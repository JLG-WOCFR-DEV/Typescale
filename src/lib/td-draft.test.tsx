import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { TdGlyph } from "./td-outline";
import { useTdDraft } from "./td-draft";

const glyph: TdGlyph = {
  char: "é",
  advance: 600,
  commands: [{ command: "moveTo", args: [0, 0] }],
  source: "figma",
};

describe("useTdDraft", () => {
  it("persiste les brouillons séparément pour chaque face", () => {
    const first = renderHook(() => useTdDraft("face-a"));
    act(() => first.result.current.upsert(glyph));
    first.unmount();

    const other = renderHook(() => useTdDraft("face-b"));
    expect(other.result.current.glyphs).toEqual([]);
    other.unmount();

    const restored = renderHook(() => useTdDraft("face-a"));
    expect(restored.result.current.glyphs).toEqual([glyph]);
  });

  it("ignore un brouillon corrompu", () => {
    localStorage.setItem("atelier-td-font-v3:face-c", "{not-json");
    const result = renderHook(() => useTdDraft("face-c"));
    expect(result.result.current.glyphs).toEqual([]);
  });
});
