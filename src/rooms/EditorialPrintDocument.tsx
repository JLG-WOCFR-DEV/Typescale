import { forwardRef } from 'react';
import {
    EDITORIAL_ROOMS,
    editorialGeometry,
    editorialSpreads,
    type EditorialOptions,
    type EditorialRoom,
} from '../data/editorial-workshop';
import type { Face } from '../data/library';
import { editorialFlowStyle } from '../lib/editorial-layout';
import { useEditorialCopy } from '../lib/use-editorial-workshop';
import { EditorialPage } from './EditorialPage';
import { EditorialText } from './EditorialText';
import { EditionExtract } from './EditorialComparison';

export type EditorialPrintSnapshot = {
    face: Face;
    projectId: string;
    projectName: string;
    text: string;
    options: EditorialOptions;
    observations: Record<EditorialRoom, string>;
    guide: Record<EditorialRoom, boolean>;
    pages: number | null;
    language: string;
};

export const EditorialPrintDocument = forwardRef<
    HTMLDivElement,
    { snapshot: EditorialPrintSnapshot }
>(function EditorialPrintDocument({ snapshot }, measure) {
    const { copy } = useEditorialCopy();
    const { face, options, text, pages, observations, guide } = snapshot;
    const geometry = editorialGeometry(options);
    return (
        <section
            className="editorial-print-document"
            aria-hidden="true"
            inert
            lang={snapshot.language}
        >
            <div className="editorial-print-measure">
                <div
                    ref={measure}
                    className="editorial-flow"
                    style={editorialFlowStyle(options, face.cssFamily)}
                >
                    <EditorialText text={text} options={options} />
                </div>
            </div>
            <article className="editorial-print-report">
                <h1>{copy.print.title}</h1>
                <p>
                    {copy.print.project}: {snapshot.projectName} · {snapshot.projectId}
                </p>
                <p>
                    {copy.print.face}: {face.name} · {face.cssFamily}
                </p>
                <p>
                    {copy.print.source}:{' '}
                    {face.reference?.map(font => font.name).join(', ') ?? face.cssFamily}
                </p>
                {face.substitute && (
                    <p>
                        {copy.print.substitute}: {face.substitute.of}. {face.substitute.note}
                    </p>
                )}
                <p>{copy.labels.limits}</p>
                <p>{copy.print.instructions}</p>
                <h2>{copy.labels.shared}</h2>
                <table>
                    <caption>{copy.print.settings}</caption>
                    <tbody>
                        <tr>
                            <th scope="row">{copy.controls.format}</th>
                            <td>
                                {options.format.toUpperCase()} · {geometry.width} ×{' '}
                                {geometry.height} mm
                            </td>
                        </tr>
                        <tr>
                            <th scope="row">{copy.controls.columns}</th>
                            <td>{options.columns}</td>
                        </tr>
                        {(
                            [
                                'inner',
                                'outer',
                                'top',
                                'bottom',
                                'gutter',
                                'body',
                                'leading',
                            ] as const
                        ).map(key => (
                            <tr key={key}>
                                <th scope="row">{copy.controls[key]}</th>
                                <td>
                                    {options[key]}{' '}
                                    {key === 'body' || key === 'leading' ? 'pt' : 'mm'}
                                </td>
                            </tr>
                        ))}
                        {(
                            [
                                'grid',
                                'justify',
                                'protection',
                                'chapterBreak',
                                'hierarchy',
                                'tabular',
                            ] as const
                        ).map(key => (
                            <tr key={key}>
                                <th scope="row">{copy.controls[key]}</th>
                                <td>{options[key] ? copy.print.yes : copy.print.no}</td>
                            </tr>
                        ))}
                        <tr>
                            <th scope="row">{copy.controls.textLanguage}</th>
                            <td>
                                {options.textLanguage === 'fr'
                                    ? copy.controls.french
                                    : copy.controls.english}
                            </td>
                        </tr>
                    </tbody>
                </table>
                <h2>{copy.guide.title}</h2>
                <p>{copy.guide.brief}</p>
                <p>{copy.guide.declared}</p>
                {EDITORIAL_ROOMS.map(room => (
                    <section key={room}>
                        <h3>
                            {copy.rooms[room].label} ·{' '}
                            {guide[room] ? copy.print.complete : copy.print.incomplete}
                        </h3>
                        <p>{copy.guide.steps[room].check}</p>
                        <p className="editorial-print-observation">
                            {observations[room] || copy.print.noObservation}
                        </p>
                    </section>
                ))}
            </article>
            {pages !== null &&
                editorialSpreads(pages).map(([left, right]) => (
                    <div
                        key={left ?? 'opening'}
                        className={`editorial-print-spread editorial-print-${options.format}`}
                        style={{ width: `${geometry.width * 2}mm`, height: `${geometry.height}mm` }}
                    >
                        <EditorialPage
                            face={face}
                            options={options}
                            text={text}
                            page={left}
                            side="left"
                        />
                        <EditorialPage
                            face={face}
                            options={options}
                            text={text}
                            page={right}
                            side="right"
                        />
                    </div>
                ))}
            <section
                className="editorial-print-report editorial-print-edition"
                style={{ fontSize: `${options.body}pt`, lineHeight: `${options.leading}pt` }}
            >
                <h2>{copy.print.edition}</h2>
                <p>{copy.labels.figures}</p>
                <EditionExtract face={face} text={text} options={options} corrected reading />
            </section>
        </section>
    );
});
