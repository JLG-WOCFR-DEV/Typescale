import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import { defaultNamespace, resources } from './resources';
import type { UiLocale } from './locale';
import { pseudoLocalize } from './pseudo';

export const i18n = i18next.createInstance();

let initPromise: Promise<unknown> | null = null;

type LoadableLocale = UiLocale | 'en-XA';

function addBundles(locale: LoadableLocale, pack: Record<string, object>) {
    for (const [namespace, bundle] of Object.entries(pack)) {
        i18n.addResourceBundle(locale, namespace, bundle, true, true);
    }
}

let frenchPackEnsurer: (() => Promise<void>) | null = null;

export function registerFrenchPackEnsurer(ensurer: () => Promise<void>) {
    frenchPackEnsurer = ensurer;
}

export async function ensureLocaleResources(locale: LoadableLocale): Promise<void> {
    if (locale === 'fr') {
        await frenchPackEnsurer?.();
        return;
    }
    if (i18n.hasResourceBundle(locale, defaultNamespace)) return;
    const { englishResources } = await import('./packs/en');
    if (locale === 'en-XA') addBundles('en-XA', pseudoLocalize(englishResources));
    else addBundles('en', englishResources);
}

export async function preloadAllFrenchResourcesForTests(): Promise<void> {
    const { frenchResources } = await import('./packs/fr');
    addBundles('fr', frenchResources);
}

export function initI18n(locale: UiLocale, options: { pseudo?: boolean } = {}): Promise<unknown> {
    if (!initPromise) {
        const resolved: LoadableLocale = options.pseudo === true ? 'en-XA' : locale;
        initPromise = i18n
            .use(initReactI18next)
            .init({
                lng: 'fr',
                fallbackLng: 'fr',
                supportedLngs: ['fr', 'en', 'en-XA'],
                load: 'currentOnly',
                ns: ['common', 'course', 'rooms', 'exports', 'learning'],
                defaultNS: defaultNamespace,
                fallbackNS: defaultNamespace,
                resources: { fr: { ...resources.fr } },
                returnNull: false,
                interpolation: { escapeValue: false },
                react: { useSuspense: false },
            })
            .then(async () => {
                if (resolved === 'fr') return;
                try {
                    await ensureLocaleResources(resolved);
                    await i18n.changeLanguage(resolved);
                } catch (error) {
                    // Core French shell/course/learning stay bundled with the entry chunk.
                    console.error('Locale resources unavailable, staying in French', error);
                }
            });
    }
    return initPromise;
}
