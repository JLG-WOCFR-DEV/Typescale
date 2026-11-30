import { useState } from 'react';
import { RoomLink } from '../components/RoomLink';
import type { FaceId } from '../data/library';
import { downloadBlob } from '../lib/zip-store';
import './LessonPractice.css';

const OUTER = 'M15 54C15 26 29 12 50 12S86 28 86 54S72 95 50 95S15 82 15 54Z';
const INNER = 'M69 54C69 32 63 23 50 23S32 35 32 54S38 84 50 84S69 75 69 54Z';
const SHOULDER =
    'M22 47C29 20 41 12 56 12C77 12 84 27 84 48V94H67V48C67 29 63 23 53 23C41 23 32 36 29 52Z';
const STEM = 'M12 13H29V94H12Z';
const N =
    'M12 13H29V32C35 19 44 12 56 12C77 12 84 27 84 48V94H67V48C67 29 63 23 53 23C42 23 32 36 29 52V94H12Z';

export function FigmaConstruction({ en, faceId }: { en: boolean; faceId: FaceId }) {
    const [letter, setLetter] = useState<'o' | 'n'>('o');
    const [stage, setStage] = useState(0);
    const ring = letter === 'o';
    const paths = ring ? OUTER + INNER : N;
    const stages = en
        ? ['Shapes', 'Boolean operation', 'Export copy']
        : ['Formes', 'Opération booléenne', 'Copie pour l’export'];
    const notes = ring
        ? en
            ? [
                  'Place a smaller oval above a larger one. Use the same centre as a starting point and leave enough space for the counter.',
                  'Select the two ovals and choose Subtract selection. The upper oval cuts the counter. Try moving it inside the boolean group to adjust the stroke contrast.',
                  'Keep the editable group. Duplicate it and flatten the copy. Inspect the outer and inner contours in Outline view. The white counter must remain transparent over any background.',
              ]
            : [
                  'Superpose une petite ellipse à une grande. Pars d’un centre commun et garde assez d’espace pour la contreforme.',
                  'Sélectionne les deux ellipses et choisis Soustraire la sélection. L’ellipse du dessus évide le centre. Déplace-la dans le groupe booléen pour ajuster le contraste du trait.',
                  'Garde le groupe éditable. Duplique-le et aplatis la copie. Inspecte ses deux contours en vue Fil de fer. La contreforme laisse apparaître la couleur du fond.',
              ]
        : en
          ? [
                'Overlap the shoulder and the left stem. A little overlap at their joint keeps a gap from opening.',
                'Use Union selection. Follow the outside edge across the joint. A bump will survive the union: adjust the shoulder in the editable original.',
                'Duplicate and flatten for export. Convert any stroked lines to outlines first. Check for stray points and intersections. Variable masters need matching contours, starting points and point order.',
            ]
          : [
                'Superpose l’épaule et le fût gauche. Un léger recouvrement au raccord évite qu’un jour s’ouvre.',
                'Choisis Unir la sélection. Suis le bord extérieur au raccord. Si une bosse subsiste, ajuste l’épaule dans l’original éditable.',
                'Duplique et aplatis pour exporter. Convertis d’abord les traits éventuels en contours. Vérifie les points parasites et intersections. Pour une fonte variable, fais correspondre contours, points de départ et ordre des points entre masters.',
            ];
    const points = ring
        ? [
              [15, 54],
              [50, 12],
              [86, 54],
              [50, 95],
              [32, 54],
              [50, 23],
              [69, 54],
              [50, 84],
          ]
        : [
              [12, 13],
              [29, 13],
              [29, 32],
              [56, 12],
              [84, 48],
              [84, 94],
              [67, 94],
              [67, 48],
              [53, 23],
              [29, 52],
              [29, 94],
              [12, 94],
          ];
    function save() {
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 160"><path transform="translate(0 33)" d="${paths}"/></svg>`;
        downloadBlob(new Blob([svg], { type: 'image/svg+xml' }), `atelier-${letter}.svg`);
    }
    return (
        <section
            className="lesson-practice"
            aria-label={en ? 'Construct a glyph' : 'Construire un glyphe'}
        >
            <h2>{en ? 'From shapes to a glyph' : 'Des formes au glyphe'}</h2>
            <div className="lesson-controls">
                {(['o', 'n'] as const).map(l => (
                    <button
                        key={l}
                        type="button"
                        aria-pressed={l === letter}
                        onClick={() => {
                            setLetter(l);
                            setStage(0);
                        }}
                    >
                        {en ? 'Construct' : 'Construire'} {l}
                    </button>
                ))}
            </div>
            <div className="lesson-columns lesson-figure">
                <svg
                    role="img"
                    aria-label={`${letter} · ${stages[stage]}`}
                    viewBox="0 0 100 110"
                    className="mx-auto h-44 w-full"
                >
                    <path
                        d="M2 13H98M2 94H98"
                        stroke="currentColor"
                        opacity=".3"
                        strokeDasharray="2 2"
                    />
                    {stage === 0 ? (
                        <>
                            <path d={ring ? OUTER : STEM} fill="currentColor" opacity=".74" />
                            <path
                                d={ring ? INNER : SHOULDER}
                                fill="var(--color-proof-text)"
                                fillOpacity=".5"
                                stroke="var(--color-proof-text)"
                                strokeWidth="1"
                            />
                        </>
                    ) : (
                        <path d={paths} fill="currentColor" />
                    )}
                    {stage === 2 &&
                        points.map(([x, y]) => (
                            <rect
                                key={`${x},${y}`}
                                x={x - 1.6}
                                y={y - 1.6}
                                width="3.2"
                                height="3.2"
                                fill="var(--color-paper)"
                                stroke="var(--color-proof-text)"
                                strokeWidth=".7"
                            />
                        ))}
                </svg>
                <div>
                    <div className="lesson-controls">
                        {stages.map((label, i) => (
                            <button
                                key={label}
                                type="button"
                                aria-pressed={stage === i}
                                onClick={() => setStage(i)}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                    <p aria-live="polite">{notes[stage]}</p>
                    {stage === 2 && (
                        <>
                            <button type="button" onClick={save}>
                                {en ? 'Download' : 'Télécharger'} {letter}.svg
                            </button>
                            <p>
                                {en
                                    ? 'In the Font workshop, select the same letter and import the SVG. Zoom into the join or counter to check the result.'
                                    : 'Dans l’atelier Fonte, sélectionne la même lettre puis importe le SVG. Agrandis le raccord ou la contreforme pour contrôler le résultat.'}
                            </p>
                            <RoomLink room="fonte" faceId={faceId} />
                        </>
                    )}
                </div>
            </div>
            <a
                className="lesson-source"
                href="https://help.figma.com/hc/en-us/articles/360039957534-Boolean-operations"
                target="_blank"
                rel="noreferrer"
            >
                Figma · {en ? 'Boolean operations' : 'Opérations booléennes'}
            </a>
        </section>
    );
}
