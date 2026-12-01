import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { Face, FaceId, VoxClass } from '../data/library';
import { FACES, VOX_I18N_KEY } from '../data/library';
import { DRILL, VOX_ENTRIES, faceFor, type DrillItem } from '../data/vox';
import { SubstituteBanner } from '../components/SubstituteBanner';
import { TypeFamiliesGuide } from '../components/TypeFamiliesGuide';
import { useProjectSetting } from '../lib/td-draft';

const DRILL_I18N_KEY = {
    'garalde-a': 'garaldeA',
    'didone-o': 'didoneO',
    'geo-o': 'geoO',
    'grot-g': 'grotG',
    'neo-r': 'neoR',
    'mono-m': 'monoM',
} as const;

export function ClassificationRoom({
    face,
    onFace,
}: {
    face: Face;
    onFace?: (id: FaceId) => void;
}) {
    const { t, i18n } = useTranslation(['course', 'rooms']);
    const isEn = i18n.resolvedLanguage?.startsWith('en');
    const [savedClass, setKlass] = useProjectSetting<VoxClass | 'mono'>(
        face.id,
        'classification.class',
        face.vox
    );
    const klass = savedClass === 'mono' ? 'mecane' : savedClass;
    const [drillOn, setDrillOn] = useProjectSetting(face.id, 'classification.drill', false);
    const [q, setQ] = useProjectSetting(face.id, 'classification.quiz2.question', 0);
    const [pickedId, setPickedId] = useProjectSetting(face.id, 'classification.quiz2.picked', '');
    const [score, setScore] = useProjectSetting(face.id, 'classification.quiz2.score', 0);
    const [done, setDone] = useProjectSetting(face.id, 'classification.quiz2.done', false);
    const picked = pickedId ? (pickedId as VoxClass) : null;

    function setPicked(value: VoxClass | null) {
        setPickedId(value ?? '');
    }

    const entry = VOX_ENTRIES.find(e => e.id === klass)!;
    const entryCopy = t($ => $.classification.entries[VOX_I18N_KEY[klass]], {
        ns: 'rooms',
        returnObjects: true,
    });
    const example = entry.exampleId ? faceFor(entry.exampleId) : undefined;
    const item = DRILL[q];

    const belongs = face.vox === klass;

    const courseHits = useMemo(() => FACES.filter(f => f.vox === klass), [klass]);
    const faceName = t($ => $.faces[face.id].name, { ns: 'course' });
    const className = t($ => $.vox[VOX_I18N_KEY[face.vox]], { ns: 'course' });
    const openClassName = t($ => $.vox[VOX_I18N_KEY[klass]], { ns: 'course' });

    function choose(v: VoxClass) {
        if (picked) return;
        setPicked(v);
        if (v === item.answer) setScore(s => s + 1);
    }

    function next() {
        if (q + 1 >= DRILL.length) {
            setDone(true);
            return;
        }
        setQ(n => n + 1);
        setPicked(null);
    }

    function resetDrill() {
        setQ(0);
        setPicked(null);
        setScore(0);
        setDone(false);
    }

    return (
        <div>
            {!drillOn && <SubstituteBanner face={face} />}
            {drillOn ? (
                <DrillView
                    item={item}
                    q={q}
                    picked={picked}
                    score={score}
                    done={done}
                    onChoose={choose}
                    onNext={next}
                    onReset={resetDrill}
                    onClose={() => {
                        resetDrill();
                        setDrillOn(false);
                    }}
                />
            ) : (
                <>
                    <TypeFamiliesGuide onFace={onFace} />
                    <div className="grid min-h-[calc(100vh-2.5rem)] grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(18rem,0.85fr)]">
                        <section className="flex min-h-[70vh] flex-col">
                            <header className="flex flex-col items-start justify-between gap-4 px-8 pt-8 sm:flex-row sm:items-baseline">
                                <h1 className="text-[clamp(1.75rem,3vw,2.35rem)] tracking-[-0.03em]">
                                    {t($ => $.classification.title, { ns: 'rooms' })}
                                </h1>
                                <p className="min-w-0 text-ui-caption tracking-[0.16em] text-(--color-ink-soft) uppercase [overflow-wrap:anywhere]">
                                    {t($ => $.classification.roomLabel, { ns: 'rooms' })}
                                </p>
                            </header>

                            <div className="flex min-h-0 flex-1 flex-col justify-between px-8 py-6">
                                <p
                                    className="leading-[0.8] tracking-[-0.04em]"
                                    style={{
                                        fontFamily: face.cssFamily,
                                        fontSize: 'clamp(6.5rem, 20vw, 14rem)',
                                    }}
                                >
                                    a
                                </p>
                                <div className="max-w-[38rem] pb-4">
                                    <p className="text-ui-lead leading-snug">
                                        {t($ => $.classification.currentClass, {
                                            ns: 'rooms',
                                            faceName,
                                            className,
                                        })}
                                        {belongs
                                            ? t($ => $.classification.belongs, { ns: 'rooms' })
                                            : t($ => $.classification.different, {
                                                  ns: 'rooms',
                                                  className: openClassName,
                                              })}
                                    </p>
                                    <p className="mt-3 text-ui-control leading-relaxed text-(--color-ink-soft)">
                                        {t($ => $.classification.methodology, { ns: 'rooms' })}
                                    </p>
                                </div>
                            </div>
                        </section>

                        <aside className="flex min-w-0 flex-col border-t border-(--color-rule) [container-type:inline-size] lg:border-t-0 lg:border-l">
                            <div className="border-b border-(--color-rule) px-8 py-8">
                                <p className="text-ui-section leading-tight tracking-[-0.02em]">
                                    {openClassName}
                                    <span className="ml-2 text-ui-control tracking-normal text-(--color-ink-soft)">
                                        {entryCopy.period}
                                    </span>
                                </p>
                                <p className="mt-3 text-ui-control text-(--color-ink)">
                                    {entryCopy.cue}
                                </p>
                                <p className="mt-3 text-ui-control leading-relaxed text-(--color-ink-soft)">
                                    {entryCopy.definition}
                                </p>
                                {example ? (
                                    <p
                                        lang={isEn ? 'en' : 'fr'}
                                        className="mt-6 text-[clamp(1.35rem,6.5cqi,2.1rem)] leading-snug break-words"
                                        style={{ fontFamily: example.cssFamily }}
                                    >
                                        {isEn
                                            ? 'The quick brown fox jumps over the lazy dog.'
                                            : 'Portez ce vieux whisky au juge blond qui fume.'}
                                    </p>
                                ) : (
                                    <p className="mt-4 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                                        {entryCopy.missing}
                                    </p>
                                )}
                                {courseHits.length > 0 && (
                                    <p className="mt-3 text-ui-meta text-(--color-ink-soft)">
                                        {t($ => $.classification.courseHits, {
                                            ns: 'rooms',
                                            faces: courseHits
                                                .map(courseFace =>
                                                    t($ => $.faces[courseFace.id].name, {
                                                        ns: 'course',
                                                    })
                                                )
                                                .join(' · '),
                                            substitute: example?.substitute
                                                ? t($ => $.classification.substitute, {
                                                      ns: 'rooms',
                                                  })
                                                : '',
                                        })}
                                    </p>
                                )}
                            </div>
                            <nav className="flex-1 overflow-y-auto py-2">
                                {VOX_ENTRIES.map(e => {
                                    const on = e.id === klass;
                                    return (
                                        <button
                                            key={e.id}
                                            type="button"
                                            onClick={() => setKlass(e.id)}
                                            className={`flex min-h-11 w-full items-baseline justify-between gap-3 px-8 py-1.5 text-left transition-colors ${
                                                on
                                                    ? 'bg-(--color-ink) text-(--color-paper)'
                                                    : 'text-(--color-ink-soft) hover:text-(--color-ink)'
                                            }`}
                                        >
                                            <span className="text-ui-control">
                                                {t($ => $.vox[VOX_I18N_KEY[e.id]], {
                                                    ns: 'course',
                                                })}
                                            </span>
                                            <span
                                                className={`text-ui-caption ${
                                                    on
                                                        ? 'text-(--color-paper-soft)'
                                                        : 'text-(--color-ink-muted)'
                                                }`}
                                            >
                                                {e.exampleId
                                                    ? t($ => $.classification.exampleAbbr, {
                                                          ns: 'rooms',
                                                      })
                                                    : '—'}
                                            </span>
                                        </button>
                                    );
                                })}
                            </nav>
                            <div className="border-t border-(--color-rule) px-8 py-4">
                                <button
                                    type="button"
                                    onClick={() => {
                                        resetDrill();
                                        setDrillOn(true);
                                    }}
                                    className="min-h-11 text-ui-control underline decoration-(--color-rule) underline-offset-4 hover:decoration-(--color-ink)"
                                >
                                    {t($ => $.classification.exercise, {
                                        ns: 'rooms',
                                        count: DRILL.length,
                                    })}
                                </button>
                            </div>
                        </aside>
                    </div>
                </>
            )}
        </div>
    );
}

