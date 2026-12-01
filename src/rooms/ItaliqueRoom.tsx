import { placeHash } from '../data/place';
import { RoomReferences } from '../components/RoomLink';
import { useTranslation } from 'react-i18next';
import type { Face } from '../data/library';
import { ITALIQUE_LAYERS, SLANT_TAN, italiqueFor, type ItaliqueLayerId } from '../data/italique';
import { italicFileId } from '../data/font-files';
import { referenceBuffer } from '../lib/reference-fonts';
import { FaceLoadError } from '../components/FaceLoadError';
import { TdWord } from '../components/TdOrdreBlock';
import { GlyphStage, MetricLines } from '../components/GlyphStage';
import { RoomAside, RoomFrame, RoomHeader, RoomStage } from '../components/RoomFrame';
import { SelectionGroup } from '../components/SelectionGroup';
import { useFaceOutline, type GlyphOutline, type OutlineMetrics } from '../lib/font-outline';
import { useProjectSetting } from '../lib/td-draft';

export function ItaliqueRoom({ face }: { face: Face }) {
    const { t, i18n } = useTranslation(['rooms', 'course']);
    const entry = italiqueFor(face);
    const entryCopy = t($ => $.italic.entries[face.id], { returnObjects: true });
    const [layer, setLayer] = useProjectSetting<ItaliqueLayerId>(face.id, 'italic.layer', 'paire');
    const [char, setChar] = useProjectSetting(face.id, 'italic.char', entry.start[0].char);
    const localItalic = Boolean(referenceBuffer(`${face.id}-italic`));
    const italicId = localItalic ? `${face.id}-italic` : italicFileId(face.id);
    const meta = ITALIQUE_LAYERS.find(l => l.id === layer)!;
    const metaCopy = t($ => $.italic.layers[meta.id], { returnObjects: true });
    const glossLang = i18n.resolvedLanguage === 'en' ? 'fr' : 'en';

    const roman = useFaceOutline(face.id);
    const italic = useFaceOutline(italicId ?? face.id);
    const readyR = roman.status === 'ready' ? roman.face : null;
    const readyI = italicId && italic.status === 'ready' ? italic.face : null;
    const gR = readyR?.glyph(char) ?? null;
    const gI = readyI?.glyph(char) ?? null;
    const metrics = readyR?.metrics ?? null;
    const kindLabel =
        entry.kind === 'italic'
            ? t($ => $.italic.kinds.italic)
            : entry.kind === 'chancery'
              ? t($ => $.italic.kinds.chancery)
              : entry.kind === 'oblique'
                ? t($ => $.italic.kinds.oblique)
                : t($ => $.italic.kinds.none);

    return (
        <RoomFrame face={face}>
            <RoomStage>
                <RoomHeader title={t($ => $.italic.title)} label={t($ => $.italic.roomLabel)} />

                <div className="flex flex-wrap items-end justify-between gap-4 px-8 pt-6">
                    <SelectionGroup
                        label={t($ => $.italic.selectionGroups.glyphs)}
                        selectedId={char}
                        onSelect={setChar}
                        options={entry.start.map((sample, index) => ({
                            id: sample.char,
                            accessibleLabel: t($ => $.italic.glyphLabel, {
                                glyph: sample.char,
                                step: index + 1,
                            }),
                            label: (
                                <>
                                    <span
                                        className="mr-0.5 align-top text-ui-micro text-(--color-proof-text)"
                                        style={{
                                            fontFamily: 'IBM Plex Sans, sans-serif',
                                            fontStyle: 'normal',
                                        }}
                                    >
                                        {index + 1}
                                    </span>
                                    {sample.char}
                                </>
                            ),
                        }))}
                        className="flex flex-wrap gap-0.5"
                        buttonClassName="min-h-11 min-w-11 px-2 text-ui-glyph-lg leading-none"
                        buttonStyle={(_, selected) => ({
                            fontFamily: face.cssFamily,
                            fontStyle: italicId ? 'italic' : 'normal',
                            color: selected ? 'var(--color-ink)' : 'var(--color-ink-soft)',
                            boxShadow: selected ? 'inset 0 -2px 0 var(--color-ink)' : undefined,
                        })}
                    />
                    <p className="text-ui-control text-(--color-ink-soft)">
                        {localItalic ? t($ => $.italic.details.localStyle) : kindLabel}
                    </p>
                </div>

                <div className="flex min-h-0 flex-1 flex-col justify-center px-6 py-4">
                    {roman.status === 'error' && (
                        <FaceLoadError
                            className="px-2"
                            message={t($ => $.italic.status.fileError)}
                            onRetry={roman.retry}
                        />
                    )}
                    {gR && metrics ? (
                        <div>
                            {layer === 'penche' ? (
                                <SlantStage roman={gR} italic={gI} metrics={metrics} />
                            ) : (
                                <PairStage
                                    roman={gR}
                                    italic={gI}
                                    metrics={metrics}
                                    ghost={layer === 'paire'}
                                />
                            )}
                            <TdWord
                                word={entry.word}
                                cssFamily={face.cssFamily}
                                note={entryCopy.wordNote}
                                italic={!!italicId}
                            />
                        </div>
                    ) : roman.status === 'loading' ? (
                        <p className="px-2 text-ui-control text-(--color-ink-soft)">
                            {t($ => $.italic.status.loading)}
                        </p>
                    ) : (
                        <p className="px-2 text-ui-control text-(--color-ink-soft)">
                            {t($ => $.italic.status.noGlyph, { char })}
                        </p>
                    )}
                </div>

                <nav
                    className="flex flex-wrap border-t border-(--color-rule) px-2 py-2"
                    aria-label={t($ => $.italic.layerNavigation)}
                >
                    {ITALIQUE_LAYERS.map(l => {
                        const on = l.id === layer;
                        const localized = t($ => $.italic.layers[l.id], {
                            returnObjects: true,
                        });
                        return (
                            <button
                                key={l.id}
                                type="button"
                                onClick={() => setLayer(l.id)}
                                aria-current={on ? 'true' : undefined}
                                className="min-h-11 min-w-0 flex-1 basis-32 px-3 py-2 text-left break-words"
                                style={{
                                    color: on ? 'var(--color-ink)' : 'var(--color-ink-muted)',
                                    boxShadow: on ? 'inset 0 -2px 0 var(--color-ink)' : undefined,
                                }}
                            >
                                <span className="block text-ui-caption tracking-[0.14em] text-(--color-gloss) uppercase">
                                    ({localized.gloss})
                                </span>
                                <span className="block text-ui-control">{localized.title}</span>
                            </button>
                        );
                    })}
                </nav>
            </RoomStage>

            <RoomAside>
                <div className="border-b border-(--color-rule) px-8 py-8">
                    <p className="text-ui-section leading-tight tracking-[-0.02em]">
                        {metaCopy.title}
                        <span
                            lang={glossLang}
                            className="ml-2 text-ui-control tracking-normal text-(--color-gloss)"
                        >
                            ({metaCopy.gloss})
                        </span>
                    </p>
                    <p className="mt-4 text-ui-body leading-relaxed text-(--color-ink-soft)">
                        {metaCopy.copy}
                    </p>
                    <ol className="mt-4 space-y-2">
                        {entry.start.map((s, i) => (
                            <li
                                key={s.char}
                                className="grid grid-cols-[1.5rem_1.5rem_1fr] gap-x-2 text-ui-control leading-snug"
                                style={{
                                    color:
                                        s.char === char
                                            ? 'var(--color-ink)'
                                            : 'var(--color-ink-muted)',
                                }}
                            >
                                <span className="tabular text-(--color-proof-text)">{i + 1}</span>
                                <span
                                    style={{
                                        fontFamily: face.cssFamily,
                                        fontStyle: italicId ? 'italic' : 'normal',
                                    }}
                                >
                                    {s.char}
                                </span>
                                <span className="text-(--color-ink-soft)">{entryCopy.why[i]}</span>
                            </li>
                        ))}
                    </ol>
                    {layer === 'penche' && entry.kind === 'chancery' && (
                        <p className="mt-4 text-ui-control text-(--color-proof-text)">
                            {t($ => $.italic.details.chancerySlant)}
                        </p>
                    )}
                    {layer === 'penche' && entry.kind === 'oblique' && (
                        <p className="mt-4 text-ui-control leading-relaxed">
                            {t($ => $.italic.details.obliqueSlant)}
                        </p>
                    )}
                    {entry.kind === 'none' && !localItalic && (
                        <p className="mt-4 text-ui-control leading-relaxed text-(--color-proof-text)">
                            {t($ => $.italic.details.noItalic)}
                        </p>
                    )}
                    <p className="mt-4 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                        {face.reference
                            ? t($ => $.italic.details.localReference)
                            : entryCopy.honesty}
                    </p>
                    <details className="mt-4 border-t border-(--color-rule)">
                        <summary className="min-h-11 cursor-pointer py-3 text-ui-control font-medium">
                            {t($ => $.drawingPractice.italic.title)}
                        </summary>
                        <p className="text-ui-control leading-relaxed">
                            {t($ => $.drawingPractice.italic.copy)}
                        </p>
                        <a
                            className="inline-flex min-h-11 items-center underline underline-offset-4"
                            href={placeHash('fonte', face.id)}
                        >
                            {t($ => $.rooms.fonte.title, { ns: 'course' })}
                        </a>
                    </details>
                    <p className="mt-3 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                        {t($ => $.italic.details.honesty)}
                    </p>
                </div>
                <p className="px-8 py-8 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                    <RoomReferences faceId={face.id}>
                        {t($ => $.italic.details.next)}
                    </RoomReferences>
                </p>
            </RoomAside>
        </RoomFrame>
    );
}

