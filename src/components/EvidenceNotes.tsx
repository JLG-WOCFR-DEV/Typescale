import { useTranslation } from 'react-i18next';
import { CONTENT_SOURCES, evidenceForRoom } from '../data/content-evidence';
import type { FaceId } from '../data/library';
import type { RoomId } from '../rooms/registry';

export function EvidenceNotes({ room, faceId }: { room: RoomId; faceId: FaceId }) {
    const { t } = useTranslation('learning');
    const entries = evidenceForRoom(room, faceId);
    if (!entries.length) return null;
    return (
        <details className="border-t border-(--color-rule) pt-4 md:col-span-2 xl:col-span-4">
            <summary className="min-h-11 cursor-pointer py-2 text-ui-control font-medium">
                {t($ => $.evidence.title)}
            </summary>
            <p className="mt-2 max-w-[70ch] text-ui-control leading-relaxed text-(--color-ink-soft)">
                {t($ => $.evidence.intro)}
            </p>
            {entries.map(entry => (
                <section
                    key={entry.id}
                    className="mt-5 max-w-[70ch] text-ui-control leading-relaxed"
                >
                    <h3 className="text-ui-heading font-medium">
                        {t($ => $.evidence.entries[entry.id].title)}
                    </h3>
                    <p className="mt-1 text-ui-meta text-(--color-ink-soft)">
                        {t($ => $.evidence.kinds[entry.kind])} ·{' '}
                        {t($ => $.evidence.reviews[entry.review])}
                    </p>
                    <p className="mt-3">{t($ => $.evidence.entries[entry.id].statement)}</p>
                    <p className="mt-3">
                        <strong className="font-medium">{t($ => $.evidence.limit)}. </strong>
                        {t($ => $.evidence.entries[entry.id].limit)}
                    </p>
                    <ul className="mt-3 space-y-2">
                        {entry.sources.map(id => {
                            const source = CONTENT_SOURCES[id];
                            return (
                                <li key={id}>
                                    <a
                                        href={source.url}
                                        hrefLang={source.language}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="underline underline-offset-4"
                                    >
                                        {source.title}
                                    </a>
                                    <p className="text-ui-meta text-(--color-ink-soft)">
                                        {source.edition ? `${source.edition} · ` : ''}
                                        {t($ => $.evidence.consulted, { date: source.consultedOn })}
                                    </p>
                                </li>
                            );
                        })}
                    </ul>
                </section>
            ))}
        </details>
    );
}
