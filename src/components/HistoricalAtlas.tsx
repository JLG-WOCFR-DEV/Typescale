import { IconButton } from './IconButton';
import { useEffect, useId, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
    ATLAS_FAMILIES,
    ATLAS_SOURCES,
    ATLAS_CONSULTED_ON,
    atlasDossier,
    atlasOutlineFileId,
    atlasSources,
    type AtlasDossier,
    type AtlasSourceId,
} from '../data/history-atlas';
import { FACES, type Face } from '../data/library';
import { fontCatalogueEntry } from '../data/font-catalogue';
import { useFaceOutline } from '../lib/font-outline';
import { useReferenceFonts } from '../lib/reference-fonts';
import { useProjectSetting } from '../lib/td-draft';
import type { historyAtlasFr } from '../i18n/resources/fr/history-atlas';
import { FaceLoadError } from './FaceLoadError';
import { GlyphStage } from './GlyphStage';

const GLYPHS = ['a', 'g', 'c', 'e', 'n', 'o', 'R', 'i', 'm', '0', 'O'];

export function HistoricalAtlas({ face, onClose }: { face: Face; onClose: () => void }) {
    const { t } = useTranslation('rooms');
    const copy = t($ => $.historyAtlas, { returnObjects: true }) as typeof historyAtlasFr;
    const [selected, setSelected] = useProjectSetting(
        face.id,
        'historyAtlas.family',
        atlasDossier(face.id).id
    );
    const [storedGlyph, setGlyph] = useProjectSetting(face.id, 'historyAtlas.glyph', 'a');
    const dossier = atlasDossier(selected);
    const char = GLYPHS.includes(storedGlyph) ? storedGlyph : 'a';
    const content = copy.dossiers[dossier.id];
    const id = useId();
    const headingRef = useRef<HTMLHeadingElement>(null);
    useEffect(() => {
        headingRef.current?.focus();
    }, []);

    function sourceLinks(sources: readonly AtlasSourceId[]) {
        return (
            <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-ui-caption text-(--color-ink-soft)">
                {sources.map(sourceId => (
                    <li key={sourceId}>
                        <a
                            className="underline underline-offset-4"
                            href={ATLAS_SOURCES[sourceId].url}
                            hrefLang={ATLAS_SOURCES[sourceId].lang}
                        >
                            {ATLAS_SOURCES[sourceId].title}
                        </a>
                    </li>
                ))}
            </ul>
        );
    }

    return (
        <section
            aria-labelledby={`${id}-title`}
            data-keyboard-scope="local"
            className="border-b border-(--color-ink) bg-(--color-paper-2) px-4 py-8 sm:px-8"
        >
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row">
                <div className="min-w-0 flex-1">
                    <p className="text-ui-caption text-(--color-proof-text)">{copy.pilot}</p>
                    <h2
                        id={`${id}-title`}
                        ref={headingRef}
                        tabIndex={-1}
                        className="mt-2 text-ui-section"
                    >
                        {copy.title}
                    </h2>
                </div>
                <IconButton type="button" onClick={onClose} icon="close" label={copy.close} />
            </div>
            <p className="mt-4 max-w-[65ch] text-ui-lead leading-relaxed">{copy.intro}</p>
            <label htmlFor={`${id}-family`} className="mt-6 block text-ui-control">
                {copy.select}
            </label>
            <select
                id={`${id}-family`}
                value={dossier.id}
                onChange={event => setSelected(event.target.value)}
                className="mt-2 min-h-11 w-full max-w-sm border border-(--color-rule) bg-transparent p-2 text-ui-input"
            >
                {ATLAS_FAMILIES.map(item => (
                    <option key={item} value={item}>
                        {copy.dossiers[item].name}
                    </option>
                ))}
            </select>
            <div className="mt-8 grid min-w-0 gap-8 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
                <article className="min-w-0">
                    <h3 className="text-ui-section">{content.name}</h3>
                    <p className="mt-2 text-ui-lead text-(--color-ink-soft)">{content.subtitle}</p>
                    <h4 className="mt-6 text-ui-body font-medium">{copy.timeline}</h4>
                    <ol className="mt-3 divide-y divide-(--color-rule) border-y border-(--color-rule)">
                        {dossier.timeline.map(event => (
                            <li key={event.id} className="py-4">
                                <p className="text-ui-caption text-(--color-proof-text)">
                                    <time
                                        dateTime={
                                            /^\d{4}(?:-\d{2}){0,2}$/.test(event.date)
                                                ? event.date
                                                : undefined
                                        }
                                    >
                                        {event.date}
                                    </time>{' '}
                                    · {copy.kinds[event.kind]}
                                </p>
                                <p className="mt-2 max-w-[65ch] text-ui-lead leading-relaxed">
                                    {content.timeline[event.id]}
                                </p>
                                {sourceLinks(event.sources)}
                            </li>
                        ))}
                    </ol>
                    {dossier.sections.map(section => (
                        <section key={section.id} className="mt-7">
                            <h4 className="text-ui-body font-medium">
                                {copy.sections[section.id]}
                            </h4>
                            <p className="mt-2 max-w-[65ch] text-ui-lead leading-relaxed">
                                {content.sections[section.id]}
                            </p>
                            {sourceLinks(section.sources)}
                        </section>
                    ))}
                </article>
                <aside className="min-w-0 border-t border-(--color-rule) pt-6 xl:border-t-0 xl:border-l xl:pt-0 xl:pl-6">
                    <h3 className="text-ui-body font-medium">{copy.observe}</h3>
                    {dossier.specimen.kind === 'unavailable' ? (
                        <p className="mt-2 text-ui-lead leading-relaxed">{copy.unavailable}</p>
                    ) : (
                        <AtlasFileSpecimen
                            specimen={dossier.specimen}
                            fileId={atlasOutlineFileId(dossier)!}
                            char={char}
                            copy={copy}
                            id={id}
                            onGlyph={setGlyph}
                        />
                    )}
                    <p className="mt-6 text-ui-lead leading-relaxed">{content.observation}</p>
                    <h3 className="mt-8 text-ui-body font-medium">{copy.sources}</h3>
                    <p className="mt-2 text-ui-caption text-(--color-ink-soft)">
                        {t($ => $.historyAtlas.consulted, { date: ATLAS_CONSULTED_ON })}
                    </p>
                    {sourceLinks(atlasSources(dossier))}
                </aside>
            </div>
        </section>
    );
}

