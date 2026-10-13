import { useState, type Ref } from 'react';
import { useTranslation } from 'react-i18next';
import { SelectionGroup } from '../components/SelectionGroup';
import type { Face } from '../data/library';
import { PANTONE_SOURCES, PANTONE_TIMELINE, STUDY_SWATCHES } from '../data/pantone';
import type { PrintmakingCopy } from '../lib/use-printmaking';
import './PantoneLesson.css';

export function PantoneLesson({
    face,
    titleRef,
}: {
    face: Face;
    titleRef: Ref<HTMLHeadingElement>;
}) {
    const { t } = useTranslation('rooms');
    const copy = t($ => $.printmaking.pantone, {
        returnObjects: true,
    }) as PrintmakingCopy['pantone'];
    const [selected, setSelected] = useState<string>('red');
    const swatch = STUDY_SWATCHES.find(item => item.id === selected) ?? STUDY_SWATCHES[0];
    const rgb = [1, 3, 5].map(start => parseInt(swatch.hex.slice(start, start + 2), 16));

    return (
        <section className="pantone-lesson" aria-labelledby="pantone-title">
            <header className="pantone-intro">
                <h2 id="pantone-title" ref={titleRef} tabIndex={-1}>
                    {copy.title}
                </h2>
                <p>{copy.intro}</p>
            </header>
            <div className="pantone-exploration">
                <section className="pantone-palette" aria-labelledby="pantone-palette-title">
                    <h3 id="pantone-palette-title">{copy.paletteTitle}</h3>
                    <p id="pantone-palette-note">{copy.paletteNote}</p>
                    <SelectionGroup
                        label={copy.paletteLabel}
                        selectedId={selected}
                        onSelect={setSelected}
                        options={STUDY_SWATCHES.map(item => ({
                            id: item.id,
                            label: (
                                <>
                                    <span
                                        className="pantone-swatch-ink"
                                        style={{ backgroundColor: item.hex }}
                                        aria-hidden="true"
                                    />
                                    <span>{copy.swatches[item.id]}</span>
                                </>
                            ),
                        }))}
                        className="pantone-swatches"
                        buttonClassName="pantone-swatch"
                    />
                    <figure aria-describedby="pantone-palette-note">
                        <div
                            className="pantone-sample"
                            style={{ backgroundColor: swatch.hex, color: swatch.foreground }}
                        >
                            <p style={{ fontFamily: face.cssFamily }}>{copy.sample}</p>
                        </div>
                        <figcaption aria-live="polite" aria-atomic="true">
                            <span>
                                {copy.selected} : {copy.swatches[swatch.id]}
                            </span>
                            <span>
                                HEX {swatch.hex} · {copy.rgb} {rgb.join(' / ')}
                            </span>
                        </figcaption>
                    </figure>
                </section>
                <section className="pantone-principles" aria-labelledby="pantone-principles-title">
                    <h3 id="pantone-principles-title">{copy.principlesTitle}</h3>
                    <dl>
                        {Object.entries(copy.principles).map(([id, principle]) => (
                            <div key={id}>
                                <dt>{principle.title}</dt>
                                <dd>
                                    {principle.text}
                                    {id === 'paper' && (
                                        <>
                                            {' '}
                                            <a
                                                href={PANTONE_SOURCES.paper}
                                                target="_blank"
                                                rel="noreferrer"
                                            >
                                                {copy.sourceLink} (PDF)
                                            </a>
                                        </>
                                    )}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </section>
            </div>
            <section className="pantone-history" aria-labelledby="pantone-history-title">
                <h3 id="pantone-history-title">{copy.timelineTitle}</h3>
                <ol>
                    {PANTONE_TIMELINE.map(event => {
                        const entry = copy.timeline[event.id];
                        return (
                            <li key={event.id}>
                                <p className="pantone-date">{entry.date}</p>
                                <div>
                                    <h4>{entry.title}</h4>
                                    <p>{entry.text}</p>
                                    <a
                                        href={PANTONE_SOURCES[event.source]}
                                        target="_blank"
                                        rel="noreferrer"
                                        aria-label={`${copy.sourceLink} : ${entry.title}`}
                                    >
                                        {copy.sourceLink}
                                    </a>
                                </div>
                            </li>
                        );
                    })}
                </ol>
            </section>
            <section className="pantone-adobe" aria-labelledby="pantone-adobe-title">
                <h3 id="pantone-adobe-title">{copy.adobeTitle}</h3>
                <p>{copy.adobeIntro}</p>
                {Object.entries(copy.adobe).map(([id, entry]) => (
                    <details key={id}>
                        <summary>{entry.title}</summary>
                        <p>{entry.text}</p>
                        <p className="pantone-source-links">
                            {(id === 'documents'
                                ? (['illustrator', 'photoshop'] as const)
                                : (['illustrator', 'indesign'] as const)
                            ).map(source => (
                                <a
                                    key={source}
                                    href={PANTONE_SOURCES[source]}
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    {copy.sources[source]}
                                </a>
                            ))}
                        </p>
                    </details>
                ))}
            </section>
            <section className="pantone-takeaway">
                <h3>{copy.takeawayTitle}</h3>
                <p>{copy.takeaway}</p>
            </section>
            <details className="pantone-sources">
                <summary>{copy.sourcesTitle}</summary>
                <p>{copy.sourcesNote}</p>
                <ul>
                    {Object.entries(PANTONE_SOURCES).map(([id, url]) => (
                        <li key={id}>
                            <a href={url} target="_blank" rel="noreferrer">
                                {copy.sources[id as keyof typeof PANTONE_SOURCES]}
                            </a>
                        </li>
                    ))}
                </ul>
            </details>
        </section>
    );
}
