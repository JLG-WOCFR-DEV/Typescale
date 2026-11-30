import { Fragment, useId, useState } from 'react';
import { FINE, MOT } from '../data/fr-espace';
import './LessonPractice.css';

const NAMES: Record<string, readonly [string, string]> = {
    '?': ['point d’interrogation', 'question mark'],
    '!': ['point d’exclamation', 'exclamation mark'],
    ';': ['point-virgule', 'semicolon'],
    ':': ['deux-points', 'colon'],
    '«': ['guillemet ouvrant', 'opening guillemet'],
    '»': ['guillemet fermant', 'closing guillemet'],
};
export function PunctuationMarks({
    text,
    en,
    family,
}: {
    text: string;
    en: boolean;
    family: string;
}) {
    // The body copy also contains HTML entities such as &#8239; whose semicolon belongs to the code.
    return (
        <>
            {text.split(/(&[#\w]+;|[?!;:«»])/u).map((part, i) =>
                NAMES[part] ? (
                    <span
                        className="punctuation-sample"
                        key={i}
                        style={{ fontFamily: family }}
                        role="img"
                        aria-label={NAMES[part][en ? 1 : 0]}
                        title={NAMES[part][en ? 1 : 0]}
                    >
                        {part}
                    </span>
                ) : (
                    <Fragment key={i}>{part}</Fragment>
                )
            )}
        </>
    );
}
export function PunctuationPractice({ en, family }: { en: boolean; family: string }) {
    const [sign, setSign] = useState('?');
    const [tight, setTight] = useState(true);
    const [reveal, setReveal] = useState(false);
    const [width, setWidth] = useState(13);
    const label = useId();
    const gap = tight ? FINE : MOT;
    return (
        <section
            className="lesson-practice"
            aria-label={en ? 'Punctuation at a line break' : 'La ponctuation à la coupure'}
        >
            <h2>{en ? 'Keep the mark with its word' : 'Garder le signe avec son mot'}</h2>
            <p>
                {en
                    ? 'Set a short line in French. Change the space, then narrow the measure to see which letters move with the mark.'
                    : 'Compose une ligne courte en français. Change d’espace, puis réduis la largeur pour voir ce qui passe à la ligne avec le signe.'}
            </p>
            <div className="lesson-controls">
                {['?', '!'].map(ch => (
                    <button
                        key={ch}
                        type="button"
                        aria-label={NAMES[ch][en ? 1 : 0]}
                        aria-pressed={sign === ch}
                        style={{ fontFamily: family }}
                        onClick={() => setSign(ch)}
                    >
                        {ch}
                    </button>
                ))}
            </div>
            <div className="lesson-controls">
                <button type="button" aria-pressed={!tight} onClick={() => setTight(false)}>
                    {en ? 'Word space' : 'Espace ordinaire'}
                </button>
                <button type="button" aria-pressed={tight} onClick={() => setTight(true)}>
                    {en ? 'Narrow no-break space' : 'Espace fine insécable'}
                </button>
            </div>
            <figure className="lesson-figure">
                <p
                    lang="fr"
                    data-space-example=""
                    className="border-r border-current pr-1 text-2xl"
                    style={{
                        width: `${width}ch`,
                        maxWidth: '100%',
                        fontFamily: family,
                        whiteSpace: 'normal',
                        overflowWrap: 'normal',
                    }}
                >
                    Alors, vraiment{gap}
                    {sign}
                </p>
                <figcaption>
                    {tight
                        ? en
                            ? 'The narrow no-break space keeps the mark attached to vraiment.'
                            : 'La fine insécable maintient le signe avec « vraiment ».'
                        : en
                          ? 'The word space allows a line break before the mark.'
                          : 'L’espace ordinaire autorise une coupure avant le signe.'}
                </figcaption>
            </figure>
            <label htmlFor={label}>
                {en ? 'Line width' : 'Largeur de ligne'} · {width} ch
            </label>
            <input
                id={label}
                type="range"
                min="8"
                max="22"
                step=".25"
                className="block min-h-8 w-full max-w-sm"
                value={width}
                onChange={e => setWidth(Number(e.target.value))}
            />
            <button type="button" aria-expanded={reveal} onClick={() => setReveal(!reveal)}>
                {en ? 'Inspect the space' : 'Inspecter l’espace'}
            </button>
            {reveal && (
                <p className="lesson-feedback" aria-live="polite">
                    <span aria-hidden>t ▏ ▕ {sign}</span> · {tight ? 'U+202F' : 'U+0020'} ·{' '}
                    {NAMES[sign][en ? 1 : 0]}
                </p>
            )}
        </section>
    );
}
