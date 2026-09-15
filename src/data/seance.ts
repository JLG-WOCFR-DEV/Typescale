import type { Face } from './library';
import { ordreFor, type TdOrdre } from './td-ordre';
import { getArtifactT } from '../i18n/artifact-translation';

export type WorkshopArtifactLocale = 'fr' | 'en';
export type WorkshopExportLocale = WorkshopArtifactLocale | 'bilingual';

export type WorkshopArtifactOptions = {
    locale?: WorkshopArtifactLocale;
    faceName?: string;
    substituteNote?: string;
    orderCopy?: {
        why: readonly string[];
        derive: string;
        wordNote: string;
    };
};

export function seanceText(
    face: Face,
    ordre: TdOrdre = ordreFor(face),
    options: WorkshopArtifactOptions = {}
): string {
    const locale = options.locale ?? 'fr';
    const faceName = options.faceName ?? face.name;
    const why = options.orderCopy?.why ?? ordre.start.map(step => step.why);
    const derive = options.orderCopy?.derive ?? ordre.derive;
    const wordNote = options.orderCopy?.wordNote ?? ordre.wordNote;
    const t = getArtifactT(locale);
    const cssName = face.cssFamily.split(',')[0].replace(/"/g, '');
    const subst = face.substitute
        ? t($ => $.session.substitute, {
              cssName,
              substituteOf: face.substitute.of,
              note: options.substituteNote ?? face.substitute.note,
          })
        : t($ => $.session.file, { cssName });
    const refs = ordre.start
        .map((s, i) => `  ${i + 1}. ${s.char}  — ${why[i] ?? s.why}`)
        .join('\n');
    return t($ => $.session.template, {
        faceName,
        substitute: subst,
        references: refs,
        word: ordre.word,
        wordNote,
        derive,
    });
}

export function checklistText(ordre: TdOrdre, locale: WorkshopArtifactLocale = 'fr'): string {
    const t = getArtifactT(locale);
    const regularRows = ordre.start.map((s, i) => `[ ] ${i + 1}. ${s.char} Regular`).join('\n');
    const boldRows = ordre.start
        .map((s, i) => t($ => $.checklist.bold, { index: i + 1, char: s.char }))
        .join('\n');
    return t($ => $.checklist.template, { regularRows, boldRows });
}
