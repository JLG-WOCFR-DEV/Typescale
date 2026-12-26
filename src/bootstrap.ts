import { initI18n } from './i18n/config';
import { readLocalePreference, resolveLocale, type UiLocale } from './i18n/locale';
import { I18N_PREVIEW_ENABLED, I18N_PSEUDO_ENABLED } from './i18n/preview';
import { hydrateWorkspace } from './lib/project-workspace';
import { safeLocalStorage } from './lib/safe-storage';

export type BootstrapDeps = {
    root: HTMLElement | null;
    search: string;
    browserLanguages: readonly string[];
    storage: () => Storage | null;
    previewEnabled: boolean;
    pseudoEnabled: boolean;
    initI18n: (locale: UiLocale, options: { pseudo?: boolean }) => Promise<unknown>;
    hydrateWorkspace?: () => Promise<unknown>;
    render: (root: HTMLElement) => void;
};

/** Plain DOM, no React or i18n: shown only when the app itself cannot start. */
export function renderStartupFailure(root: HTMLElement) {
    root.replaceChildren();
    const section = document.createElement('section');
    section.setAttribute('role', 'alert');
    section.style.cssText = 'max-width:42rem;margin:2rem;font-family:system-ui,sans-serif';
    const title = document.createElement('h1');
    title.textContent = 'L’atelier n’a pas pu démarrer · The atelier could not start';
    const message = document.createElement('p');
    message.textContent =
        'Les projets déjà enregistrés restent dans ce navigateur. Projects already saved remain in this browser.';
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Recharger · Reload';
    button.style.cssText = 'min-height:44px;padding:0 1rem';
    button.addEventListener('click', () => window.location.reload());
    section.append(title, message, button);
    root.append(section);
}

export async function bootstrap(deps: BootstrapDeps): Promise<'app' | 'failure'> {
    const storage = deps.storage();
    const locale = deps.previewEnabled
        ? resolveLocale({
              search: deps.search,
              storedLocale: storage ? readLocalePreference(storage) : null,
              browserLanguages: deps.browserLanguages,
          })
        : 'fr';
    const pseudo = deps.pseudoEnabled && new URLSearchParams(deps.search).get('pseudo') === '1';
    document.documentElement.lang = pseudo ? 'en-XA' : locale;

    if (!deps.root) return 'failure';
    try {
        await deps.initI18n(locale, { pseudo });
        if (deps.hydrateWorkspace) {
            try {
                await deps.hydrateWorkspace();
            } catch (error) {
                // Storage failures fall back to memory-only without blocking app startup.
                console.error('Workspace hydration failed, continuing in memory-only mode', error);
            }
        }
        if (storage?.getItem('atelier-restore-journal-v1')) {
            try {
                const { recoverInterruptedRestore } = await import('./lib/atelier-restore');
                recoverInterruptedRestore();
            } catch (error) {
                console.error('Interrupted restore recovery failed', error);
            }
        }
        deps.render(deps.root);
        return 'app';
    } catch (error) {
        console.error('Atelier startup failed', error);
        document.documentElement.lang = 'fr';
        renderStartupFailure(deps.root);
        return 'failure';
    }
}

export function defaultBootstrapDeps(render: BootstrapDeps['render']): BootstrapDeps {
    return {
        root: document.getElementById('root'),
        search: window.location.search,
        browserLanguages: navigator.languages?.length
            ? [...navigator.languages]
            : [navigator.language],
        storage: safeLocalStorage,
        previewEnabled: I18N_PREVIEW_ENABLED,
        pseudoEnabled: I18N_PSEUDO_ENABLED,
        initI18n,
        hydrateWorkspace,
        render,
    };
}
