import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { App } from './App';
import { initI18n } from './i18n/config';
import { readLocalePreference, resolveLocale } from './i18n/locale';
import { I18N_PREVIEW_ENABLED, I18N_PSEUDO_ENABLED } from './i18n/preview';

async function bootstrap() {
    const browserLanguages = navigator.languages?.length
        ? [...navigator.languages]
        : [navigator.language];
    const locale = I18N_PREVIEW_ENABLED
        ? resolveLocale({
              search: window.location.search,
              storedLocale: readLocalePreference(window.localStorage),
              browserLanguages,
          })
        : 'fr';
    const pseudo =
        I18N_PSEUDO_ENABLED && new URLSearchParams(window.location.search).get('pseudo') === '1';

    document.documentElement.lang = pseudo ? 'en-XA' : locale;
    await initI18n(locale, { pseudo });

    createRoot(document.getElementById('root')!).render(
        <StrictMode>
            <App />
        </StrictMode>
    );
}

void bootstrap();