function PairStage({
    roman,
    italic,
    metrics,
    ghost,
}: {
    roman: GlyphOutline;
    italic: GlyphOutline | null;
    metrics: OutlineMetrics;
    ghost: boolean;
}) {
    const { t } = useTranslation('rooms');
    const gap = roman.advanceWidth * 0.18;
    const right = italic ?? roman;
    const span: GlyphOutline = {
        ...roman,
        advanceWidth: roman.advanceWidth + gap + right.advanceWidth,
        bbox: {
            minX: Math.min(roman.bbox.minX, 0),
            minY: Math.min(roman.bbox.minY, right.bbox.minY),
            maxX: roman.advanceWidth + gap + right.bbox.maxX,
            maxY: Math.max(roman.bbox.maxY, right.bbox.maxY),
        },
    };
    const sw = Math.max(6, metrics.unitsPerEm * 0.008);

    return (
        <GlyphStage
            glyph={span}
            metrics={metrics}
            className="mx-auto h-[min(42vh,22rem)] w-full max-w-[44rem]"
        >
            <MetricLines glyph={span} metrics={metrics} />
            <g transform="scale(1,-1)">
                <path d={roman.d} fill="currentColor" fillOpacity={0.88} />
                <g transform={`translate(${roman.advanceWidth + gap} 0)`}>
                    {ghost && italic && (
                        <path
                            d={roman.d}
                            fill="none"
                            stroke="var(--color-proof)"
                            strokeWidth={sw}
                            opacity={0.55}
                        />
                    )}
                    {italic ? (
                        <path d={italic.d} fill="currentColor" fillOpacity={0.88} />
                    ) : (
                        <path d={roman.d} fill="currentColor" fillOpacity={0.2} />
                    )}
                </g>
            </g>
            <text
                x={0}
                y={metrics.descent - 36}
                fill="currentColor"
                fontSize={32}
                fontFamily="IBM Plex Sans, sans-serif"
                opacity={0.4}
            >
                {t($ => $.italic.details.roman)}
            </text>
            <text
                x={roman.advanceWidth + gap}
                y={metrics.descent - 36}
                fill="currentColor"
                fontSize={32}
                fontFamily="IBM Plex Sans, sans-serif"
                opacity={0.4}
            >
                {italic ? t($ => $.italic.details.italic) : '—'}
            </text>
        </GlyphStage>
    );
}

function SlantStage({
    roman,
    italic,
    metrics,
}: {
    roman: GlyphOutline;
    italic: GlyphOutline | null;
    metrics: OutlineMetrics;
}) {
    const sw = Math.max(6, metrics.unitsPerEm * 0.008);
    const span = italic ?? roman;

    return (
        <GlyphStage
            glyph={span}
            metrics={metrics}
            className="mx-auto h-[min(42vh,22rem)] w-full max-w-[36rem]"
        >
            <MetricLines glyph={span} metrics={metrics} />
            <g transform="scale(1,-1)">
                <g transform={`matrix(1 0 ${SLANT_TAN} 1 0 0)`}>
                    <path
                        d={roman.d}
                        fill="none"
                        stroke="var(--color-proof)"
                        strokeWidth={sw}
                        opacity={0.85}
                    />
                </g>
                {italic ? (
                    <path d={italic.d} fill="currentColor" fillOpacity={0.82} />
                ) : (
                    <path d={roman.d} fill="currentColor" fillOpacity={0.15} />
                )}
            </g>
        </GlyphStage>
    );
}
