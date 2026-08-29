import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { FACES } from "../data/library";
import { LANGUES } from "../data/composition";
import { i18n } from "../i18n/config";
import { CompositionRoom } from "./CompositionRoom";
import { FonteRoom } from "./FonteRoom";
import { SpecimenRoom } from "./SpecimenRoom";

vi.mock("../lib/font-outline", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../lib/font-outline")>();
  return {
    ...actual,
    useFaceOutline: () => ({ status: "loading" as const }),
  };
});

describe("FR/EN pilot rooms", () => {
  it("explains Hamburgevons in English and marks it as non-lexical", async () => {
    await i18n.changeLanguage("en");
    const { container } = render(<SpecimenRoom face={FACES[0]} />);

    expect(screen.getByText("Typographic test word · non-lexical")).toBeVisible();
    expect(
      screen.getByText(/combines straight, round and diagonal strokes/i),
    ).toBeVisible();
    expect(
      [...container.querySelectorAll('[lang="zxx"]')].some(
        (node) => node.textContent === "Hamburgevons",
      ),
    ).toBe(true);
  });

  it("keeps each Composition example in its own content language", async () => {
    await i18n.changeLanguage("en");
    const { container } = render(<CompositionRoom face={FACES[0]} />);

    expect(
      screen.getByRole("heading", { name: "Spaces that must not break" }),
    ).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: /Languages/ }));

    for (const language of LANGUES) {
      const candidates = [...container.querySelectorAll(`[lang="${language.id}"]`)];
      expect(
        candidates.some((node) => node.textContent?.includes(language.line)),
        `${language.id} example`,
      ).toBe(true);
    }
  });

  it("translates the Fonte workflow and its face-specific workshop order", async () => {
    await i18n.changeLanguage("en");
    render(<FonteRoom face={FACES[0]} />);

    expect(screen.getByRole("heading", { name: "From SVG to font" })).toBeVisible();
    expect(screen.getByLabelText("Project / family name")).toBeVisible();
    expect(screen.getByRole("button", { name: "Open SVG / atelier.json" })).toBeVisible();
    expect(screen.getByText("Stem and shoulder: the rhythm of the roman.")).toBeVisible();

    const navigation = screen.getByRole("navigation", { name: "Font layers" });
    expect(within(navigation).getByRole("button", { name: /Compile/ })).toBeVisible();
  });
});
