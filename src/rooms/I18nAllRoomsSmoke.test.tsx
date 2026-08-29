import type { ComponentType } from "react";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FACES, type Face } from "../data/library";
import { i18n } from "../i18n/config";
import { AnatomyRoom } from "./AnatomyRoom";
import { AppariementRoom } from "./AppariementRoom";
import { ApprocheRoom } from "./ApprocheRoom";
import { ClassificationRoom } from "./ClassificationRoom";
import { CompositionRoom } from "./CompositionRoom";
import { DuctusRoom } from "./DuctusRoom";
import { EchelleRoom } from "./EchelleRoom";
import { EpreuveRoom } from "./EpreuveRoom";
import { EspaceRoom } from "./EspaceRoom";
import { FigmaRoom } from "./FigmaRoom";
import { FileRoom } from "./FileRoom";
import { FonteRoom } from "./FonteRoom";
import { ItaliqueRoom } from "./ItaliqueRoom";
import { MachineRoom } from "./MachineRoom";
import { NeuralRoom } from "./NeuralRoom";
import { OptiqueRoom } from "./OptiqueRoom";
import { RasterRoom } from "./RasterRoom";
import { SpecimenRoom } from "./SpecimenRoom";
import { VariableFontRoom } from "./VariableFontRoom";
import { WritingRoom } from "./WritingRoom";

vi.mock("../lib/font-outline", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../lib/font-outline")>();
  return {
    ...actual,
    useFaceOutline: () => ({ status: "loading" as const }),
  };
});

vi.mock("../lib/raster", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../lib/raster")>();
  return {
    ...actual,
    rasterGlyph: vi.fn().mockResolvedValue({ width: 1, height: 1, data: [] }),
    paintBitmap: vi.fn(),
  };
});

const ROOMS: Array<[string, ComponentType<{ face: Face }>]> = [
  ["specimen", SpecimenRoom],
  ["ductus", DuctusRoom],
  ["writing", WritingRoom],
  ["anatomy", AnatomyRoom],
  ["classification", ClassificationRoom],
  ["machine", MachineRoom],
  ["file", FileRoom],
  ["raster", RasterRoom],
  ["spacing", EspaceRoom],
  ["scale", EchelleRoom],
  ["pairing", AppariementRoom],
  ["figma", FigmaRoom],
  ["font", FonteRoom],
  ["variable", VariableFontRoom],
  ["italic", ItaliqueRoom],
  ["proof", EpreuveRoom],
  ["composition", CompositionRoom],
  ["sidebearings", ApprocheRoom],
  ["optical", OptiqueRoom],
  ["neural", NeuralRoom],
];

afterEach(cleanup);

describe.each(["fr", "en"] as const)("all rooms in %s", (locale) => {
  it("renders all 20 rooms with named interactive controls", async () => {
    await i18n.changeLanguage(locale);

    for (const [name, Room] of ROOMS) {
      const { container, unmount } = render(<Room face={FACES[0]} />);
      expect(container.firstElementChild, `${name} did not render`).not.toBeNull();

      for (const control of container.querySelectorAll<HTMLElement>(
        "button, [role='button']",
      )) {
        const accessibleText =
          control.getAttribute("aria-label") || control.textContent?.trim();
        expect(accessibleText, `${name} has an unnamed button`).toBeTruthy();
      }

      for (const field of container.querySelectorAll<HTMLInputElement | HTMLSelectElement>(
        "input:not([type='hidden']):not([type='file']), select",
      )) {
        const named =
          field.getAttribute("aria-label") ||
          field.getAttribute("aria-labelledby") ||
          field.labels?.length;
        expect(named, `${name} has an unnamed form field`).toBeTruthy();
      }

      unmount();
    }
  });
});
