import { describe, expect, it } from "vitest";
import { parseAtelierBundle } from "./atelier-bundle";

describe("parseAtelierBundle", () => {
  it("rejects malformed glyph slots", () => {
    expect(
      parseAtelierBundle(
        JSON.stringify({ format: "atelier-td-v1", familyName: "Test", glyphs: { n: null } }),
      ),
    ).toBeNull();
  });

  it("rejects keys that are not one Unicode character", () => {
    expect(
      parseAtelierBundle(
        JSON.stringify({
          format: "atelier-td-v1",
          familyName: "Test",
          glyphs: { "../../escape": { regular: "<svg/>" } },
        }),
      ),
    ).toBeNull();
  });
});
