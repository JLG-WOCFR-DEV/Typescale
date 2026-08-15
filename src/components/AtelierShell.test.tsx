import { fireEvent, render, screen } from "@testing-library/react";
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
