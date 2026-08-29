export const UI_LOCALES = ["fr", "en"] as const;
export type UiLocale = (typeof UI_LOCALES)[number];
export type IntlLocale = "fr-FR" | "en-GB";

export const PREFERENCES_KEY = "atelier.preferences.v1";

export type PreferencesV1 = {
  version: 1;
  locale: UiLocale;
};

export function isUiLocale(value: unknown): value is UiLocale {
  return typeof value === "string" && UI_LOCALES.includes(value as UiLocale);
}

export function normalizeLocale(value: string | null | undefined): UiLocale | null {
  if (!value) return null;
  const base = value.trim().toLowerCase().split(/[-_]/)[0];
  return isUiLocale(base) ? base : null;
}

export function intlLocale(locale: UiLocale): IntlLocale {
  return locale === "en" ? "en-GB" : "fr-FR";
}

export function localeFromSearch(search: string): UiLocale | null {
  return normalizeLocale(new URLSearchParams(search).get("lang"));
}

export function readLocalePreference(storage: Pick<Storage, "getItem">): UiLocale | null {
  try {
    const raw = storage.getItem(PREFERENCES_KEY);
    if (!raw) return null;
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object") return null;
    const preference = value as Partial<PreferencesV1>;
    return preference.version === 1 && isUiLocale(preference.locale)
      ? preference.locale
      : null;
  } catch {
    return null;
  }
}

export function writeLocalePreference(
  storage: Pick<Storage, "setItem">,
  locale: UiLocale,
): boolean {
  try {
    storage.setItem(
      PREFERENCES_KEY,
      JSON.stringify({ version: 1, locale } satisfies PreferencesV1),
    );
    return true;
  } catch {
    return false;
  }
}

export function resolveLocale({
  search,
  storedLocale,
  browserLanguages,
}: {
  search: string;
  storedLocale: UiLocale | null;
  browserLanguages: readonly string[];
}): UiLocale {
  const explicit = localeFromSearch(search);
  if (explicit) return explicit;
  if (storedLocale) return storedLocale;
  for (const language of browserLanguages) {
    const normalized = normalizeLocale(language);
    if (normalized) return normalized;
  }
  return "fr";
}

export function localeSearch(locale: UiLocale, search: string): string {
  const params = new URLSearchParams(search);
  params.set("lang", locale);
  const value = params.toString();
  return value ? `?${value}` : "";
}
