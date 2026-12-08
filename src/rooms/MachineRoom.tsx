import { RoomReferences } from '../components/RoomLink';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FACES, type Face } from '../data/library';
import { referenceFace } from '../lib/reference-fonts';
import { MACHINE_SAMPLES } from '../data/machine';
import { SubstituteBanner } from '../components/SubstituteBanner';
import { useFaceOutline, type LoadedFace } from '../lib/font-outline';
import { useProjectSetting } from '../lib/td-draft';

const COURIER = FACES.find(f => f.id === 'courier')!;
const GARAMOND = FACES.find(f => f.id === 'garamond')!;
const MAX_CHARS = 16;
const MACHINE_SAMPLE_I18N_KEY = {
    mm: 'mm',
    im: 'im',
    av: 'av',
    ham: 'ham',
} as const;

type Cell = {
    id: string;
    char: string;
    advance: number;
    upm: number;
};

function cellsOf(face: LoadedFace, text: string): Cell[] {
    const upm = face.metrics.unitsPerEm;
    const seen = new Map<string, number>();
    return Array.from(text).map(char => {
        const occurrence = (seen.get(char) ?? 0) + 1;
        seen.set(char, occurrence);
        return {
            id: `${char}-${occurrence}`,
            char,
            advance: face.advance(char),
            upm,
        };
    });
}

function emSum(cells: Cell[]): number {
    return cells.reduce((s, c) => s + c.advance / c.upm, 0);
}

