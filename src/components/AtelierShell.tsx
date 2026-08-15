import { useEffect } from "react";
import { FACES, ROOMS, VOX_LABEL, type Face, type RoomId } from "../data/library";

const INTERACTIVE_SELECTOR = [
  "input",
  "textarea",
  "select",
  "button",
  "a[href]",
  "[contenteditable]:not([contenteditable='false'])",
  "[role='button']",
  "[role='checkbox']",
  "[role='menuitem']",
  "[role='option']",
  "[role='radio']",
  "[role='slider']",
  "[role='switch']",
  "[role='tab']",
].join(",");

function ownsKeyboardInput(value: EventTarget | null): boolean {
  return value instanceof Element && Boolean(value.closest(INTERACTIVE_SELECTOR));
}

function isProtectedKeyboardContext(event: KeyboardEvent): boolean {
  const path = typeof event.composedPath === "function" ? event.composedPath() : [];
  return (
    ownsKeyboardInput(event.target) ||
    ownsKeyboardInput(document.activeElement) ||
    path.some(ownsKeyboardInput)
  );
}

type Props = {
  room: RoomId;
  onRoom: (id: RoomId) => void;
  face: Face;
  onFace: (id: string) => void;
  onStep: (delta: number) => void;
  children: React.ReactNode;
};

export function AtelierShell({
  room,
  onRoom,
  face,
  onFace,
  onStep,
  children,
}: Props) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.defaultPrevented || e.isComposing) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (isProtectedKeyboardContext(e)) return;
      const roomOwnsArrows = room === "histoire";
      if (e.key === "[" || e.key === "PageUp" || e.key === "ArrowLeft") {
        if (e.key === "ArrowLeft" && roomOwnsArrows) return;
        e.preventDefault();
        onStep(-1);
      }
      if (e.key === "]" || e.key === "PageDown" || e.key === "ArrowRight") {
        if (e.key === "ArrowRight" && roomOwnsArrows) return;
        e.preventDefault();
        onStep(1);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onStep, room]);

  useEffect(() => {
    document
      .querySelector(`[data-room="${room}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [room]);

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 flex h-screen w-[220px] shrink-0 flex-col border-r border-(--color-rule) bg-(--color-paper-2)">
        <div className="border-b border-(--color-rule) px-4 py-5">
          <p className="text-[11px] tracking-[0.18em] text-(--color-ink-soft) uppercase">
            Atelier
          </p>
          <p className="mt-1 font-[family-name:var(--font-ui)] text-[15px] font-medium">
            Typographie
          </p>
        </div>
        <nav className="flex-1 overflow-y-auto py-3">
          {ROOMS.map((r) => {
            const active = r.id === room;
            return (
              <button
                key={r.id}
                type="button"
                data-room={r.id}
                onClick={() => onRoom(r.id)}
                className={`flex w-full items-baseline gap-3 px-4 py-1.5 text-left transition-colors ${
                  active
                    ? "bg-(--color-ink) text-(--color-paper)"
                    : "text-(--color-ink-soft) hover:text-(--color-ink)"
                }`}
              >
                <span className="w-5 font-medium tabular text-[11px] opacity-60">
                  {r.num}
                </span>
                <span className="text-[13px]">{r.title}</span>
              </button>
            );
          })}
        </nav>
        <div className="border-t border-(--color-rule) p-4">
          <label
            htmlFor="course-face"
            className="text-[10px] tracking-[0.16em] text-(--color-ink-soft) uppercase"
          >
            Face du cours
          </label>
          <select
            id="course-face"
            value={face.id}
            onChange={(e) => onFace(e.target.value)}
            className="mt-2 w-full appearance-none border-0 border-b border-(--color-ink) bg-transparent py-1 text-[13px] outline-none"
          >
            {FACES.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
                {f.substitute ? " · subst." : ""}
              </option>
            ))}
          </select>
          <p className="mt-2 text-[11px] leading-snug text-(--color-ink-soft)">
            {VOX_LABEL[face.vox]}
          </p>
          <p className="mt-3 text-[10px] tracking-[0.08em] text-(--color-ink-soft)">
            ← → · [ ] · salles
          </p>
        </div>
      </aside>
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
