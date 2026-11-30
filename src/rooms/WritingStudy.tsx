import { useState } from 'react';
import { WRITING_STUDIES } from '../data/writing-studies';
import type { EraId } from '../data/writing';
import '../fonts/faces/garamond.css';
import '../fonts/faces/cormorant.css';
import './LessonPractice.css';

const CAROLINE: Record<string, { width: number; path: string }> = {
    m: {
        width: 60,
        path: 'M4 18 Q10 12 10 20 V51 M10 29 C16 8 32 10 32 25 V51 M32 29 C38 9 53 9 53 25 V45 Q54 51 58 47',
    },
    i: { width: 20, path: 'M4 18 Q10 12 10 20 V44 Q10 51 16 47' },
    n: { width: 41, path: 'M4 18 Q10 12 10 20 V51 M10 29 C17 8 34 10 34 25 V45 Q35 51 39 47' },
    u: { width: 41, path: 'M4 18 Q10 12 10 20 V38 C10 60 32 49 34 33 M34 15 V44 Q34 52 39 47' },
};
const TEXTURA: typeof CAROLINE = {
    m: {
        width: 46,
        path: 'M2 20 L8 14 L10 18 V49 L14 46 M10 23 L17 15 L23 20 V49 L27 46 M23 23 L30 15 L36 20 V46 L40 50 L43 47',
    },
    i: { width: 18, path: 'M2 20 L8 14 L10 18 V45 L14 50 L17 47' },
    n: { width: 33, path: 'M2 20 L8 14 L10 18 V49 L14 46 M10 23 L17 15 L23 20 V45 L27 50 L31 47' },
    u: { width: 33, path: 'M2 20 L8 14 L10 18 V44 L16 49 L23 42 M19 18 L23 14 V45 L27 50 L31 47' },
};
function HandLine({ gothic, detail = false }: { gothic: boolean; detail?: boolean }) {
    const table = gothic ? TEXTURA : CAROLINE;
    const letters = Array.from(detail ? 'mi' : 'minimum', c => table[c]);
    const lengths = letters.map((_, i) => letters.slice(0, i).reduce((n, l) => n + l.width, 0));
    const width = lengths[lengths.length - 1] + letters[letters.length - 1].width;
    return (
        <svg
            role="img"
            aria-label={detail ? 'mi' : 'minimum'}
            viewBox={`-3 6 ${width + 6} 55`}
            className="block h-20 max-w-full"
            preserveAspectRatio="xMinYMid meet"
        >
            <path d={`M0 50H${width}`} stroke="currentColor" opacity=".2" />
            {letters.map(({ path }, i) => (
                <path
                    key={lengths[i]}
                    d={path}
                    transform={`translate(${lengths[i]} 0)`}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={gothic ? 5.3 : 3.5}
                    strokeLinejoin={gothic ? 'miter' : 'round'}
                />
            ))}
        </svg>
    );
}
/** A teaching drawing of uncial capitals, used only to observe rounded bowls. */
const UNCIAL_LUMEN =
    'M5 12 V49 H25 M33 13 V37 C33 55 58 53 58 35 V13 M70 49 V26 C70 7 88 7 88 26 V48 M88 26 C88 7 107 7 107 26 V49 M146 13 C111 6 111 54 146 48 M125 30 H143 M157 50 V13 L184 49 V12';