export function MachineRoom({ face }: { face: Face }) {
    const { t, i18n } = useTranslation(['course', 'rooms']);
    const [text, setText] = useProjectSetting(face.id, 'machine.text', MACHINE_SAMPLES[0].text);
    const [picked, setPicked] = useState<{ row: 'machine' | 'roman'; i: number } | null>(null);

    const proportional = face.fixedPitch ? referenceFace(GARAMOND) : face;
    const courier = referenceFace(COURIER);
    const machineOutline = useFaceOutline('courier');
    const romanOutline = useFaceOutline(proportional.id);

    const machineCells =
        machineOutline.status === 'ready' ? cellsOf(machineOutline.face, text) : null;
    const romanCells = romanOutline.status === 'ready' ? cellsOf(romanOutline.face, text) : null;

    const em = useMemo(() => {
        const n = Math.max(text.length, 8);
        return Math.min(52, Math.floor(560 / n));
    }, [text.length]);

    const mEm = machineCells ? emSum(machineCells) : 0;
    const rEm = romanCells ? emSum(romanCells) : 0;
    const ratio = mEm > 0 ? rEm / mEm : 0;
    const proportionalName = t($ => $.faces[proportional.id].name, {
        ns: 'course',
    });

    const selected = picked && (picked.row === 'machine' ? machineCells : romanCells)?.[picked.i];

    const pair = useMemo(() => {
        if (machineOutline.status !== 'ready' || romanOutline.status !== 'ready') {
            return null;
        }
        const m = machineOutline.face;
        const r = romanOutline.face;
        return {
            iM: m.advance('i') / m.metrics.unitsPerEm,
            mM: m.advance('m') / m.metrics.unitsPerEm,
            iR: r.advance('i') / r.metrics.unitsPerEm,
            mR: r.advance('m') / r.metrics.unitsPerEm,
        };
    }, [machineOutline, romanOutline]);

    return (
        <div>
            {face.substitute && <SubstituteBanner face={face} />}
            <div className="grid min-h-[calc(100vh-2.5rem)] grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)]">
                <section className="relative flex min-h-[70vh] flex-col bg-(--color-machine) text-(--color-machine-ink)">
                    <div className="flex items-baseline justify-between gap-4 px-8 pt-8">
                        <h1 className="max-w-[18ch] text-[clamp(1.75rem,3vw,2.35rem)] leading-[1.15] tracking-[-0.03em]">
                            {t($ => $.machine.title, { ns: 'rooms' })}
                        </h1>
                        <p className="machine-muted text-ui-caption tracking-[0.16em] uppercase">
                            {t($ => $.machine.roomLabel, { ns: 'rooms' })}
                        </p>
                    </div>

                    <div className="flex min-h-0 flex-1 flex-col justify-center gap-10 px-8 py-8">
                        <AdvanceLine
                            label={t($ => $.machine.labels.machine, { ns: 'rooms' })}
                            family={courier.cssFamily}
                            cells={machineCells}
                            em={em}
                            picked={picked?.row === 'machine' ? picked.i : null}
                            onPick={i => setPicked({ row: 'machine', i })}
                        />
                        <AdvanceLine
                            label={
                                face.fixedPitch
                                    ? t($ => $.machine.labels.romanGaramond, { ns: 'rooms' })
                                    : face.substitute
                                      ? `${proportionalName} · ${t(
                                            $ => $.machine.labels.substituteAbbr,
                                            { ns: 'rooms' }
                                        )}`
                                      : proportionalName
                            }
                            family={proportional.cssFamily}
                            cells={romanCells}
                            em={em}
                            picked={picked?.row === 'roman' ? picked.i : null}
                            onPick={i => setPicked({ row: 'roman', i })}
                        />
                    </div>

                    <div className="flex flex-wrap items-end justify-between gap-4 px-8 pb-8">
                        <div className="flex flex-wrap gap-1">
                            {MACHINE_SAMPLES.map(s => (
                                <button
                                    key={s.id}
                                    type="button"
                                    onClick={() => {
                                        setText(s.text);
                                        setPicked(null);
                                    }}
                                    className={`min-h-11 px-3 py-1.5 text-ui-control transition-colors ${
                                        text === s.text
                                            ? 'bg-(--color-machine-ink) text-(--color-machine)'
                                            : 'machine-muted hover:text-(--color-machine-ink)'
                                    }`}
                                >
                                    <span lang={s.id === 'ham' ? 'zxx' : undefined}>
                                        {t(
                                            $ =>
                                                $.machine.samples[
                                                    MACHINE_SAMPLE_I18N_KEY[
                                                        s.id as keyof typeof MACHINE_SAMPLE_I18N_KEY
                                                    ]
                                                ],
                                            { ns: 'rooms' }
                                        )}
                                    </span>
                                </button>
                            ))}
                        </div>
                        <label className="machine-muted flex min-w-[12rem] flex-1 flex-col gap-1 text-ui-caption tracking-[0.14em] uppercase">
                            {t($ => $.machine.labels.input, { ns: 'rooms' })}
                            <input
                                value={text}
                                maxLength={MAX_CHARS}
                                spellCheck={false}
                                onChange={e => {
                                    const next = e.target.value
                                        .replace(/[\n\t]/g, '')
                                        .slice(0, MAX_CHARS);
                                    setText(next);
                                    setPicked(null);
                                }}
                                className="min-h-11 border-0 border-b border-current bg-transparent py-1 text-ui-input tracking-normal outline-none md:text-ui-body"
                                style={{ fontFamily: courier.cssFamily }}
                            />
                        </label>
                    </div>
                </section>

                <aside className="flex flex-col border-t border-(--color-rule) lg:border-t-0 lg:border-l">
                    <div className="border-b border-(--color-rule) px-8 py-8">
                        <p className="text-ui-section leading-tight tracking-[-0.02em]">
                            {t($ => $.machine.labels.fixedPitch, { ns: 'rooms' })}
                            <span
                                lang={i18n.resolvedLanguage === 'en' ? 'fr' : 'en'}
                                className="ml-2 text-ui-control tracking-normal text-(--color-gloss)"
                            >
                                ({t($ => $.machine.labels.gloss, { ns: 'rooms' })})
                            </span>
                        </p>
                        <p className="mt-4 text-ui-body leading-relaxed text-(--color-ink-soft)">
                            {t($ => $.machine.copy.body, { ns: 'rooms' })}
                        </p>
                        <p className="mt-4 text-ui-control leading-relaxed text-(--color-ink-soft)">
                            {t($ => $.machine.copy.selectric, { ns: 'rooms' })}
                        </p>
                        <p className="mt-4 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                            {t($ => $.machine.copy.honesty, { ns: 'rooms' })}
                        </p>
                    </div>

                    <div className="flex flex-1 flex-col justify-between px-8 py-8">
                        <div>
                            {pair && (
                                <p className="text-ui-body leading-relaxed text-(--color-ink-soft)">
                                    {t($ => $.machine.metrics.pair, {
                                        ns: 'rooms',
                                        iM: pair.iM.toFixed(3),
                                        mM: pair.mM.toFixed(3),
                                        faceName: proportionalName,
                                        substitute: proportional.substitute
                                            ? t($ => $.classification.substitute, { ns: 'rooms' })
                                            : '',
                                        iR: pair.iR.toFixed(3),
                                        mR: pair.mR.toFixed(3),
                                    })}
                                </p>
                            )}
                            {mEm > 0 && rEm > 0 && (
                                <p className="mt-4 text-ui-body leading-relaxed text-(--color-ink-soft)">
                                    {t($ => $.machine.metrics.ratio, {
                                        ns: 'rooms',
                                        text,
                                        ratio: ratio.toFixed(2),
                                    })}
                                </p>
                            )}
                            {selected && (
                                <p className="mt-4 text-ui-control text-(--color-ink)">
                                    <span className="tabular">
                                        {selected.char === ' '
                                            ? t($ => $.machine.labels.space, { ns: 'rooms' })
                                            : selected.char}
                                    </span>
                                    {' · '}
                                    <span className="tabular">{selected.advance}</span>
                                    {' / '}
                                    <span className="tabular">{selected.upm}</span>{' '}
                                    {t($ => $.machine.labels.units, { ns: 'rooms' })}
                                </p>
                            )}
                        </div>
                        <p className="mt-8 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                            <RoomReferences faceId={face.id}>
                                {t($ => $.machine.copy.next, { ns: 'rooms' })}
                            </RoomReferences>
                        </p>
                    </div>
                </aside>
            </div>
        </div>
    );
}

