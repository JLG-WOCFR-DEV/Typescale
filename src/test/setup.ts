import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";
import { beforeEach } from "vitest";
import { i18n, initI18n } from "../i18n/config";

await initI18n("fr");

class MemoryStorage implements Storage {
  readonly #values = new Map<string, string>();

  get length() {
    return this.#values.size;
  }

  clear() {
    this.#values.clear();
  }

  getItem(key: string) {
    return this.#values.get(key) ?? null;
  }

  key(index: number) {
    return [...this.#values.keys()][index] ?? null;
  }

  removeItem(key: string) {
    this.#values.delete(key);
  }

  setItem(key: string, value: string) {
    this.#values.set(key, value);
  }
}

const localStorageMock = new MemoryStorage();
const sessionStorageMock = new MemoryStorage();
Object.defineProperties(globalThis, {
  localStorage: { configurable: true, value: localStorageMock },
  sessionStorage: { configurable: true, value: sessionStorageMock },
});
Object.defineProperties(window, {
  localStorage: { configurable: true, value: localStorageMock },
  sessionStorage: { configurable: true, value: sessionStorageMock },
});

Object.defineProperty(Element.prototype, "scrollIntoView", {
  configurable: true,
  value: vi.fn(),
});

beforeEach(async () => {
  document.documentElement.lang = "fr";
  await i18n.changeLanguage("fr");
});

afterEach(() => {
  cleanup();
  sessionStorageMock.clear();
  localStorageMock.clear();
});
