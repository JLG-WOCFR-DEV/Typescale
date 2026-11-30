import { useId, useState } from 'react';
import { RoomLink } from '../components/RoomLink';
import type { FaceId } from '../data/library';
import type { EpreuveLayerId } from '../data/epreuve';
import './LessonPractice.css';

export function ProofPractice({
    en,
    faceId,
    coverage,
    onInspect,
}: {
    en: boolean;
    faceId: FaceId;
    coverage: ReadonlySet<string> | null;
    onInspect: (layer: EpreuveLayerId) => void;
}) {
    const [step, setStep] = useState(0);
    const [fixed, setFixed] = useState(false);
    const title = useId();
    const steps = en
        ? ['Read the page', 'Diagnose a gap', 'Check the correction']
        : ['Lire la page', 'Diagnostiquer un manque', 'Vérifier la correction'];
    return (
        <section className="lesson-practice" aria-labelledby={title}>
            <h2 id={title}>{en ? 'How to read a proof' : 'Comment lire une épreuve'}</h2>
            <p>
                {en
                    ? 'A proof is a test page set in a particular font. Read it at its intended size first. Then inspect a doubtful letter, decide what needs changing and set the same page again.'
                    : 'Une épreuve est une page d’essai composée avec une fonte précise. Lis-la d’abord à sa taille d’usage. Isole ensuite une lettre douteuse, décide quoi corriger et recompose la même page.'}
            </p>
            <div className="lesson-controls">
                {steps.map((name, i) => (
                    <button
                        key={name}
                        type="button"
                        aria-pressed={step === i}
                        onClick={() => {
                            setStep(i);
                            onInspect(i === 0 ? 'page' : i === 1 ? 'manques' : 'convention');
                        }}
                    >
                        {name}
                    </button>
                ))}
            </div>
            {step === 0 && (
                <p>
                    {en
                        ? 'Use Course for a reference, Draft for your own glyphs, or File for an exported font. Read the headline and paragraph. Do one letter or one gap draw your attention away from the words?'
                        : 'Prends Cours comme référence, Brouillon pour tes propres glyphes ou Fichier pour une fonte exportée. Lis le titre puis le paragraphe. Une lettre ou un blanc attire-t-il ton regard au détriment des mots ?'}
                </p>
            )}
            {step === 1 && (
                <>
                    <p>
                        {en
                            ? 'A fallback font may silently supply a missing letter. The Missing view reads the character repertoire. Here is the result for É in your current source.'
                            : 'Une police de repli peut dessiner discrètement une lettre absente. La vue Manques vérifie le répertoire de la source. Voici le résultat pour É dans ta source actuelle.'}
                    </p>
                    <p className="lesson-feedback" aria-live="polite">
                        {coverage
                            ? coverage.has('É')
                                ? en
                                    ? 'É is present in this source.'
                                    : 'É est présent dans cette source.'
                                : en
                                  ? 'É is missing from this source.'
                                  : 'É manque dans cette source.'
                            : en
                              ? 'Reading the font…'
                              : 'Lecture de la fonte…'}
                    </p>
                    <RoomLink room="fonte" faceId={faceId}>
                        {en ? 'Work on the glyph' : 'Travailler le glyphe'}
                    </RoomLink>
                </>
            )}
            {step === 2 && (
                <>
                    <p>
                        {en
                            ? 'Practise on this mock proof. The empty square stands for a missing É. Compare the word before and after adding the glyph. In your own project, update the draft or import the corrected font and check the same word again.'
                            : 'Exerce-toi sur cette épreuve témoin. Le carré signale un É manquant. Compare le mot avant et après l’ajout du glyphe. Dans ton projet, modifie le brouillon ou importe la fonte corrigée, puis relis le même mot.'}
                    </p>
                    <p className="lesson-example" lang="fr">
                        {fixed ? 'Édition' : '□dition'}
                    </p>
                    <button type="button" aria-pressed={fixed} onClick={() => setFixed(!fixed)}>
                        {en ? 'Compare the correction' : 'Comparer la correction'}
                    </button>
                    {fixed && (
                        <p className="lesson-feedback">
                            {en
                                ? 'The accented capital is restored. Check both its accent clearance and the gap before d.'
                                : 'La capitale accentuée est rétablie. Vérifie la place de l’accent et le blanc avant le d.'}
                        </p>
                    )}
                </>
            )}
        </section>
    );
}
