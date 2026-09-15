import i18next from 'i18next';
import { exportsEn } from './resources/en/exports';
import { exportsFr } from './resources/fr/exports';

export type ArtifactLocale = 'fr' | 'en';

const artifactI18n = i18next.createInstance();

void artifactI18n.init({
    lng: 'fr',
    fallbackLng: 'fr',
    supportedLngs: ['fr', 'en'],
    load: 'currentOnly',
    ns: ['exports'],
    defaultNS: 'exports',
    resources: {
        fr: { exports: exportsFr },
        en: { exports: exportsEn },
    },
    returnNull: false,
    initAsync: false,
    interpolation: { escapeValue: false },
});

export function getArtifactT(locale: ArtifactLocale) {
    return artifactI18n.getFixedT(locale, 'exports');
}
