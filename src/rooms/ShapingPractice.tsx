import { useState } from 'react';
import { SHAPING_TRACES } from '../data/shaping-traces';
import '../fonts/faces/garamond.css';
import './LessonPractice.css';

const office = SHAPING_TRACES.cases.find(item => item.id === 'latin-ligature')!;
const groups = office.glyphs.map((glyph, index) => ({
    ...glyph,
    letters: office.text.slice(glyph.cluster, office.glyphs[index + 1]?.cluster),
}));

export function ShapingPractice({ en }: { en: boolean }) {
    const [step, setStep] = useState(0);
    const [joined, setJoined] = useState(true);
    return (
        <section
            className="lesson-practice"
            aria-label={en ? 'From typing to ink' : 'De la saisie au dessin'}
        >
            <h2>
                {en
                    ? 'What happens to the two f’s in office?'
                    : 'Que deviennent les deux f du mot office ?'}
            </h2>
            <p>
                {en
                    ? 'The text keeps every letter you typed. To display it, the font supplies drawings called glyphs. Follow the same word through three stages in EB Garamond.'
                    : 'Le texte conserve toutes les lettres que tu tapes. Pour les afficher, la fonte fournit des dessins appelés glyphes. Suis le même mot en trois étapes dans EB Garamond.'}
            </p>
            <div className="lesson-controls">
                {(en
                    ? ['Typed letters', 'Glyphs chosen', 'Placed on the line']
                    : ['Lettres saisies', 'Glyphes choisis', 'Placement sur la ligne']
                ).map((label, i) => (
                    <button
                        type="button"
                        key={i}
                        aria-pressed={step === i}
                        onClick={() => setStep(i)}
                    >
                        {label}
                    </button>
                ))}
            </div>
            <figure className="lesson-figure">
                {step === 0 && (
                    <>
                        <div className="flex flex-wrap gap-2" lang="en">
                            {Array.from(office.text, (char, i) => (
                                <span key={i} className="border border-current px-2 text-2xl">
                                    {char}
                                </span>
                            ))}
                        </div>
                        <figcaption>
                            {en
                                ? 'Six letters are stored. Copying the word preserves all six.'
                                : 'Six lettres sont enregistrées. Copier le mot conserve les six.'}
                        </figcaption>
                    </>
                )}
                {step === 1 && (
                    <>
                        <div className="flex flex-wrap gap-2" lang="en">
                            {groups.map(g => (
                                <span
                                    key={g.cluster}
                                    className="border border-current px-2 text-3xl"
                                    style={{
                                        fontFamily: '"EB Garamond", serif',
                                        fontVariantLigatures: 'common-ligatures',
                                    }}
                                >
                                    {g.letters}
                                </span>
                            ))}
                        </div>
                        <figcaption>
                            {en
                                ? 'Six letters, four glyphs. The font supplies one drawing for ffi. That shared drawing is called a ligature.'
                                : 'Six lettres, quatre glyphes. La fonte fournit un seul dessin pour ffi. Ce dessin commun est une ligature.'}
                        </figcaption>
                    </>
                )}
                {step === 2 && (
                    <>
                        <p
                            className="lesson-example"
                            lang="en"
                            style={{
                                fontFamily: '"EB Garamond", serif',
                                fontFeatureSettings: `"liga" ${joined ? 1 : 0}`,
                            }}
                        >
                            office
                        </p>
                        <figcaption>
                            {en
                                ? 'Look at the joins between f, f and i. Each glyph advances the starting point for the next. Toggle the ligatures to compare the same word.'
                                : 'Observe la jonction entre f, f et i. Chaque glyphe avance le point de départ du suivant. Bascule les ligatures pour comparer le même mot.'}
                        </figcaption>
                        <button
                            type="button"
                            aria-pressed={joined}
                            onClick={() => setJoined(!joined)}
                        >
                            {en ? 'Common ligatures' : 'Ligatures courantes'}
                        </button>
                    </>
                )}
            </figure>
        </section>
    );
}
