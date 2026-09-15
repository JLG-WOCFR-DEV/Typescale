import type { Face } from '../data/library';
import {
    checklistText,
    seanceText,
    type WorkshopArtifactLocale,
    type WorkshopArtifactOptions,
    type WorkshopExportLocale,
} from '../data/seance';
import type { TdOrdre } from '../data/td-ordre';
import { figmaPageReadme, type FigmaPage } from './figma-page';
import type { ZipFile } from './zip-store';

export function workshopHumanArtifactFiles(
    face: Face,
    ordre: TdOrdre,
    page: FigmaPage,
    exportLocale: WorkshopExportLocale,
    optionsFor: (locale: WorkshopArtifactLocale) => WorkshopArtifactOptions
): ZipFile[] {
    const locales: WorkshopArtifactLocale[] =
        exportLocale === 'bilingual' ? ['fr', 'en'] : [exportLocale];

    return locales.flatMap(locale => {
        const options = optionsFor(locale);
        const suffix = exportLocale === 'bilingual' ? `-${locale.toUpperCase()}` : '';
        return [
            {
                name: locale === 'en' ? `SESSION${suffix}.txt` : `SEANCE${suffix}.txt`,
                text: seanceText(face, ordre, options),
            },
            {
                name: `CHECKLIST${suffix}.txt`,
                text: checklistText(ordre, locale),
            },
            {
                name: locale === 'en' ? `READ-ME${suffix}.txt` : `LIRE${suffix}.txt`,
                text: figmaPageReadme(page, ordre, {
                    locale,
                    orderCopy: options.orderCopy,
                }),
            },
        ];
    });
}
