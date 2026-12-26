import { afterEach, describe, expect, it, vi } from 'vitest';
import { bootstrap, type BootstrapDeps } from './bootstrap';
import { PREFERENCES_KEY } from './i18n/locale';

function deps(overrides: Partial<BootstrapDeps> = {}): BootstrapDeps {
    const root = document.createElement('div');
    return {
        root,
        search: '',
        browserLanguages: ['fr-FR'],
        storage: () => null,
        previewEnabled: false,
        pseudoEnabled: false,
        initI18n: vi.fn(async () => undefined),
        render: vi.fn(),
        ...overrides,
    };
}

afterEach(() => {
    vi.restoreAllMocks();
    document.documentElement.lang = 'fr';
});

describe('bootstrap', () => {
    it('starts in French when storage is unavailable', async () => {
        const options = deps({
            previewEnabled: true,
            storage: () => null,
        });
        await expect(bootstrap(options)).resolves.toBe('app');
        expect(options.initI18n).toHaveBeenCalledWith('fr', { pseudo: false });
        expect(options.render).toHaveBeenCalledWith(options.root);
    });

    it('reads the stored language when preview is enabled', async () => {
        const storage = new Map([[PREFERENCES_KEY, JSON.stringify({ version: 1, locale: 'en' })]]);
        const options = deps({
            previewEnabled: true,
            storage: () => ({ getItem: (key: string) => storage.get(key) ?? null }) as Storage,
        });
        await bootstrap(options);
        expect(options.initI18n).toHaveBeenCalledWith('en', { pseudo: false });
        expect(document.documentElement.lang).toBe('en');
    });

    it('shows a static bilingual message when translations cannot start', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => undefined);
        const options = deps({ initI18n: vi.fn(async () => Promise.reject(new Error('boom'))) });
        await expect(bootstrap(options)).resolves.toBe('failure');
        expect(options.render).not.toHaveBeenCalled();
        const alert = options.root?.querySelector('[role="alert"]');
        expect(alert).toHaveTextContent('The atelier could not start');
        expect(alert?.querySelector('button')).toHaveTextContent('Recharger · Reload');
        expect(document.documentElement.lang).toBe('fr');
    });

    it('shows the static message when the first render throws', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => undefined);
        const options = deps({
            render: () => {
                throw new Error('render');
            },
        });
        await expect(bootstrap(options)).resolves.toBe('failure');
        expect(options.root?.querySelector('[role="alert"]')).not.toBeNull();
    });

    it('does nothing without a root element', async () => {
        const options = deps({ root: null });
        await expect(bootstrap(options)).resolves.toBe('failure');
        expect(options.initI18n).not.toHaveBeenCalled();
    });

    it('hydrates workspace storage after translations and before the first render', async () => {
        const order: string[] = [];
        const options = deps({
            initI18n: vi.fn(async () => {
                order.push('i18n');
            }),
            hydrateWorkspace: vi.fn(async () => {
                order.push('hydrate');
            }),
            render: vi.fn(() => {
                order.push('render');
            }),
        });
        await expect(bootstrap(options)).resolves.toBe('app');
        expect(order).toEqual(['i18n', 'hydrate', 'render']);
    });

    it('continues rendering in memory-only mode when workspace hydration rejects', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => undefined);
        const options = deps({
            hydrateWorkspace: vi.fn(async () => Promise.reject(new Error('idb-blocked'))),
        });
        await expect(bootstrap(options)).resolves.toBe('app');
        expect(options.render).toHaveBeenCalledWith(options.root);
    });
});

describe('initI18n', () => {
    it('stays in French when the English pack cannot load', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => undefined);
        vi.resetModules();
        vi.doMock('./i18n/packs/en', () => {
            throw new Error('offline');
        });
        const config = await import('./i18n/config');
        await expect(config.initI18n('en')).resolves.toBeUndefined();
        expect(config.i18n.language).toBe('fr');
        expect(config.i18n.t($ => $.app.reloadApp)).toBe('Recharger l’application');
        vi.doUnmock('./i18n/packs/en');
        vi.resetModules();
    });
});
