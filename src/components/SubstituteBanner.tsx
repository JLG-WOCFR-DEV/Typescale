import type { Face } from '../data/library';
import { useTranslation } from 'react-i18next';

export function SubstituteBanner({ face }: { face: Face }) {
    const { t } = useTranslation(['common', 'course']);
    if (face.reference?.length)
        return (
            <div className="border-b border-(--color-rule) bg-(--color-paper-2) px-4 py-3 text-ui-meta sm:px-8">
                <p>
                    {t($ => $.referenceFonts.banner, {
                        face: t($ => $.faces[face.id].name, { ns: 'course' }),
                        files: face.reference.map(font => font.name).join(', '),
                    })}
                </p>
                <p className="mt-1 text-(--color-ink-soft)">{t($ => $.referenceFonts.partial)}</p>
            </div>
        );
    if (!face.substitute) return null;
    const note = t($ => $.faces[face.id].substituteNote, { ns: 'course' });
    return (
        <div className="flex items-baseline justify-between gap-6 border-b border-(--color-proof) bg-(--color-proof) px-4 py-2.5 text-(--color-paper) sm:px-8">
            <p className="text-ui-meta leading-snug">
                <span className="font-medium tracking-wide uppercase">
                    {t($ => $.substitute.label)}
                </span>
                <span className="mx-2" aria-hidden="true">
                    ·
                </span>
                {t($ => $.substitute.summary, {
                    face: t($ => $.faces[face.id].name, { ns: 'course' }),
                    rendered: face.cssFamily.split(',')[0].replace(/"/g, ''),
                    original: face.substitute.of,
                })}
            </p>
            <p className="hidden max-w-sm text-right text-ui-caption leading-snug lg:block">
                {note}
            </p>
        </div>
    );
}
