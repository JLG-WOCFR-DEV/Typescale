import type { LocaleShape } from "../../catalog-shape";
import { commonFr } from "../fr/common";

export const commonEn = {
  app: {
    title: "Workshop — typography",
    description:
      "A teaching workshop covering anatomy, classification, composition, spacing and typeface production.",
    loadingRoom: "Loading room…",
  },
  brand: {
    eyebrow: "Workshop",
    name: "Typography",
    mobile: "Typography workshop",
  },
  navigation: {
    skipToContent: "Skip to content",
    rooms: "Rooms",
    courseRooms: "Course rooms",
    close: "Close",
    roomList: "Course rooms",
    keyboardHint: "← → · change room",
  },
  language: {
    label: "Interface language",
    french: "Français",
    english: "English",
    changed: "Interface language changed to English",
  },
  facePicker: {
    label: "Course typeface",
    substituteSuffix: "substitute",
  },
  substitute: {
    label: "Substitute",
    summary:
      "The course typeface {{face}} is not loaded. Displayed: {{rendered}}. Expected original: {{original}}.",
  },
  glyph: {
    accessibleName: "Glyph {{char}}",
    metrics: {
      ascender: "ascenders",
      capHeight: "cap height",
      xHeight: "x-height",
      baseline: "baseline",
      descender: "descenders",
    },
  },
  tdOrder: {
    intro:
      "For {{face}}, start with these letters, in this order. They provide the reference for the rest of the character set.",
  },
  storage: {
    saved: "Saved locally",
    memory: "Memory only — export the project to keep it.",
  },
  actions: {
    open: "Open",
    download: "Download",
    remove: "Remove",
    clear: "Clear",
    copy: "Copy",
    copied: "Copied",
  },
} as const satisfies LocaleShape<typeof commonFr>;
