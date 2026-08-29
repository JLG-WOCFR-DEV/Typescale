import i18next from "i18next";
import { initReactI18next } from "react-i18next";
import { defaultNamespace, resources } from "./resources";
import type { UiLocale } from "./locale";
import { pseudoLocalize } from "./pseudo";

export const i18n = i18next.createInstance();

let initPromise: Promise<unknown> | null = null;

export function initI18n(
  locale: UiLocale,
  options: { pseudo?: boolean } = {},
): Promise<unknown> {
  if (!initPromise) {
    const pseudo = options.pseudo === true;
    initPromise = i18n.use(initReactI18next).init({
      lng: pseudo ? "en-XA" : locale,
      fallbackLng: "fr",
      supportedLngs: ["fr", "en", "en-XA"],
      load: "currentOnly",
      ns: ["common", "course", "rooms", "exports"],
      defaultNS: defaultNamespace,
      fallbackNS: defaultNamespace,
      resources: pseudo
        ? { ...resources, "en-XA": pseudoLocalize(resources.en) }
        : resources,
      returnNull: false,
      interpolation: { escapeValue: false },
      react: { useSuspense: false },
    });
  }
  return initPromise;
}
