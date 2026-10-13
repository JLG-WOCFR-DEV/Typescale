import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaceLoadError } from '../components/FaceLoadError';
import { loadCourseFont } from '../lib/course-fonts';
import { useProjectSetting } from '../lib/td-draft';
import type { FaceId } from '../data/library';
import './FileLab.css';

const REFERENCE = { wght: 400, opsz: 72, SOFT: 0, WONK: 1 };
const AXES = [
    { tag: 'wght', name: 'weight', min: 100, max: 900, step: 1 },
    { tag: 'opsz', name: 'opticalSize', min: 9, max: 144, step: 1 },
    { tag: 'SOFT', name: 'softness', min: 0, max: 100, step: 1 },
    { tag: 'WONK', name: 'wonk', min: 0, max: 1, step: 1 },
] as const;
const settings = (axes: typeof REFERENCE) =>
    AXES.map(axis => `"${axis.tag}" ${axes[axis.tag]}`).join(', ');

export function FileVariableComparison({ faceId, char }: { faceId: FaceId; char: string }) {
    const { t } = useTranslation('rooms');
    const [wght, setWeight] = useProjectSetting(faceId, 'file.wght', REFERENCE.wght);
    const [opsz, setOpticalSize] = useProjectSetting(faceId, 'file.opsz', REFERENCE.opsz);
    const [SOFT, setSoftness] = useProjectSetting(faceId, 'file.soft', REFERENCE.SOFT);
    const [WONK, setWonk] = useProjectSetting(faceId, 'file.wonk', REFERENCE.WONK);
    const axes = { wght, opsz, SOFT, WONK };
    const setters = { wght: setWeight, opsz: setOpticalSize, SOFT: setSoftness, WONK: setWonk };
    const [text, setText] = useProjectSetting(faceId, 'file.variableText', 'Agon');
    const [size, setSize] = useProjectSetting(faceId, 'file.variableSize', 48);
    const [fontState, setFontState] = useState<'loading' | 'ready' | 'error'>('loading');
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        let current = true;
        void loadCourseFont('fraunces-variable')
            .then(() => document.fonts.load('400 48px "Fraunces Variable"'))
            .then(loaded => {
                if (current) setFontState(loaded.length ? 'ready' : 'error');
            })
            .catch(() => {
                if (current) setFontState('error');
            });
        return () => {
            current = false;
        };
    }, [attempt]);

    const dirty = AXES.some(axis => axes[axis.tag] !== REFERENCE[axis.tag]);
    return (
        <div>
            <div className="file-lab-toolbar">
                <p className="text-ui-control">{t($ => $.file.variable.family)}</p>
                <button
                    type="button"
                    className="file-lab-button"
                    disabled={!dirty}
                    onClick={() => AXES.forEach(axis => setters[axis.tag](REFERENCE[axis.tag]))}
                >
                    {t($ => $.file.variable.reset)}
                </button>
            </div>
            <label className="file-variable-text mt-2 text-ui-meta text-(--color-ink-soft)">
                {t($ => $.file.variable.sample)}
                <input
                    value={text}
                    maxLength={80}
                    onChange={event => setText(event.target.value)}
                />
            </label>
            {fontState === 'error' ? (
                <FaceLoadError
                    className="my-6"
                    message={t($ => $.file.variable.fontError)}
                    onRetry={() => {
                        setFontState('loading');
                        setAttempt(value => value + 1);
                    }}
                />
            ) : fontState === 'loading' ? (
                <p role="status" className="py-8 text-ui-control">
                    {t($ => $.file.status.loading)}
                </p>
            ) : (
                <div className="file-variable-proof">
                    {[
                        { label: t($ => $.file.variable.fixed), value: REFERENCE },
                        { label: t($ => $.file.variable.live), value: axes },
                    ].map(proof => (
                        <figure key={proof.label}>
                            <figcaption className="text-ui-meta text-(--color-ink-soft)">
                                {proof.label}
                            </figcaption>
                            <p
                                className="file-variable-sample"
                                style={{
                                    fontSize: size,
                                    fontVariationSettings: settings(proof.value),
                                }}
                            >
                                {text || char}
                            </p>
                            <p className="text-ui-meta tabular text-(--color-ink-muted)">
                                wght {proof.value.wght} · opsz {proof.value.opsz}
                                <br />
                                SOFT {proof.value.SOFT} · WONK {proof.value.WONK}
                            </p>
                        </figure>
                    ))}
                </div>
            )}
            <fieldset disabled={fontState !== 'ready'} className="file-axis-controls">
                <legend className="sr-only">{t($ => $.file.variable.axes)}</legend>
                {AXES.map(axis => (
                    <label key={axis.tag} className="text-ui-meta">
                        <span className="flex flex-wrap justify-between gap-2">
                            <span>
                                {t($ => $.file.variable[axis.name])}{' '}
                                <span className="text-(--color-ink-muted)">{axis.tag}</span>
                            </span>
                            <span className="tabular">{axes[axis.tag]}</span>
                        </span>
                        <input
                            type="range"
                            aria-label={t($ => $.file.variable[axis.name])}
                            min={axis.min}
                            max={axis.max}
                            step={axis.step}
                            value={axes[axis.tag]}
                            onChange={event => setters[axis.tag](Number(event.target.value))}
                        />
                        <span className="flex justify-between text-(--color-ink-muted)">
                            <span>{axis.min}</span>
                            <span>{axis.max}</span>
                        </span>
                    </label>
                ))}
                <label className="col-span-full text-ui-meta">
                    <span className="flex justify-between gap-2">
                        <span>{t($ => $.file.variable.size)}</span>
                        <span className="tabular">{size} px</span>
                    </span>
                    <input
                        type="range"
                        min={24}
                        max={120}
                        step={1}
                        value={size}
                        aria-label={t($ => $.file.variable.size)}
                        onChange={event => setSize(Number(event.target.value))}
                    />
                </label>
            </fieldset>
            <p className="mt-4 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                {t($ => $.file.variable.comparison)}
            </p>
        </div>
    );
}