function DrillView({
    item,
    q,
    picked,
    score,
    done,
    onChoose,
    onNext,
    onReset,
    onClose,
}: {
    item: DrillItem;
    q: number;
    picked: VoxClass | null;
    score: number;
    done: boolean;
    onChoose: (v: VoxClass) => void;
    onNext: () => void;
    onReset: () => void;
    onClose: () => void;
}) {
    const { t } = useTranslation(['course', 'rooms']);
    const f = faceFor(item.faceId)!;
    const ok = picked === item.answer;
    const trapKey = DRILL_I18N_KEY[item.id as keyof typeof DRILL_I18N_KEY];
    const trap = t($ => $.classification.drill.traps[trapKey], { ns: 'rooms' });
    const faceName = t($ => $.faces[f.id].name, { ns: 'course' });

    if (done) {
        return (
            <section className="flex min-h-[calc(100vh-2.5rem)] flex-col justify-between px-8 py-10">
                <div>
                    <h1 className="text-[clamp(2rem,5vw,3.5rem)] tracking-[-0.03em]">
                        {score} / {DRILL.length}
                    </h1>
                    <p className="mt-4 max-w-md text-ui-body leading-relaxed text-(--color-ink-soft)">
                        {t($ => $.classification.drill.completion, { ns: 'rooms' })}
                    </p>
                </div>
                <div className="flex gap-6">
                    <button
                        type="button"
                        onClick={onReset}
                        className="min-h-11 text-ui-control underline underline-offset-4"
                    >
                        {t($ => $.classification.drill.restart, { ns: 'rooms' })}
                    </button>
                    <button
                        type="button"
                        onClick={onClose}
                        className="min-h-11 text-ui-control text-(--color-ink-soft) underline underline-offset-4"
                    >
                        {t($ => $.classification.drill.back, { ns: 'rooms' })}
                    </button>
                </div>
            </section>
        );
    }

    return (
        <section className="grid min-h-[calc(100vh-2.5rem)] grid-cols-1 lg:grid-cols-[minmax(0,1.1fr)_minmax(18rem,0.9fr)]">
            <div className="flex flex-col px-8 py-8">
                <p className="text-ui-caption tracking-[0.16em] text-(--color-ink-soft) uppercase">
                    {q + 1} / {DRILL.length}
                </p>
                <p
                    className="mt-6 leading-[0.8]"
                    style={{
                        fontFamily: f.cssFamily,
                        fontSize: 'clamp(7rem, 22vw, 15rem)',
                    }}
                >
                    {item.char}
                </p>
                {f.substitute && (
                    <p className="mt-4 max-w-sm text-ui-meta text-(--color-proof-text)">
                        {t($ => $.classification.drill.substitute, {
                            ns: 'rooms',
                            cssFamily: f.cssFamily.split(',')[0].replace(/"/g, ''),
                            faceName,
                        })}
                    </p>
                )}
            </div>
            <div className="flex flex-col justify-between border-t border-(--color-rule) px-8 py-8 lg:border-t-0 lg:border-l">
                <div>
                    <p className="text-ui-body leading-relaxed">
                        {t($ => $.classification.drill.question, { ns: 'rooms' })}
                    </p>
                    <ul className="mt-6 space-y-1">
                        {item.choices.map(c => {
                            const shown = picked !== null;
                            const right = c === item.answer;
                            const mine = c === picked;
                            return (
                                <li key={c}>
                                    <button
                                        type="button"
                                        onClick={() => onChoose(c)}
                                        disabled={shown}
                                        className={`min-h-11 w-full px-3 py-2.5 text-left text-ui-body transition-colors ${
                                            shown && right
                                                ? 'bg-(--color-ink) text-(--color-paper)'
                                                : shown && mine
                                                  ? 'text-(--color-proof-text)'
                                                  : 'hover:bg-(--color-paper-2)'
                                        }`}
                                    >
                                        {t($ => $.vox[VOX_I18N_KEY[c]], { ns: 'course' })}
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                    {picked && (
                        <p className="mt-4 text-ui-control text-(--color-ink-soft)">
                            {ok
                                ? t($ => $.classification.drill.correct, { ns: 'rooms' })
                                : t($ => $.classification.drill.incorrect, {
                                      ns: 'rooms',
                                      className: t($ => $.vox[VOX_I18N_KEY[item.answer]], {
                                          ns: 'course',
                                      }),
                                  })}{' '}
                            {trap}
                        </p>
                    )}
                </div>
                <div className="mt-8 flex items-center justify-between">
                    <button
                        type="button"
                        onClick={onClose}
                        className="min-h-11 text-ui-meta text-(--color-ink-soft) underline underline-offset-4"
                    >
                        {t($ => $.classification.drill.abandon, { ns: 'rooms' })}
                    </button>
                    {picked && (
                        <button
                            type="button"
                            onClick={onNext}
                            className="min-h-11 text-ui-control underline underline-offset-4"
                        >
                            {q + 1 >= DRILL.length
                                ? t($ => $.classification.drill.showScore, { ns: 'rooms' })
                                : t($ => $.classification.drill.nextLetter, { ns: 'rooms' })}
                        </button>
                    )}
                </div>
            </div>
        </section>
    );
}
