import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import type { Face } from '../data/library';
import { useProjectSetting } from '../lib/td-draft';
import './LessonPractice.css';

const PAIR_EXAMPLES = { AV: 'AVAL', To: 'Total' } as const;

export function KerningPractice({ face }: { face: Face }) {
    const { t } = useTranslation('rooms');
    const copy = t($ => $.drawingPractice.kerning, { returnObjects: true });
    const [storedPair, selectPair] = useProjectSetting(face.id, 'spacing.kerning.pair', 'AV');
    const pair = storedPair === 'To' ? 'To' : 'AV';
    const [storedAdjustment, setAdjustment] = useProjectSetting(
        face.id,
        `spacing.kerning.${pair}`,
        0
    );
    const adjustment = Math.max(-180, Math.min(120, Math.round(storedAdjustment)));
    const inputId = useId();
    const [first, ...rest] = PAIR_EXAMPLES[pair];

    function sample(offset: number, className: string) {
        return (
            <p
                className={className}
                style={{ fontFamily: face.cssFamily, fontKerning: 'none', whiteSpace: 'nowrap' }}
            >
                {first}
                <span style={{ marginInlineStart: `${offset / 1000}em` }}>{rest.join('')}</span>
            </p>
        );
    }

    return (
        <section className="lesson-practice">
            <h2>{copy.title}</h2>
            <p>{copy.intro}</p>
            <div className="lesson-controls">
                <label htmlFor={`${inputId}-pair`}>{copy.pair}</label>
                <select
                    id={`${inputId}-pair`}
                    value={pair}
                    onChange={event => selectPair(event.currentTarget.value)}
                >
                    {Object.keys(PAIR_EXAMPLES).map(option => (
                        <option key={option}>{option}</option>
                    ))}
                </select>
            </div>
            <div className="lesson-columns lesson-figure">
                <figure>
                    <figcaption>{copy.original}</figcaption>
                    {sample(0, 'lesson-example')}
                </figure>
                <figure>
                    <figcaption>{copy.adjusted}</figcaption>
                    {sample(adjustment, 'lesson-example')}
                    {sample(adjustment, 'text-ui-body')}
                </figure>
            </div>
            <label htmlFor={inputId}>{copy.adjust}</label>{' '}
            <span aria-hidden="true" className="tabular">
                {adjustment > 0 ? '+' : ''}
                {adjustment}
            </span>
            <input
                id={inputId}
                className="block min-h-11 w-full max-w-sm accent-(--color-proof-text)"
                type="range"
                min={-180}
                max={120}
                step={5}
                value={adjustment}
                onChange={event => setAdjustment(event.currentTarget.valueAsNumber)}
            />
            <button type="button" onClick={() => setAdjustment(0)}>
                {copy.reset}
            </button>
            <p>{copy.feedback}</p>
            <p>{copy.output}</p>
        </section>
    );
}
