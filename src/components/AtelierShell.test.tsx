import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { FACES } from "../data/library";
import { WritingRoom } from "../rooms/WritingRoom";
import { AtelierShell } from "./AtelierShell";

const face = FACES[0];

function renderShell(children: React.ReactNode, onStep = vi.fn()) {
  render(
    <AtelierShell
      room="specimen"
      onRoom={vi.fn()}
      face={face}
      onFace={vi.fn()}
      onStep={onStep}
    >
      {children}
    </AtelierShell>,
  );
  return onStep;
}

describe("AtelierShell keyboard ownership", () => {
  it("leaves arrow keys to an interactive descendant", () => {
    const onStep = vi.fn();
    const onLocalStep = vi.fn();
    renderShell(
      <div
        role="slider"
        aria-label="Angle"
        aria-valuemin={0}
        aria-valuemax={45}
        aria-valuenow={20}
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") {
            event.preventDefault();
            onLocalStep();
          }
        }}
      />,
      onStep,
    );

    fireEvent.keyDown(screen.getByRole("slider"), { key: "ArrowRight" });

    expect(onLocalStep).toHaveBeenCalledOnce();
    expect(onStep).not.toHaveBeenCalled();
  });

  it("respects a locally consumed keyboard event", () => {
    const onStep = renderShell(<p>Contenu</p>);
    const event = new KeyboardEvent("keydown", {
      key: "ArrowLeft",
      bubbles: true,
      cancelable: true,
    });
    event.preventDefault();

    window.dispatchEvent(event);

    expect(onStep).not.toHaveBeenCalled();
  });

  it("keeps arrows available for room navigation outside controls", () => {
    const onStep = renderShell(<p>Contenu</p>);

    fireEvent.keyDown(window, { key: "ArrowRight" });

    expect(onStep).toHaveBeenCalledWith(1);
  });

  it("preserves PageUp and PageDown for document scrolling", () => {
    const onStep = renderShell(<p>Contenu</p>);

    const pageUp = new KeyboardEvent("keydown", {
      key: "PageUp",
      bubbles: true,
      cancelable: true,
    });
    const pageDown = new KeyboardEvent("keydown", {
      key: "PageDown",
      bubbles: true,
      cancelable: true,
    });

    window.dispatchEvent(pageUp);
    window.dispatchEvent(pageDown);

    expect(pageUp.defaultPrevented).toBe(false);
    expect(pageDown.defaultPrevented).toBe(false);
    expect(onStep).not.toHaveBeenCalled();
  });

  it("lets the writing room consume arrows without changing rooms", () => {
    const onStep = vi.fn();

    function Harness() {
      const [activeFace] = useState(face);
      return (
        <AtelierShell
          room="histoire"
          onRoom={vi.fn()}
          face={activeFace}
          onFace={vi.fn()}
          onStep={onStep}
        >
          <WritingRoom face={activeFace} />
        </AtelierShell>
      );
    }

    render(<Harness />);
    fireEvent.keyDown(window, { key: "ArrowRight" });

    expect(onStep).not.toHaveBeenCalled();
  });
});

describe("AtelierShell navigation", () => {
  it("switches to English without moving focus or replacing the room content", async () => {
    renderShell(<p>Contenu persistant</p>);
    const languageButton = screen.getByRole("button", { name: "English" });
    languageButton.focus();

    fireEvent.click(languageButton);

    await waitFor(() => expect(document.documentElement).toHaveAttribute("lang", "en"));
    expect(screen.getByText("Contenu persistant")).toBeVisible();
    expect(screen.getByRole("link", { name: "Skip to content" })).toBeVisible();
    expect(screen.getByRole("navigation", { name: "Interface language" })).toBeVisible();
    expect(languageButton).toHaveFocus();
    expect(window.location.search).toContain("lang=en");
  });

  it("exposes the current room and a named course landmark", () => {
    renderShell(<p>Contenu</p>);

    const navigations = screen.getAllByRole("navigation", { name: "Salles du cours" });
    expect(navigations).toHaveLength(1);
    for (const navigation of navigations) {
      expect(within(navigation).getByRole("button", { name: "00 Spécimen" })).toHaveAttribute(
        "aria-current",
        "page",
      );
    }
    expect(screen.getByRole("link", { name: "Aller au contenu" })).toHaveAttribute(
      "href",
      "#course-content",
    );
  });

  it("opens the mobile room dialog and closes it after a selection", () => {
    const onRoom = vi.fn();
    render(
      <AtelierShell
        room="specimen"
        onRoom={onRoom}
        face={face}
        onFace={vi.fn()}
        onStep={vi.fn()}
      >
        <p>Contenu</p>
      </AtelierShell>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Salles" }));
    const dialog = screen.getByRole("dialog", { name: "Salles du cours" });
    expect(dialog).toHaveAttribute("open");

    fireEvent.click(within(dialog).getByRole("button", { name: "01 Ductus" }));

    expect(onRoom).toHaveBeenCalledWith("ductus");
    expect(dialog).not.toHaveAttribute("open");
  });

  it("closes an open mobile dialog when the viewport becomes desktop", () => {
    const listeners = new Set<(event: MediaQueryListEvent) => void>();
    const originalMatchMedia = window.matchMedia;
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: vi.fn(() => ({
        matches: false,
        media: "(min-width: 768px)",
        onchange: null,
        addEventListener: (_type: string, listener: (event: MediaQueryListEvent) => void) =>
          listeners.add(listener),
        removeEventListener: (_type: string, listener: (event: MediaQueryListEvent) => void) =>
          listeners.delete(listener),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });

    try {
      renderShell(<p>Contenu</p>);
      fireEvent.click(screen.getByRole("button", { name: "Salles" }));
      const dialog = screen.getByRole("dialog", { name: "Salles du cours" });

      act(() => {
        for (const listener of listeners) {
          listener({ matches: true } as MediaQueryListEvent);
        }
      });

      expect(dialog).not.toHaveAttribute("open");
      expect(document.body.style.overflow).toBe("");
    } finally {
      Object.defineProperty(window, "matchMedia", {
        configurable: true,
        value: originalMatchMedia,
      });
    }
  });

  it("focuses the new course content after a room selection", async () => {
    function Harness() {
      const [room, setRoom] = useState<"specimen" | "ductus">("specimen");
      return (
        <AtelierShell
          room={room}
          onRoom={(next) => setRoom(next as "specimen" | "ductus")}
          face={face}
          onFace={vi.fn()}
          onStep={vi.fn()}
        >
          <h1>{room === "specimen" ? "Spécimen" : "Ductus"}</h1>
        </AtelierShell>
      );
    }

    render(<Harness />);
    fireEvent.click(screen.getByRole("button", { name: "01 Ductus" }));

    await waitFor(() => expect(screen.getByRole("main")).toHaveFocus());
    expect(screen.getByRole("heading", { name: "Ductus" })).toBeVisible();
  });
});
