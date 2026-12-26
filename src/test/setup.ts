import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';
import { beforeEach } from 'vitest';
import {
    ensureLocaleResources,
    i18n,
    initI18n,
    preloadAllFrenchResourcesForTests,
} from '../i18n/config';
import { resetLearningProgressForTests } from '../lib/learning-progress';
import { resetWorkspaceStoreForTests } from '../lib/project-workspace';
import { resetProjectAssetsForTests } from '../lib/project-assets';
import { resetReadingPreferenceForTests } from '../lib/reading-preference';

await initI18n('fr');
await preloadAllFrenchResourcesForTests();
await ensureLocaleResources('en');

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

Object.defineProperty(Element.prototype, 'scrollIntoView', {
    configurable: true,
    value: vi.fn(),
});

beforeEach(async () => {
    const url = new URL(window.location.href);
    url.search = '';
    url.hash = '';
    window.history.replaceState(null, '', url);
    document.documentElement.lang = 'fr';
    await i18n.changeLanguage('fr');
});

afterEach(async () => {
    cleanup();
    sessionStorageMock.clear();
    localStorageMock.clear();
    resetWorkspaceStoreForTests();
    resetLearningProgressForTests();
    resetProjectAssetsForTests();
    resetReadingPreferenceForTests();
    // Load after each test's storage mocks, rather than preloading the adapter here.
    const { resetSpecimenComparisonForTests } = await import('../lib/specimen-comparison');
    resetSpecimenComparisonForTests();
});
