import { FitProof } from '../components/FitProof';
import { useId, type CSSProperties } from 'react';
import {
    editorialGeometry,
    editorialPassages,
    type EditorialOptions,
} from '../data/editorial-workshop';
import type { Face } from '../data/library';
import { useEditorialCopy } from '../lib/use-editorial-workshop';

// A table region needs a tab stop for native horizontal keyboard scrolling.
/* oxlint-disable jsx-a11y/no-noninteractive-tabindex */

export function EditorialComparison({
    face,
    text,
    options,
    reading,
}: {
    face: Face;
    text: string;
    options: EditorialOptions;
    reading: boolean;
}) {
    const { copy } = useEditorialCopy();
    const sheets = (
        <div className={`editorial-comparison${reading ? ' editorial-comparison-reading' : ''}`}>
            {[false, true].map(corrected => (
                <section
                    key={String(corrected)}
                    aria-label={corrected ? copy.labels.after : copy.labels.before}
                >
                    <h2 className="text-ui-heading">
                        {corrected ? copy.labels.after : copy.labels.before}
                    </h2>
                    <EditionExtract
                        face={face}
                        text={text}
                        options={options}
                        corrected={corrected}
                        reading={reading}
                    />
                </section>
            ))}
        </div>
    );
    return reading ? sheets : <FitProof>{sheets}</FitProof>;
}

export function EditionExtract({
    face,
    text,
    options,
    corrected,
    reading,
}: {
    face: Face;
    text: string;
    options: EditorialOptions;
    corrected: boolean;
    reading: boolean;
}) {
    const { copy, i18n } = useEditorialCopy();
    const id = useId();
    const paragraphs = editorialPassages(text);
    const firstParagraph = paragraphs[0]?.text ?? copy.labels.empty;
    const lastWord = firstParagraph.match(/\S+\s*$/)?.[0] ?? '';
    const paragraphStart = firstParagraph.slice(0, firstParagraph.length - lastWord.length);
    const geometry = editorialGeometry(options);
    const hierarchy = corrected && options.hierarchy;
    const style: CSSProperties = {
        fontFamily: face.cssFamily,
        fontVariantNumeric: corrected && options.tabular ? 'tabular-nums' : 'normal',
    };
    return (
        <article
            className={`editorial-extract${hierarchy ? ' editorial-extract-hierarchy' : ''}`}
            lang={i18n.resolvedLanguage}
            style={style}
        >
            <h3>{copy.labels.chapter}</h3>
            <p>
                <span lang={options.textLanguage}>{paragraphStart}</span>
                <span className="editorial-note-tail">
                    <span lang={options.textLanguage}>{lastWord}</span>{' '}
                    <a
                        id={`${id}-marker`}
                        href={`#${id}-note`}
                        aria-label={copy.labels.marker}
                        onClick={event => {
                            event.preventDefault();
                            document.getElementById(`${id}-note`)?.focus();
                        }}
                    >
                        <sup>1</sup>
                    </a>
                </span>
            </p>
            <figure>
                <svg
                    viewBox={`0 0 ${geometry.width} ${geometry.height}`}
                    role="img"
                    aria-label={copy.labels.figure}
                >
                    <rect
                        x="0.5"
                        y="0.5"
                        width={geometry.width - 1}
                        height={geometry.height - 1}
                        fill="var(--color-paper)"
                        stroke="var(--color-ink-soft)"
                        strokeWidth="1"
                    />
                    <rect
                        x={options.inner}
                        y={options.top}
                        width={geometry.bodyWidth}
                        height={geometry.bodyHeight}
                        fill="var(--color-paper-2)"
                        stroke="var(--color-proof-text)"
                        strokeWidth="1"
                    />
                </svg>
                <figcaption>{copy.labels.figure}</figcaption>
            </figure>
            {paragraphs[1] && <p lang={options.textLanguage}>{paragraphs[1].text}</p>}
            <div
                className="editorial-table-wrap"
                role="region"
                aria-label={copy.labels.table}
                tabIndex={0}
                data-keyboard-scope="local"
            >
                <table>
                    <caption>{copy.labels.table}</caption>
                    <thead>
                        <tr>
                            <th scope="col">{copy.labels.item}</th>
                            <th scope="col">{copy.labels.pages}</th>
                            <th scope="col">{copy.labels.minutes}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {[
                            [copy.labels.row1, '8', '1,5'],
                            [copy.labels.row2, '12', '18,0'],
                            [copy.labels.row3, '128', '7,5'],
                        ].map(([name, pages, minutes]) => (
                            <tr key={name}>
                                <th scope="row">{name}</th>
                                <td>{pages}</td>
                                <td>{minutes}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {reading &&
                paragraphs.slice(2).map(({ id, text: paragraph }) => (
                    <p key={id} lang={options.textLanguage}>
                        {paragraph}
                    </p>
                ))}
            <p id={`${id}-note`} tabIndex={-1} className="editorial-note">
                {copy.labels.note}{' '}
                <a
                    href={`#${id}-marker`}
                    aria-label={copy.labels.back}
                    onClick={event => {
                        event.preventDefault();
                        document.getElementById(`${id}-marker`)?.focus();
                    }}
                >
                    <svg
                        aria-hidden="true"
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                    >
                        <path d="m6 10 6-6 6 6M12 4v16" />
                    </svg>
                </a>
            </p>
        </article>
    );
}