function WritingWord({ era, detail }: { era: EraId; detail: boolean }) {
    if (era === 'gothique' || era === 'caroline')
        return <HandLine gothic={era === 'gothique'} detail={detail} />;
    if (era === 'onciale')
        return (
            <svg
                role="img"
                aria-label={detail ? 'ME' : 'LUMEN'}
                viewBox={detail ? '64 2 89 57' : '0 2 192 57'}
                className="block h-20 max-w-full"
                preserveAspectRatio="xMinYMid meet"
            >
                <path d={UNCIAL_LUMEN} fill="none" stroke="currentColor" strokeWidth="4" />
            </svg>
        );
    const family =
        era === 'pierre'
            ? 'Cinzel, serif'
            : era === 'humaniste'
              ? '"Cormorant Garamond", serif'
              : '"EB Garamond", serif';
    return (
        <p className="lesson-example" lang="la" style={{ fontFamily: family }}>
            {era === 'pierre'
                ? detail
                    ? 'VM'
                    : 'LVMEN'
                : era === 'humaniste'
                  ? detail
                      ? 'eo'
                      : 'eo loco'
                  : detail
                    ? 'mi'
                    : 'minimum'}
        </p>
    );
}
export function WritingStudy({ era, en }: { era: EraId; en: boolean }) {
    const [detail, setDetail] = useState(false);
    const [clues, setClues] = useState<string[]>([]);
    const [checked, setChecked] = useState(false);
    const study = WRITING_STUDIES[era];
    const reading = en ? study.en : study.fr;
    const choices = [
        ['round', en ? 'Rounded shoulders' : 'Épaules arrondies'],
        ['broken', en ? 'Angled joints' : 'Raccords anguleux'],
        ['close', en ? 'Narrow, repeated gaps' : 'Blancs étroits et répétés'],
        ['wide', en ? 'Open curved spaces' : 'Blancs ouverts et courbes'],
    ];
    const correct = clues.length === 2 && clues.includes('broken') && clues.includes('close');
    return (
        <section
            className="lesson-practice"
            aria-label={en ? 'Read a specimen' : 'Lire un spécimen'}
        >
            <h2>{en ? 'Read the marks left by the tool' : 'Lire les traces de l’outil'}</h2>
            <p>{reading.tool}</p>
            <figure className="lesson-figure">
                <WritingWord era={era} detail={detail} />
                <figcaption>
                    {en ? 'Original teaching study. ' : 'Étude pédagogique originale. '}
                    {reading.focus}
                </figcaption>
                <button type="button" aria-pressed={detail} onClick={() => setDetail(!detail)}>
                    {en ? 'Enlarge the detail' : 'Agrandir le détail'}
                </button>
            </figure>
            <h3>{en ? 'Try the gesture' : 'Essayer le geste'}</h3>
            <p>{reading.action}</p>
            <details>
                <summary>{en ? 'Check your drawing' : 'Vérifier ton dessin'}</summary>
                <p>{reading.check}</p>
            </details>
            <a className="lesson-source" href={study.url} target="_blank" rel="noreferrer">
                {study.source}
            </a>
            <fieldset className="lesson-figure">
                <legend className="font-semibold">
                    {en ? 'Recognise textura' : 'Reconnaître la textura'}
                </legend>
                <p>
                    {en
                        ? 'Both lines spell minimum. Which two features distinguish line B from line A?'
                        : 'Les deux lignes disent « minimum ». Quels sont les deux indices qui distinguent B de A ?'}
                </p>
                <div className="lesson-columns">
                    <figure>
                        <figcaption>A</figcaption>
                        <HandLine gothic={false} />
                    </figure>
                    <figure>
                        <figcaption>B</figcaption>
                        <HandLine gothic />
                    </figure>
                </div>
                <div className="lesson-controls">
                    {choices.map(([id, label]) => (
                        <label className="lesson-choice" key={id}>
                            <input
                                type="checkbox"
                                checked={clues.includes(id)}
                                onChange={event => {
                                    setClues(
                                        event.target.checked
                                            ? [...clues, id]
                                            : clues.filter(x => x !== id)
                                    );
                                    setChecked(false);
                                }}
                            />{' '}
                            {label}
                        </label>
                    ))}
                </div>
                <button type="button" onClick={() => setChecked(true)}>
                    {en ? 'Check my clues' : 'Vérifier mes indices'}
                </button>
                {checked && (
                    <p className="lesson-feedback" aria-live="polite">
                        {correct
                            ? en
                                ? 'Correct. '
                                : 'Exact. '
                            : en
                              ? 'Look again at the m. '
                              : 'Reviens au m. '}
                        {en
                            ? 'On line B its stems meet at an angle and enclose narrow gaps. On line A the shoulders curve around wider spaces.'
                            : 'En B, les fûts se rejoignent en angle et enferment des blancs étroits. En A, les épaules arrondies entourent des blancs plus larges.'}
                    </p>
                )}
            </fieldset>
        </section>
    );
}
