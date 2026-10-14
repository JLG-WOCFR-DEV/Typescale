import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { safeLocalStorage } from '../lib/safe-storage';
import { ensureLocaleResources } from './config';
import {
    localeFromSearch,
    localeSearch,
    normalizeLocale,
    writeLocalePreference,
    type UiLocale,
} from './locale';

export function useLocaleController() {
    const { i18n } = useTranslation();
    const [announcement, setAnnouncement] = useState('');
    const locale = normalizeLocale(i18n.resolvedLanguage ?? i18n.language) ?? 'fr';

    const hrefFor = useCallback(
        (next: UiLocale) => `${localeSearch(next, window.location.search)}${window.location.hash}`,
        []
    );

    const selectLocale = useCallback(
        async (next: UiLocale) => {
            if (next === locale) return;
            try {
                await ensureLocaleResources(next);
            } catch {
                setAnnouncement(i18n.t($ => $.language.failed));
                return;
            }
            const storage = safeLocalStorage();
            if (storage) writeLocalePreference(storage, next);
            await i18n.changeLanguage(next);
            document.documentElement.lang = next;
            history.replaceState(null, '', hrefFor(next));
            setAnnouncement(i18n.getFixedT(next, 'common')($ => $.language.changed));
        },
        [hrefFor, i18n, locale]
    );

    useEffect(() => {
        const onPopState = () => {
            const explicit = localeFromSearch(window.location.search);
            if (!explicit || explicit === normalizeLocale(i18n.resolvedLanguage)) return;
            void ensureLocaleResources(explicit).then(
                async () => {
                    await i18n.changeLanguage(explicit);
                    document.documentElement.lang = explicit;
                },
                () => setAnnouncement(i18n.t($ => $.language.failed))
            );
        };
        window.addEventListener('popstate', onPopState);
        return () => window.removeEventListener('popstate', onPopState);
    }, [i18n]);

    return useMemo(
        () => ({ locale, selectLocale, hrefFor, announcement }),
        [announcement, hrefFor, locale, selectLocale]
    );
}
