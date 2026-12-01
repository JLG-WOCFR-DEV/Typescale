import { useId, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { accentRecipe } from '../lib/glyph-accents';
import type { GlyphOutline, OutlineMetrics } from '../lib/font-outline';
import {
    boldOffset,
    boldRecipesFor,
    buildGlyphPair,
    type BoldRecipe,
    type DeriveTransform,
    type GlyphPair,
    type GlyphStart,
} from '../lib/glyph-factory';
import { bboxOf, contourToSvg, sampleCommands } from '../lib/path-geom';
import type { TdGlyph } from '../lib/td-outline';
import type { MasterSet } from '../lib/variable-masters';

type StartKind = 'accent' | 'reference' | 'derive' | 'stem' | 'round';

const TRANSFORMS: DeriveTransform[] = ['none', 'mirror', 'flip', 'rotate'];

/** The last character typed: the field holds one glyph at a time. */
function lastCharacter(value: string): string {
    return Array.from(value.replace(/[^\S ]/g, '')).pop() ?? '';
}

/**
 * Creates a glyph in both masters at once. The caller decides which character
 * (or lets the reader type it); this panel offers where the outline comes from
 * and how the Bold is obtained, and shows both results before anything is saved.
 */
export function GlyphCreator({
    char,
    onChar,
    taken = [],
    metrics,
    stem,
    reference,
    faceName,
    sources,
    onCreate,
    onCancel,
}: {
    char: string;
    /** When given, the character is typed here instead of being chosen outside. */
    onChar?: (char: string) => void;
    /** Characters already drawn, which cannot be created a second time. */
    taken?: string[];
    metrics: OutlineMetrics;
    /** Regular stem width in font units. */
    stem: number;
    /** Outline of this character in the course typeface, when it has one. */
    reference: GlyphOutline | null;
    faceName: string;
    /** Glyphs already drawn, offered as sources to derive from. */
    sources: MasterSet;
    onCreate: (pair: GlyphPair) => void;
    onCancel?: () => void;
}) {
    const { t } = useTranslation('rooms');
    const titleId = useId();
    const charId = useId();
    const charNoteId = useId();
    const derivable = sources.regular.filter(
        glyph => glyph.char !== ' ' && glyph.char !== char && glyph.commands.length > 0
    );
    const accent = accentRecipe(char);
    const base = derivable.find(
        glyph =>
            glyph.char === accent?.base && glyph.commands.some(point => point.command === 'moveTo')
    );
    const traceable = !!reference && reference.commands.length > 0;
    const available: StartKind[] = [
        ...(base ? (['accent'] as const) : []),
        ...(traceable ? (['reference'] as const) : []),
        ...(derivable.length ? (['derive'] as const) : []),
        'stem',
        'round',
    ];
    const [wanted, setWanted] = useState<StartKind>();
    const kind = wanted && available.includes(wanted) ? wanted : available[0];
    const [fromChar, setFromChar] = useState<string | null>(null);
    const from = derivable.find(glyph => glyph.char === fromChar) ?? derivable[0] ?? null;
    const [transform, setTransform] = useState<DeriveTransform>('none');
    const [wantedRecipe, setWantedRecipe] = useState<BoldRecipe | null>(null);

    const start = ((): GlyphStart | null => {
        if (char === ' ' && reference) return { kind: 'reference', outline: reference };
        if (kind === 'accent' && accent && base) {
            return {
                kind,
                mark: accent.mark,
                regular: base,
                bold: sources.bold.find(glyph => glyph.char === base.char) ?? null,
            };
        }
        if (kind === 'reference') return reference ? { kind, outline: reference } : null;
        if (kind === 'derive') {
            if (!from) return null;
            return {
                kind,
                regular: from,
                bold: sources.bold.find(glyph => glyph.char === from.char) ?? null,
                transform,
            };
        }
        return kind === 'accent' ? null : { kind: 'shape', shape: kind };
    })();

    const recipes = start ? boldRecipesFor(start) : (['auto', 'copy'] satisfies BoldRecipe[]);
    const recipe = wantedRecipe && recipes.includes(wantedRecipe) ? wantedRecipe : recipes[0];
    const isSpace = char === ' ';
    const displayChar = isSpace ? t($ => $.glyphCreator.space) : char;
    const isTaken = !!char && taken.includes(char);
    const pair = start && char ? buildGlyphPair({ char, start, recipe, metrics, stem }) : null;
    const frame = pair ? thumbFrame(pair, metrics) : null;

    const startLabels: Record<StartKind, string> = {
        accent: t($ => $.glyphCreator.start.accent, { char: base?.char ?? '' }),
        reference: t($ => $.glyphCreator.start.reference, { face: faceName }),
        derive: t($ => $.glyphCreator.start.derive),
        stem: t($ => $.glyphCreator.start.stem),
        round: t($ => $.glyphCreator.start.round),
    };
    const startNotes: Record<StartKind, string> = {
        accent: t($ => $.glyphCreator.start.accentNote),
        reference: t($ => $.glyphCreator.start.referenceNote),
        derive: t($ => $.glyphCreator.start.deriveNote),
        stem: t($ => $.glyphCreator.start.stemNote),
        round: t($ => $.glyphCreator.start.roundNote),
    };
    const recipeLabels: Record<BoldRecipe, string> = {
        inherit: t($ => $.glyphCreator.bold.inherit, {
            char: (kind === 'accent' ? base : from)?.char ?? '',
        }),
        auto: t($ => $.glyphCreator.bold.auto),
        copy: t($ => $.glyphCreator.bold.copy),
    };
    const recipeNotes: Record<BoldRecipe, string> = {
        inherit: t($ => $.glyphCreator.bold.inheritNote, {
            char: (kind === 'accent' ? base : from)?.char ?? '',
        }),
        auto: t($ => $.glyphCreator.bold.autoNote, { units: boldOffset(stem) }),
        copy: t($ => $.glyphCreator.bold.copyNote),
    };

    return (
        <section aria-labelledby={titleId} className="studio-card space-y-4 p-4">
            <div>
                <h2 id={titleId} className="m-0 text-ui-section leading-tight tracking-[-0.02em]">
                    {char
                        ? t($ => $.glyphCreator.title, { char: displayChar })
                        : t($ => $.glyphCreator.titleEmpty)}
                </h2>
                <p className="m-0 mt-1.5 max-w-[62ch] text-ui-meta leading-relaxed text-(--color-ink-soft)">
                    {isSpace ? t($ => $.glyphCreator.spaceNote) : t($ => $.glyphCreator.intro)}
                </p>
            </div>

            {onChar && (
                <div>
                    <label
                        htmlFor={charId}
                        className="block text-[0.78rem] font-semibold tracking-[0.12em] text-(--color-ink-muted) uppercase"
                    >
                        {t($ => $.glyphCreator.char.label)}
                    </label>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                        <input
                            id={charId}
                            value={char}
                            onChange={event => onChar(lastCharacter(event.target.value))}
                            aria-describedby={charNoteId}
                            aria-invalid={isTaken || undefined}
                            autoComplete="off"
                            autoCapitalize="off"
                            spellCheck={false}
                            className="h-11 w-16 rounded-[var(--radius-sm)] border border-(--color-ink) bg-(--color-paper) text-center text-[1.4rem]"
                        />
                        <p
                            id={charNoteId}
                            role={isTaken ? 'alert' : undefined}
                            className={`m-0 text-ui-meta ${
                                isTaken ? 'text-(--color-proof-text)' : 'text-(--color-ink-soft)'
                            }`}
                        >
                            {isTaken
                                ? t($ => $.glyphCreator.char.taken, { char: displayChar })
                                : char
                                  ? ''
                                  : t($ => $.glyphCreator.char.empty)}
                        </p>
                    </div>
                </div>
            )}

            {!isSpace && (
                <Choice label={t($ => $.glyphCreator.start.label)} note={startNotes[kind]}>
                    {available.map(option => (
                        <Option
                            key={option}
                            pressed={kind === option}
                            onClick={() => setWanted(option)}
                        >
                            {startLabels[option]}
                        </Option>
                    ))}
                </Choice>
            )}

            {!isSpace && kind === 'derive' && from && (
                <div className="grid gap-4 sm:grid-cols-2">
                    <Choice label={t($ => $.glyphCreator.derive.from)}>
                        {derivable.map(glyph => (
                            <Option
                                key={glyph.char}
                                pressed={from.char === glyph.char}
                                onClick={() => setFromChar(glyph.char)}
                            >
                                {glyph.char}
                            </Option>
                        ))}
                    </Choice>
                    <Choice label={t($ => $.glyphCreator.derive.transform)}>
                        {TRANSFORMS.map(option => (
                            <Option
                                key={option}
                                pressed={transform === option}
                                onClick={() => setTransform(option)}
                            >
                                {t($ => $.glyphCreator.derive[option])}
                            </Option>
                        ))}
                    </Choice>
                </div>
            )}

            {!isSpace && (
                <Choice label={t($ => $.glyphCreator.bold.label)} note={recipeNotes[recipe]}>
                    {recipes.map(option => (
                        <Option
                            key={option}
                            pressed={recipe === option}
                            onClick={() => setWantedRecipe(option)}
                        >
                            {recipeLabels[option]}
                        </Option>
                    ))}
                </Choice>
            )}

            {pair && frame && (
                <div
                    role="group"
                    aria-label={t($ => $.glyphCreator.preview.label)}
                    className="grid grid-cols-2 gap-3"
                >
                    <MasterThumb
                        glyph={pair.regular}
                        master={t($ => $.glyphCreator.preview.regular)}
                        metrics={metrics}
                        frame={frame}
                    />
                    <MasterThumb
                        glyph={pair.bold}
                        master={t($ => $.glyphCreator.preview.bold)}
                        metrics={metrics}
                        frame={frame}
                    />
                </div>
            )}

            <div className="flex flex-wrap items-center gap-2">
                <button
                    type="button"
                    disabled={!pair || isTaken}
                    onClick={() => pair && onCreate(pair)}
                    className="studio-pill min-h-11 bg-(--color-ink) px-4 text-ui-control font-semibold text-(--color-paper) disabled:cursor-not-allowed disabled:opacity-40"
                >
                    {char
                        ? t($ => $.glyphCreator.create, { char: displayChar })
                        : t($ => $.glyphCreator.titleEmpty)}
                </button>
                {onCancel && (
                    <button
                        type="button"
                        onClick={onCancel}
                        className="studio-pill min-h-11 border border-(--color-rule) px-4 text-ui-control"
                    >
                        {t($ => $.glyphCreator.cancel)}
                    </button>
                )}
            </div>
        </section>
    );
}

/**
 * Shown when a glyph lives in one master only, or when its two drawings stopped
 * matching: one click rebuilds the missing side from the other.
 */
export function MasterRepair({
    char,
    state,
    target,
    onRebuild,
}: {
    char: string;
    state: 'missing' | 'incompatible';
    /** The master that will be (re)built. */
    target: 'regular' | 'bold';
    onRebuild: (recipe: 'auto' | 'copy') => void;
}) {
    const { t } = useTranslation('rooms');
    const names = {
        target: t($ => $.glyphCreator.masters[target]),
        source: t($ => $.glyphCreator.masters[target === 'bold' ? 'regular' : 'bold']),
    };
    return (
        <div className="rounded-[var(--radius-sm)] border border-(--color-proof) bg-(--color-surface) px-4 py-3">
            <p className="m-0 max-w-[62ch] text-ui-meta leading-relaxed text-(--color-proof-text)">
                {state === 'missing'
                    ? t($ => $.glyphCreator.repair.missing, { char, target: names.target })
                    : t($ => $.glyphCreator.repair.incompatible, { char })}
                {state === 'incompatible' && (
                    <> {t($ => $.glyphCreator.repair.replaces, { target: names.target })}</>
                )}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
                <button
                    type="button"
                    onClick={() => onRebuild('auto')}
                    className="studio-pill min-h-10 bg-(--color-ink) px-4 text-ui-caption font-semibold text-(--color-paper)"
                >
                    {t($ => $.glyphCreator.repair.auto, names)}
                </button>
                <button
                    type="button"
                    onClick={() => onRebuild('copy')}
                    className="studio-pill min-h-10 border border-(--color-rule) px-4 text-ui-caption font-semibold"
                >
                    {t($ => $.glyphCreator.repair.copy, names)}
                </button>
            </div>
        </div>
    );
}

/** Regular / Bold switch for the master being drawn. */
export function MasterSwitch({
    slot,
    onSlot,
}: {
    slot: 'regular' | 'bold';
    onSlot: (slot: 'regular' | 'bold') => void;
}) {
    const { t } = useTranslation('rooms');
    return (
        <Choice label={t($ => $.glyphCreator.masters.label)}>
            {(['regular', 'bold'] as const).map(option => (
                <Option key={option} pressed={slot === option} onClick={() => onSlot(option)}>
                    {t($ => $.glyphCreator.preview[option])}
                </Option>
            ))}
        </Choice>
    );
}

function Choice({ label, note, children }: { label: string; note?: string; children: ReactNode }) {
    return (
        <div>
            <div role="group" aria-label={label} className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-[0.78rem] font-semibold tracking-[0.12em] text-(--color-ink-muted) uppercase">
                    {label}
                </span>
                {children}
            </div>
            {note && (
                <p className="m-0 mt-1.5 max-w-[62ch] text-ui-meta leading-relaxed text-(--color-ink-soft)">
                    {note}
                </p>
            )}
        </div>
    );
}

function Option({
    pressed,
    onClick,
    children,
}: {
    pressed: boolean;
    onClick: () => void;
    children: ReactNode;
}) {
    return (
        <button
            type="button"
            aria-pressed={pressed}
            onClick={onClick}
            className={`studio-pill min-h-9 min-w-10 border px-3 text-ui-meta font-semibold ${
                pressed
                    ? 'border-(--color-ink) bg-(--color-ink) text-(--color-paper)'
                    : 'border-(--color-rule) bg-(--color-surface) text-(--color-ink-soft) hover:border-(--color-ink)'
            }`}
        >
            {children}
        </button>
    );
}

type Frame = { left: number; right: number; bottom: number; top: number };

/** One window for both thumbnails, so the Bold is seen at the scale of the Regular. */
function thumbFrame(pair: GlyphPair, metrics: OutlineMetrics): Frame {
    const points = [pair.regular, pair.bold].flatMap(glyph => sampleCommands(glyph.commands, 8));
    const box = points.length ? bboxOf(points) : null;
    const margin = metrics.unitsPerEm * 0.08;
    return {
        left: Math.min(0, box?.minX ?? 0) - margin,
        right: Math.max(pair.regular.advance, pair.bold.advance, box?.maxX ?? 0) + margin,
        bottom: Math.min(0, box?.minY ?? 0) - margin,
        top: Math.max(metrics.xHeight, box?.maxY ?? 0) + margin,
    };
}

function MasterThumb({
    glyph,
    master,
    metrics,
    frame,
}: {
    glyph: TdGlyph;
    master: string;
    metrics: OutlineMetrics;
    frame: Frame;
}) {
    const { t } = useTranslation('rooms');
    const stroke = (frame.right - frame.left) / 260;
    const points = glyph.commands.reduce((sum, cmd) => sum + cmd.args.length / 2, 0);
    const caption = t($ => $.glyphCreator.preview.thumb, {
        master,
        advance: Math.round(glyph.advance),
        points,
    });
    return (
        <figure className="m-0 min-w-0 rounded-[var(--radius-sm)] border border-(--color-rule) bg-(--color-surface)">
            <svg
                viewBox={`${frame.left} ${-frame.top} ${frame.right - frame.left} ${frame.top - frame.bottom}`}
                className="block h-36 w-full"
                role="img"
                aria-label={caption}
            >
                {[0, metrics.xHeight].map(y => (
                    <line
                        key={y}
                        x1={frame.left}
                        x2={frame.right}
                        y1={-y}
                        y2={-y}
                        stroke="var(--color-gloss)"
                        strokeWidth={stroke}
                        opacity={0.5}
                    />
                ))}
                {[0, glyph.advance].map((x, index) => (
                    <line
                        key={index}
                        x1={x}
                        x2={x}
                        y1={-frame.top}
                        y2={-frame.bottom}
                        stroke="var(--color-ink-muted)"
                        strokeWidth={stroke}
                        strokeDasharray={`${stroke * 4} ${stroke * 3}`}
                        opacity={0.6}
                    />
                ))}
                <g transform="scale(1,-1)">
                    <path d={contourToSvg(glyph.commands)} fill="var(--color-ink)" />
                </g>
            </svg>
            <figcaption className="tabular border-t border-(--color-rule) px-3 py-1.5 font-mono text-[0.78rem] text-(--color-ink-soft)">
                {caption}
            </figcaption>
        </figure>
    );
}