function AdvanceLine({
    label,
    family,
    cells,
    em,
    picked,
    onPick,
}: {
    label: string;
    family: string;
    cells: Cell[] | null;
    em: number;
    picked: number | null;
    onPick: (i: number) => void;
}) {
    const { t } = useTranslation('rooms');
    return (
        <div className="min-w-0" role="group" aria-label={label}>
            <p className="machine-muted mb-3 text-ui-caption tracking-[0.16em] uppercase">
                {label}
            </p>
            {!cells ? (
                <p className="machine-muted text-ui-control">{t($ => $.machine.status.loading)}</p>
            ) : (
                <div className="flex overflow-x-auto">
                    {cells.map((c, i) => {
                        const w = (c.advance / c.upm) * em;
                        const on = picked === i;
                        return (
                            <button
                                key={c.id}
                                type="button"
                                onClick={() => onPick(i)}
                                aria-pressed={on}
                                aria-label={t($ => $.machine.status.advance, {
                                    character:
                                        c.char === ' ' ? t($ => $.machine.labels.space) : c.char,
                                    advance: c.advance,
                                })}
                                className={`relative shrink-0 text-left leading-none ${
                                    picked !== null && !on ? 'machine-muted' : ''
                                }`}
                                style={{
                                    width: Math.max(w, 2),
                                    height: em * 1.45,
                                    fontFamily: family,
                                    fontSize: em,
                                    boxShadow: on
                                        ? 'inset 0 0 0 1px var(--color-machine-ink)'
                                        : 'inset 0 0 0 1px color-mix(in srgb, var(--color-machine-ink) 74%, var(--color-machine))',
                                    background: on
                                        ? 'color-mix(in srgb, var(--color-machine-ink) 12%, transparent)'
                                        : undefined,
                                }}
                            >
                                <span
                                    className="absolute inset-x-0 bottom-[0.18em] flex justify-center"
                                    aria-hidden
                                >
                                    {c.char === ' ' ? '' : c.char}
                                </span>
                            </button>
                        );
                    })}
                </div>
            )}
            {cells && (
                <label className="machine-muted mt-4 flex flex-col gap-1 text-ui-caption">
                    {t($ => $.machine.labels.inspectCharacter)} · {label}
                    <select
                        value={picked === null ? '' : (cells[picked]?.id ?? '')}
                        onChange={event => {
                            const index = cells.findIndex(cell => cell.id === event.target.value);
                            if (index !== -1) onPick(index);
                        }}
                        className="min-h-11 min-w-0 max-w-full border border-current bg-(--color-machine) px-2 text-ui-input text-(--color-machine-ink)"
                    >
                        <option value="" disabled>
                            {t($ => $.machine.labels.chooseCharacter)}
                        </option>
                        {cells.map((cell, index) => (
                            <option key={cell.id} value={cell.id}>
                                {index + 1} ·{' '}
                                {cell.char === ' ' ? t($ => $.machine.labels.space) : cell.char} ·{' '}
                                {cell.advance}
                            </option>
                        ))}
                    </select>
                </label>
            )}
        </div>
    );
}
