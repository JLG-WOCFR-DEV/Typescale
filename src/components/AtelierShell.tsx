import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  FACES,
  ROOMS,
  VOX_I18N_KEY,
  type Face,
  type FaceId,
  type RoomId,
} from "../data/library";
import { useLocaleController } from "../i18n/use-locale";
import type { UiLocale } from "../i18n/locale";
import { I18N_PREVIEW_ENABLED } from "../i18n/preview";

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
  onFace: (id: FaceId) => void;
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
  const { t } = useTranslation(["common", "course"]);
  const localeController = useLocaleController();
  const [mobileRoomsOpen, setMobileRoomsOpen] = useState(false);
  const mobileDialogRef = useRef<HTMLDialogElement>(null);
  const mobileTriggerRef = useRef<HTMLButtonElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const previousRoomRef = useRef(room);
  const focusMainAfterRoomChangeRef = useRef(false);
  const restoreMobileTriggerRef = useRef(true);
  const currentRoom = ROOMS.find((item) => item.id === room) ?? ROOMS[0];
  const currentRoomTitle = t(($) => $.rooms[currentRoom.id].title, { ns: "course" });

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.defaultPrevented || e.isComposing) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (isProtectedKeyboardContext(e)) return;
      const roomOwnsArrows = room === "histoire";
      if (e.key === "ArrowLeft") {
        if (roomOwnsArrows) return;
        e.preventDefault();
        focusMainAfterRoomChangeRef.current = true;
        onStep(-1);
      }
      if (e.key === "ArrowRight") {
        if (roomOwnsArrows) return;
        e.preventDefault();
        focusMainAfterRoomChangeRef.current = true;
        onStep(1);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onStep, room]);

  useEffect(() => {
    document
      .querySelector(`[data-room-navigation="desktop"] [data-room="${room}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [room]);

  useEffect(() => {
    if (previousRoomRef.current === room) return;
    previousRoomRef.current = room;
    if (!focusMainAfterRoomChangeRef.current) return;
    focusMainAfterRoomChangeRef.current = false;
    queueMicrotask(() => mainRef.current?.focus());
  }, [room]);

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const desktop = window.matchMedia("(min-width: 768px)");
    const closeAtDesktop = (event: MediaQueryListEvent | MediaQueryList) => {
      if (!event.matches) return;
      restoreMobileTriggerRef.current = false;
      setMobileRoomsOpen(false);
    };

    closeAtDesktop(desktop);
    desktop.addEventListener?.("change", closeAtDesktop);
    return () => desktop.removeEventListener?.("change", closeAtDesktop);
  }, []);

  useEffect(() => {
    const dialog = mobileDialogRef.current;
    if (!dialog) return;

    if (mobileRoomsOpen && !dialog.open) {
      if (typeof dialog.showModal === "function") dialog.showModal();
      else dialog.setAttribute("open", "");
      document.body.style.overflow = "hidden";
      queueMicrotask(() => {
        dialog.querySelector<HTMLElement>("[aria-current='page']")?.focus();
      });
    } else if (!mobileRoomsOpen && dialog.open) {
      if (typeof dialog.close === "function") dialog.close();
      else dialog.removeAttribute("open");
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileRoomsOpen]);

  function closeMobileRooms() {
    restoreMobileTriggerRef.current = true;
    setMobileRoomsOpen(false);
  }

  return (
    <div className="min-h-dvh md:flex">
      {I18N_PREVIEW_ENABLED && (
        <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
          {localeController.announcement}
        </p>
      )}
      <a
        href="#course-content"
        className="fixed top-2 left-2 z-50 -translate-y-20 bg-(--color-ink) px-4 py-3 text-(--color-paper) transition-transform focus:translate-y-0"
      >
        {t(($) => $.navigation.skipToContent)}
      </a>

      <header className="mobile-course-bar sticky top-0 z-20 flex min-h-14 items-center justify-between gap-4 border-b border-(--color-rule) bg-(--color-paper-2) px-4 md:hidden">
        <div className="min-w-0 py-2">
          <p className="text-[9px] tracking-[0.16em] text-(--color-ink-soft) uppercase">
            {t(($) => $.brand.mobile)}
          </p>
          <p className="truncate text-[14px] font-medium">
            <span className="mr-2 tabular text-[11px] opacity-55">{currentRoom.num}</span>
            {currentRoomTitle}
          </p>
        </div>
        <button
          ref={mobileTriggerRef}
          type="button"
          aria-haspopup="dialog"
          aria-expanded={mobileRoomsOpen}
          aria-controls="mobile-room-dialog"
          onClick={() => {
            restoreMobileTriggerRef.current = true;
            setMobileRoomsOpen(true);
          }}
          className="min-h-11 shrink-0 border border-(--color-rule) px-4 text-[13px] font-medium"
        >
          {t(($) => $.navigation.rooms)}
        </button>
      </header>

      <dialog
        ref={mobileDialogRef}
        id="mobile-room-dialog"
        aria-labelledby="mobile-room-title"
        onCancel={() => setMobileRoomsOpen(false)}
        onClose={() => {
          setMobileRoomsOpen(false);
          document.body.style.overflow = "";
          if (restoreMobileTriggerRef.current) mobileTriggerRef.current?.focus();
          restoreMobileTriggerRef.current = true;
        }}
        className="mobile-room-dialog inset-y-0 left-0 m-0 h-dvh max-h-none w-[min(22rem,calc(100vw-1.5rem))] max-w-none border-0 bg-(--color-paper-2) p-0 text-(--color-ink) md:hidden"
      >
        <div className="flex h-full flex-col">
          <div className="flex min-h-16 items-center justify-between gap-4 border-b border-(--color-rule) px-4">
            <div>
              <p className="text-[10px] tracking-[0.18em] text-(--color-ink-soft) uppercase">
                {t(($) => $.brand.eyebrow)}
              </p>
              <p id="mobile-room-title" className="mt-0.5 text-[17px] font-medium">
                {t(($) => $.navigation.courseRooms)}
              </p>
            </div>
            <button
              type="button"
              onClick={closeMobileRooms}
              className="min-h-11 border border-(--color-rule) px-4 text-[13px]"
            >
              {t(($) => $.navigation.close)}
            </button>
          </div>
          <RoomNavigation
            room={room}
            onRoom={onRoom}
            onSelect={() => setMobileRoomsOpen(false)}
            onNavigate={() => {
              restoreMobileTriggerRef.current = false;
              focusMainAfterRoomChangeRef.current = true;
            }}
            className="flex-1 overflow-y-auto py-2"
          />
          <FacePicker
            id="mobile-course-face"
            face={face}
            onFace={onFace}
            className="border-t border-(--color-rule) p-4"
          />
          {I18N_PREVIEW_ENABLED && (
            <LanguagePicker
              controller={localeController}
              className="border-t border-(--color-rule) p-4"
            />
          )}
        </div>
      </dialog>

      <aside className="sticky top-0 hidden h-dvh w-[220px] shrink-0 flex-col border-r border-(--color-rule) bg-(--color-paper-2) md:flex">
        <div className="border-b border-(--color-rule) px-4 py-5">
          <p className="text-[11px] tracking-[0.18em] text-(--color-ink-soft) uppercase">
            {t(($) => $.brand.eyebrow)}
          </p>
          <p className="mt-1 font-[family-name:var(--font-ui)] text-[15px] font-medium">
            {t(($) => $.brand.name)}
          </p>
        </div>
        <div data-room-navigation="desktop" className="flex min-h-0 flex-1 flex-col">
          <RoomNavigation
            room={room}
            onRoom={onRoom}
            onNavigate={() => {
              focusMainAfterRoomChangeRef.current = true;
            }}
            className="flex-1 overflow-y-auto py-2"
          />
        </div>
        <FacePicker
          id="course-face"
          face={face}
          onFace={onFace}
          className="border-t border-(--color-rule) p-4"
          showKeyboardHint
        />
        {I18N_PREVIEW_ENABLED && (
          <LanguagePicker
            controller={localeController}
            className="border-t border-(--color-rule) p-4"
          />
        )}
      </aside>
      <main ref={mainRef} id="course-content" tabIndex={-1} className="min-w-0 flex-1">
        {children}
      </main>
    </div>
  );
}

function RoomNavigation({
  room,
  onRoom,
  onSelect,
  onNavigate,
  className,
}: {
  room: RoomId;
  onRoom: (id: RoomId) => void;
  onSelect?: () => void;
  onNavigate?: () => void;
  className?: string;
}) {
  const { t } = useTranslation(["course", "common"]);
  return (
    <nav aria-label={t(($) => $.navigation.roomList, { ns: "common" })} className={className}>
      {ROOMS.map((item) => {
        const active = item.id === room;
        const title = t(($) => $.rooms[item.id].title);
        return (
          <button
            key={item.id}
            type="button"
            data-room={item.id}
            aria-label={`${item.num} ${title}`}
            aria-current={active ? "page" : undefined}
            onClick={() => {
              onNavigate?.();
              onRoom(item.id);
              onSelect?.();
            }}
            className={`flex min-h-11 w-full items-center gap-3 px-4 text-left transition-colors ${
              active
                ? "bg-(--color-ink) text-(--color-paper)"
                : "text-(--color-ink-soft) hover:text-(--color-ink)"
            }`}
          >
            <span className="w-5 font-medium tabular text-[11px] opacity-60">
              {item.num}
            </span>
            <span className="text-[13px]">{title}</span>
          </button>
        );
      })}
    </nav>
  );
}

function FacePicker({
  id,
  face,
  onFace,
  className,
  showKeyboardHint = false,
}: {
  id: string;
  face: Face;
  onFace: (id: FaceId) => void;
  className?: string;
  showKeyboardHint?: boolean;
}) {
  const { t } = useTranslation(["common", "course"]);
  const voxKey = VOX_I18N_KEY[face.vox];
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="text-[10px] tracking-[0.16em] text-(--color-ink-soft) uppercase"
      >
        {t(($) => $.facePicker.label)}
      </label>
      <select
        id={id}
        value={face.id}
        onChange={(event) => onFace(event.target.value as FaceId)}
        className="mt-2 min-h-11 w-full appearance-none border-0 border-b border-(--color-ink) bg-transparent py-2 text-[16px] outline-none md:text-[13px]"
      >
        {FACES.map((item) => (
          <option key={item.id} value={item.id}>
            {t(($) => $.faces[item.id].name, { ns: "course" })}
            {item.substitute ? ` · ${t(($) => $.facePicker.substituteSuffix)}` : ""}
          </option>
        ))}
      </select>
      <p className="mt-2 text-[11px] leading-snug text-(--color-ink-soft)">
        {t(($) => $.vox[voxKey], { ns: "course" })}
      </p>
      {showKeyboardHint && (
        <p className="mt-3 text-[10px] tracking-[0.08em] text-(--color-ink-soft)">
          {t(($) => $.navigation.keyboardHint)}
        </p>
      )}
    </div>
  );
}

function LanguagePicker({
  controller,
  className,
}: {
  controller: ReturnType<typeof useLocaleController>;
  className?: string;
}) {
  const { t } = useTranslation("common");
  const options: Array<{ locale: UiLocale; label: string }> = [
    { locale: "fr", label: t(($) => $.language.french) },
    { locale: "en", label: t(($) => $.language.english) },
  ];

  return (
    <nav aria-label={t(($) => $.language.label)} className={className}>
      <p className="text-[10px] tracking-[0.16em] text-(--color-ink-soft) uppercase">
        {t(($) => $.language.label)}
      </p>
      <div className="mt-2 flex gap-1">
        {options.map((option) => {
          const active = controller.locale === option.locale;
          return (
            <button
              key={option.locale}
              type="button"
              lang={option.locale}
              aria-current={active ? "true" : undefined}
              onClick={() => void controller.selectLocale(option.locale)}
              className="flex min-h-11 flex-1 items-center justify-center border border-(--color-rule) px-3 text-[12px]"
              style={
                active
                  ? { background: "var(--color-ink)", color: "var(--color-paper)" }
                  : undefined
              }
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
