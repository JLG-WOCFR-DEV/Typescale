import { useId, useState } from 'react';
import { FRAUNCES_VAR } from '../data/optique';
import '../fonts/faces/fraunces-variable.css';
import './LessonPractice.css';

export function OpticalPractice({ en }: { en: boolean }) {
    const [opsz, setOpsz] = useState(9);
    const [context, setContext] = useState<'compare' | 'caption' | 'title'>('compare');
    const [answer, setAnswer] = useState<'width' | 'weight' | null>(null);
    const control = useId();
    const size = context === 'caption' ? 12 : context === 'title' ? 56 : 40;
    const word = en ? 'Reading the light' : 'Lire la lumière';
    const sample = (value: number) => (
        <span
            style={{
                fontFamily: FRAUNCES_VAR,
                fontSize: size,
                fontWeight: 400,
                fontOpticalSizing: 'none',
                fontVariationSettings: `"opsz" ${value}, "wght" 400`,
            }}
        >
            {word}
        </span>
    );
    return (
        <section
            className="lesson-practice"
            aria-label={en ? 'Optical-size workshop' : 'Atelier du corps optique'}
        >
            <h2>{en ? 'One size on screen, two designs' : 'Une taille à l’écran, deux dessins'}</h2>
            <p>
                {en
                    ? 'A caption gives the eye very little space to recognise a letter. Fraunces gives its small-size design a larger x-height and more room between letters. Its optical-size axis lets you see that adjustment before you set the text at its intended size.'
                    : 'Dans une légende, l’œil dispose de très peu de place pour reconnaître une lettre. Pour les petits corps, Fraunces agrandit la hauteur d’x et espace davantage ses lettres. Son axe de corps optique permet d’observer cette adaptation puis de la juger à sa taille de lecture.'}
            </p>
            <div className="lesson-controls">
                {(['compare', 'caption', 'title'] as const).map((key, i) => (
                    <button
                        type="button"
                        key={key}
                        aria-pressed={context === key}
                        onClick={() => setContext(key)}
                    >
                        {
                            (en
                                ? ['Compare at 40 px', 'Caption · 12 px', 'Headline · 56 px']
                                : ['Comparer à 40 px', 'Légende · 12 px', 'Titre · 56 px']
                            )[i]
                        }
                    </button>
                ))}
            </div>
            <div className="lesson-figure">
                <figure>
                    <figcaption>
                        {en ? 'Fixed reference' : 'Référence fixe'} · opsz 9 · {size} px
                    </figcaption>
                    {sample(9)}
                </figure>
                <figure>
                    <figcaption>
                        {en ? 'Your setting' : 'Ton réglage'} · opsz {opsz} · {size} px
                    </figcaption>
                    {sample(opsz)}
                </figure>
            </div>
            <label htmlFor={control}>
                {en ? 'Optical size of the second line' : 'Corps optique de la seconde ligne'} ·{' '}
                {opsz}
            </label>
            <input
                className="block w-full max-w-sm"
                id={control}
                type="range"
                min="9"
                max="144"
                step="1"
                value={opsz}
                onChange={e => setOpsz(Number(e.target.value))}
            />
            <p>
                {en
                    ? 'Move the slider from 9 to 144. Both lines keep the same size and weight. Which change can you see?'
                    : 'Déplace le curseur de 9 à 144. Les deux lignes gardent le même corps affiché et la même graisse. Quel changement vois-tu ?'}
            </p>
            <div className="lesson-controls">
                <button
                    type="button"
                    aria-pressed={answer === 'width'}
                    onClick={() => setAnswer('width')}
                >
                    {en ? 'The letters draw closer' : 'Les lettres se resserrent'}
                </button>
                <button
                    type="button"
                    aria-pressed={answer === 'weight'}
                    onClick={() => setAnswer('weight')}
                >
                    {en ? 'The weight doubles' : 'La graisse double'}
                </button>
            </div>
            {answer && (
                <p className="lesson-feedback" aria-live="polite">
                    {answer === 'width'
                        ? en
                            ? 'Correct. Follow the end of each line.'
                            : 'Exact. Suis la fin des deux lignes.'
                        : en
                          ? 'The weight stays at 400. Watch the spaces on either side of the i.'
                          : 'La graisse reste à 400. Regarde les blancs de chaque côté du i.'}
                </p>
            )}
            <a
                className="lesson-source"
                href="https://github.com/undercasetype/Fraunces#opsz-optical-size-axis"
                target="_blank"
                rel="noreferrer"
            >
                Undercase Type · Fraunces
            </a>
        </section>
    );
}
