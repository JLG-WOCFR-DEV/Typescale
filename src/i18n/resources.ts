import { commonFr } from "./resources/fr/common";
import { courseFr } from "./resources/fr/course";
import { exportsFr } from "./resources/fr/exports";
import { roomsFr } from "./resources/fr/rooms";
import { commonEn } from "./resources/en/common";
import { courseEn } from "./resources/en/course";
import { exportsEn } from "./resources/en/exports";
import { roomsEn } from "./resources/en/rooms";

export const defaultNamespace = "common";

export const resources = {
  fr: {
    common: commonFr,
    course: courseFr,
    rooms: roomsFr,
    exports: exportsFr,
  },
  en: {
    common: commonEn,
    course: courseEn,
    rooms: roomsEn,
    exports: exportsEn,
  },
} as const;