function AtlasFileSpecimen({
    specimen,
    fileId,
    char,
    copy,
    id,
    onGlyph,
}: {
    specimen: Exclude<AtlasDossier['specimen'], { kind: 'unavailable' }>;
    fileId: string;
    char: string;
    copy: typeof historyAtlasFr;
    id: string;
    onGlyph: (value: string) => void;
}) {
    const { t } = useTranslation('rooms');
    const family =
        specimen.kind === 'course-face' ? FACES.find(item => item.id === specimen.faceId)! : null;
    const { fonts } = useReferenceFonts();
    const catalogue = family ? fontCatalogueEntry(family, fonts) : null;
    const outline = useFaceOutline(fileId);
    const glyph =
        outline.status === 'ready' && outline.face.hasGlyph(char) ? outline.face.glyph(char) : null;
    const renderedFamily =
        outline.status === 'ready'
            ? outline.face.metrics.familyName
            : specimen.kind === 'bundled-file'
              ? specimen.renderedFamily
              : catalogue!.renderedFamily;

    return (
        <>
            <p className="mt-2 text-ui-control">
                {t($ => $.historyAtlas.rendered, { family: renderedFamily })}
            </p>
            {catalogue?.relationship === 'local-reference' && (
                <p className="mt-3 text-ui-control text-(--color-proof-text)">{copy.local}</p>
            )}
            {specimen.kind === 'bundled-file' && (
                <p className="mt-3 text-ui-control text-(--color-proof-text)">{copy.bundled}</p>
            )}
            <label htmlFor={`${id}-glyph`} className="mt-5 block text-ui-control">
                {copy.glyph}
            </label>
            <select
                id={`${id}-glyph`}
                value={char}
                onChange={event => onGlyph(event.target.value)}
                className="mt-2 min-h-11 w-full border border-(--color-rule) bg-transparent p-2 text-ui-input"
            >
                {GLYPHS.map(item => (
                    <option key={item}>{item}</option>
                ))}
            </select>
            <figure className="mt-4">
                {outline.status === 'loading' && (
                    <p role="status" className="py-8 text-ui-control">
                        {copy.loading}
                    </p>
                )}
                {outline.status === 'error' && (
                    <FaceLoadError message={copy.error} onRetry={outline.retry} className="py-8" />
                )}
                {outline.status === 'ready' &&
                    (glyph ? (
                        <GlyphStage
                            glyph={glyph}
                            metrics={outline.face.metrics}
                            className="h-56 w-full"
                        >
                            <path d={glyph.d} transform="scale(1,-1)" fill="currentColor" />
                        </GlyphStage>
                    ) : (
                        <p role="status" className="py-8 text-ui-control">
                            {copy.missing}
                        </p>
                    ))}
                <figcaption className="text-ui-caption leading-relaxed text-(--color-ink-soft)">
                    {copy.sampleLimit}
                </figcaption>
            </figure>
        </>
    );
}
