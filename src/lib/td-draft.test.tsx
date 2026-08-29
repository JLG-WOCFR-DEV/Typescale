import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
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

  it("expose et persiste le nom de famille du projet", () => {
    const result = renderHook(() => useTdDraft("face-name"));

    expect(result.result.current.familyName).toBe("Atelier TD");
    act(() => result.result.current.setFamilyName("Caroline Sans"));

    expect(result.result.current.familyName).toBe("Caroline Sans");
    expect(
      JSON.parse(localStorage.getItem("atelier-td-font-v3:face-name") ?? "{}"),
    ).toMatchObject({ familyName: "Caroline Sans" });
    expect(result.result.current.storageStatus).toBe("saved");
  });

  it("signale quand le stockage local est indisponible", () => {
    const setItem = vi.spyOn(localStorage, "setItem").mockImplementationOnce(() => {
      throw new DOMException("Quota exceeded", "QuotaExceededError");
    });
    const result = renderHook(() => useTdDraft("face-quota"));

    act(() => result.result.current.setFamilyName("Mémoire seulement"));

    expect(result.result.current.familyName).toBe("Mémoire seulement");
    expect(result.result.current.storageStatus).toBe("memory");
    setItem.mockRestore();
  });
});
