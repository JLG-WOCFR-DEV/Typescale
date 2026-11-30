import { Fragment } from 'react';
import { PunctuationMarks, PunctuationPractice } from './PunctuationPractice';
import { RoomReferences } from '../components/RoomLink';
import { useTranslation } from 'react-i18next';
import type { Face } from '../data/library';
import {
    COMPO_LAYERS,
    LANGUES,
    MAISONS,
    QUOTES,
    RULES,
    applyRule,
    phraseGuillemets,
    phraseNoms,
    toHtmlSource,
    tokenize,
    type CompoLayerId,
    type LangId,
    type MaisonId,
    type QuoteKind,
    type RuleId,
} from '../data/composition';
import { SPACES, type SpaceId } from '../data/fr-espace';
import { SubstituteBanner } from '../components/SubstituteBanner';
import { useFaceOutline, type LoadedFace } from '../lib/font-outline';
import { useProjectSetting } from '../lib/td-draft';
import { ScrollableCode } from '../components/ScrollableCode';
import { SelectionGroup } from '../components/SelectionGroup';
import { CompositionExercises } from './CompositionExercises';

const SPACE_INK: Record<SpaceId, { bar: string; dash?: string }> = {
    mot: { bar: 'var(--color-ink)' },
    insec: { bar: 'var(--color-proof)' },
    fine: { bar: 'var(--color-proof)', dash: '3 3' },
    'fine-secable': { bar: 'var(--color-ink)', dash: '2 4' },
};

export function CompositionRoom({ face }: { face: Face }) {
    const { t, i18n } = useTranslation('rooms');
    const [layer, setLayer] = useProjectSetting<CompoLayerId>(face.id, 'composition.layer', 'noms');
    const [spaceId, setSpaceId] = useProjectSetting<SpaceId>(face.id, 'composition.space', 'fine');
    const [quoteId, setQuoteId] = useProjectSetting<QuoteKind>(face.id, 'composition.quote', 'fr');
    const [maison, setMaison] = useProjectSetting<MaisonId>(face.id, 'composition.house', 'in');
    const [ruleId, setRuleId] = useProjectSetting<RuleId>(face.id, 'composition.rule', 'colon');
    const [langId, setLangId] = useProjectSetting<LangId>(face.id, 'composition.language', 'fr');

    const outline = useFaceOutline(face.id);
    const ready = outline.status === 'ready' ? outline.face : null;
    const quote = QUOTES.find(q => q.id === quoteId)!;
    const rule = RULES.find(r => r.id === ruleId)!;
    const lang = LANGUES.find(l => l.id === langId)!;

    const demo =
        layer === 'noms'
            ? phraseNoms()
            : layer === 'guillemets'
              ? quote.sample
              : applyRule(rule, maison);

    return (
        <div>
            <SubstituteBanner face={face} />
            <div className="grid min-h-[calc(100vh-2.5rem)] grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)]">
                <section className="relative flex min-h-[70vh] flex-col">
                    <div className="flex flex-wrap items-baseline justify-between gap-4 px-8 pt-8">
                        <h1 className="max-w-[18ch] text-[clamp(1.75rem,3vw,2.35rem)] leading-[1.15] tracking-[-0.03em]">
                            {t($ => $.composition.title)}
                        </h1>
                        <p className="text-ui-caption tracking-[0.16em] text-(--color-ink-soft) uppercase">
                            {t($ => $.composition.roomLabel)}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-end justify-between gap-4 px-8 pt-6">
                        {layer === 'noms' && (
                            <SelectionGroup
                                label={t($ => $.composition.selectionGroups.spaces)}
                                selectedId={spaceId}
                                onSelect={id => setSpaceId(id as SpaceId)}
                                options={SPACES.map(s => ({
                                    id: s.id,
                                    label: t($ => $.composition.spaces[spaceI18nKey(s.id)].title),
                                }))}
                                className="flex flex-wrap gap-1"
                                buttonClassName="min-h-11 px-4 text-ui-control"
                                buttonStyle={(_, selected) => ({
                                    boxShadow: selected
                                        ? 'inset 0 -2px 0 var(--color-ink)'
                                        : undefined,
                                    color: selected ? 'var(--color-ink)' : 'var(--color-ink-muted)',
                                })}
                            />
                        )}
                        {layer === 'guillemets' && (
                            <SelectionGroup
                                label={t($ => $.composition.selectionGroups.quotes)}
                                selectedId={quoteId}
                                onSelect={id => setQuoteId(id as QuoteKind)}
                                options={QUOTES.map(q => ({
                                    id: q.id,
                                    label: t($ => $.composition.quotes[q.id].title),
                                }))}
                                className="flex flex-wrap gap-1"
                                buttonClassName="min-h-11 px-4 text-ui-control"
                                buttonStyle={(_, selected) => ({
                                    boxShadow: selected
                                        ? 'inset 0 -2px 0 var(--color-ink)'
                                        : undefined,
                                    color: selected ? 'var(--color-ink)' : 'var(--color-ink-muted)',
                                })}
                            />
                        )}
                        {layer === 'langues' && (
                            <SelectionGroup
                                label={t($ => $.composition.selectionGroups.languages)}
                                selectedId={langId}
                                onSelect={id => setLangId(id as LangId)}
                                options={LANGUES.map(l => ({
                                    id: l.id,
                                    label: t($ => $.composition.languages[l.id].title),
                                }))}
                                className="flex flex-wrap gap-1"
                                buttonClassName="min-h-11 px-4 text-ui-control"
                                buttonStyle={(_, selected) => ({
                                    boxShadow: selected
                                        ? 'inset 0 -2px 0 var(--color-ink)'
                                        : undefined,
                                    color: selected ? 'var(--color-ink)' : 'var(--color-ink-muted)',
                                })}
                            />
                        )}
                        {layer === 'regles' && (
                            <SelectionGroup
                                label={t($ => $.composition.selectionGroups.houses)}
                                selectedId={maison}
                                onSelect={id => setMaison(id as MaisonId)}
                                options={MAISONS.map(m => ({
                                    id: m.id,
                                    label: t($ => $.composition.houses[m.id]),
                                }))}
                                className="flex flex-wrap gap-1"
                                buttonClassName="min-h-11 px-4 text-ui-control"
                                buttonStyle={(_, selected) => ({
                                    background: selected ? 'var(--color-ink)' : undefined,
                                    color: selected
                                        ? 'var(--color-paper)'
                                        : 'var(--color-ink-soft)',
                                })}
                            />
                        )}
                    </div>

                    {layer === 'regles' && (
                        <SelectionGroup
                            label={t($ => $.composition.selectionGroups.rules)}
                            selectedId={ruleId}
                            onSelect={id => setRuleId(id as RuleId)}
                            options={RULES.map(r => ({
                                id: r.id,
                                label: r.mark,
                                accessibleLabel: t($ => $.composition.rules[r.id].title),
                            }))}
                            className="flex flex-wrap gap-1 px-8 pt-3"
                            buttonClassName="min-h-11 px-3 text-ui-control"
                            buttonStyle={(_, selected) => ({
                                boxShadow: selected ? 'inset 0 -2px 0 var(--color-ink)' : undefined,
                                color: selected ? 'var(--color-ink)' : 'var(--color-ink-muted)',
                            })}
                        />
                    )}

                    <div className="flex min-h-0 min-w-0 flex-1 flex-col justify-center gap-6 px-6 py-6">
                        {layer === 'langues' ? (
                            <LanguesStage
                                cssFamily={face.cssFamily}
                                active={langId}
                                onPick={setLangId}
                            />
                        ) : (
                            <VisibleLine
                                text={demo}
                                cssFamily={face.cssFamily}
                                active={layer === 'noms' ? spaceId : 'all'}
                                lang={
                                    layer === 'guillemets' ? (quoteId === 'fr' ? 'fr' : 'en') : 'fr'
                                }
                            />
                        )}
                        {layer === 'noms' && (
                            <p
                                className="mx-auto mt-0 max-w-[40rem] text-[clamp(1.35rem,4.5vw,3rem)] leading-snug tracking-[-0.03em] [overflow-wrap:anywhere]"
                                style={{ fontFamily: face.cssFamily }}
                                lang="fr"
                            >
                                mot{SPACES[0].char}inséc.{SPACES[1].char}fine
                                {SPACES[2].char}séc.{SPACES[3].char}coupe
                            </p>
                        )}
                        {layer === 'guillemets' && quoteId === 'fr' && (
                            <p
                                className="mx-auto mt-0 max-w-[36rem] text-[clamp(1.1rem,4vw,1.25rem)] leading-snug [overflow-wrap:anywhere]"
                                style={{ fontFamily: face.cssFamily }}
                                lang="fr"
                            >
                                {phraseGuillemets()}
                            </p>
                        )}
                        <HtmlCode
                            source={
                                layer === 'langues'
                                    ? toHtmlSource(lang.line)
                                    : layer === 'guillemets'
                                      ? toHtmlSource(quote.sample)
                                      : toHtmlSource(demo)
                            }
                        />
                        <Legend />
                    </div>

                    <nav
                        className="grid grid-cols-2 border-t border-(--color-rule) px-2 py-2 sm:flex"
                        aria-label={t($ => $.composition.layerNavigation)}
                    >
                        {COMPO_LAYERS.map(l => {
                            const on = l.id === layer;
                            return (
                                <button
                                    key={l.id}
                                    type="button"
                                    onClick={() => setLayer(l.id)}
                                    aria-current={on ? 'true' : undefined}
                                    className={`min-h-11 min-w-0 px-2 py-2 text-left sm:flex-1 sm:px-3 ${
                                        on ? 'text-(--color-ink)' : 'text-(--color-ink-muted)'
                                    }`}
                                    style={{
                                        boxShadow: on
                                            ? 'inset 0 -2px 0 var(--color-ink)'
                                            : undefined,
                                    }}
                                >
                                    <span className="block text-ui-caption tracking-[0.14em] text-(--color-gloss) uppercase">
                                        ({t($ => $.composition.layers[l.id].gloss)})
                                    </span>
                                    <span className="block text-ui-control">
                                        {t($ => $.composition.layers[l.id].title)}
                                    </span>
                                </button>
                            );
                        })}
                    </nav>
                </section>

                <CompositionAside
                    face={face}
                    layer={layer}
                    spaceId={spaceId}
                    quoteId={quoteId}
                    ruleId={ruleId}
                    langId={langId}
                    ready={ready}
                />
            </div>
            <PunctuationPractice en={i18n.resolvedLanguage === 'en'} family={face.cssFamily} />
            <CompositionExercises face={face} ready={ready} />
        </div>
    );
}

function CompositionAside({
    face,
    layer,
    spaceId,
    quoteId,
    ruleId,
    langId,
    ready,
}: {
    face: Face;
    layer: CompoLayerId;
    spaceId: SpaceId;
    quoteId: QuoteKind;
    ruleId: RuleId;
    langId: LangId;
    ready: LoadedFace | null;
}) {
    const { t, i18n } = useTranslation('rooms');
    const space = SPACES.find(item => item.id === spaceId)!;
    const quote = QUOTES.find(item => item.id === quoteId)!;
    const rule = RULES.find(item => item.id === ruleId)!;
    const lang = LANGUES.find(item => item.id === langId)!;
    const missingUnique = ready
        ? lang.uniques
              .split(/\s+/)
              .filter(Boolean)
              .filter(char => !ready.hasGlyph(char))
              .map(char => t($ => $.composition.status.missingGlyph, { char }))
              .join(' · ')
        : '';

    return (
        <aside className="flex flex-col border-t border-(--color-rule) lg:border-t-0 lg:border-l">
            <div className="border-b border-(--color-rule) px-8 py-8">
                <p className="text-ui-section leading-tight tracking-[-0.02em]">
                    {t($ => $.composition.layers[layer].title)}
                    <span className="ml-2 text-ui-control tracking-normal text-(--color-gloss)">
                        ({t($ => $.composition.layers[layer].gloss)})
                    </span>
                </p>
                <p className="mt-4 text-ui-body leading-relaxed text-(--color-ink-soft)">
                    <PunctuationMarks
                        en={i18n.resolvedLanguage === 'en'}
                        family={face.cssFamily}
                        text={t($ => $.composition.layers[layer].copy)}
                    />
                </p>
                {layer === 'noms' && (
                    <>
                        <p className="mt-4 flex flex-wrap gap-x-2 gap-y-1 text-ui-control leading-relaxed">
                            {t($ => $.composition.spaces[spaceI18nKey(space.id)].title)}
                            <span className="tabular text-(--color-ink-soft)">{space.hex}</span>
                            <span className="text-(--color-ink-soft)">
                                {space.html === ' '
                                    ? t($ => $.composition.status.wordSpace)
                                    : space.html}
                            </span>
                            <span className="text-(--color-gloss)">
                                ({t($ => $.composition.spaces[spaceI18nKey(space.id)].gloss)})
                            </span>
                        </p>
                        <p className="mt-2 text-ui-control leading-relaxed text-(--color-ink-soft)">
                            <PunctuationMarks
                                en={i18n.resolvedLanguage === 'en'}
                                family={face.cssFamily}
                                text={t($ => $.composition.spaces[spaceI18nKey(space.id)].body)}
                            />{' '}
                            {t($ => $.composition.spaces[spaceI18nKey(space.id)].wrap)}.
                        </p>
                        {ready && <SpaceCoverage ready={ready} />}
                    </>
                )}
                {layer === 'guillemets' && (
                    <p className="mt-4 text-ui-control leading-relaxed">
                        <PunctuationMarks
                            en={i18n.resolvedLanguage === 'en'}
                            family={face.cssFamily}
                            text={t($ => $.composition.quotes[quote.id].body)}
                        />
                    </p>
                )}
                {layer === 'regles' && (
                    <p className="mt-4 text-ui-control leading-relaxed">
                        {t($ => $.composition.rules[rule.id].title)}
                        <span className="ml-2 text-(--color-gloss)">
                            ({t($ => $.composition.rules[rule.id].gloss)})
                        </span>
                        <span className="mt-2 block text-(--color-ink-soft)">
                            <PunctuationMarks
                                en={i18n.resolvedLanguage === 'en'}
                                family={face.cssFamily}
                                text={t($ => $.composition.rules[rule.id].note)}
                            />
                        </span>
                    </p>
                )}
                {layer === 'langues' && (
                    <>
                        <p className="mt-4 text-ui-control leading-relaxed">
                            {lang.quotes}
                            <span className="mt-2 block text-(--color-ink-soft)">
                                <PunctuationMarks
                                    en={i18n.resolvedLanguage === 'en'}
                                    family={face.cssFamily}
                                    text={t($ => $.composition.languages[lang.id].punct)}
                                />
                            </span>
                        </p>
                        <p
                            className="mt-4 text-ui-glyph-sm leading-none tracking-[-0.02em]"
                            style={{ fontFamily: face.cssFamily }}
                            lang={lang.id}
                        >
                            {lang.uniques}
                        </p>
                        {ready && (
                            <p className="mt-2 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                                {missingUnique || t($ => $.composition.status.allPresent)}
                            </p>
                        )}
                        <p className="mt-3 text-ui-control leading-relaxed text-(--color-ink-soft)">
                            {t($ => $.composition.languages[lang.id].body)}
                        </p>
                    </>
                )}
                <p className="mt-4 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                    {t($ => $.composition.honesty)}
                </p>
            </div>
            <p className="px-8 py-8 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                <RoomReferences faceId={face.id}>{t($ => $.composition.next)}</RoomReferences>
            </p>
        </aside>
    );
}

function SpaceCoverage({ ready }: { ready: LoadedFace }) {
    const { t } = useTranslation('rooms');
    return (
        <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-ui-control">
            {SPACES.flatMap(space =>
                space.id === 'fine-secable'
                    ? []
                    : [
                          <Fragment key={space.id}>
                              <dt className="text-(--color-ink-soft)">
                                  {t($ => $.composition.spaces[spaceI18nKey(space.id)].title)}
                              </dt>
                              <dd className="tabular">
                                  {ready.hasGlyph(space.char)
                                      ? `${Math.round(ready.advance(space.char))} u`
                                      : t($ => $.composition.status.absent)}
                              </dd>
                          </Fragment>,
                      ]
            )}
        </dl>
    );
}

function VisibleLine({
    text,
    cssFamily,
    active,
    compact,
    lang,
}: {
    text: string;
    cssFamily: string;
    active?: SpaceId | 'all';
    compact?: boolean;
    lang?: string;
}) {
    const { t } = useTranslation('rooms');
    const runs = tokenize(text);
    return (
        <span
            className={
                compact
                    ? 'block whitespace-pre-wrap text-[clamp(1.15rem,2.4vw,1.55rem)] leading-[1.4]'
                    : 'mx-auto block max-w-[40rem] min-w-0 whitespace-pre-wrap text-[clamp(1.25rem,4.8vw,2.15rem)] leading-[1.45] [overflow-wrap:anywhere]'
            }
            style={{ fontFamily: cssFamily }}
            lang={lang}
        >
            {runs.map((run, i) => {
                if (run.kind === 'text') {
                    return <span key={i}>{run.text}</span>;
                }
                const space = SPACES.find(s => s.id === run.kind)!;
                const ink = SPACE_INK[run.kind];
                const on = active === 'all' || run.kind === active;
                return (
                    <span
                        key={i}
                        className="relative inline-block whitespace-pre"
                        title={`${t($ => $.composition.spaces[spaceI18nKey(space.id)].title)} ${space.hex}`}
                    >
                        {run.char}
                        <svg
                            className="pointer-events-none absolute inset-x-0 bottom-0 h-[6px] w-full"
                            viewBox="0 0 10 6"
                            preserveAspectRatio="none"
                            aria-hidden
                        >
                            <line
                                x1="0"
                                x2="10"
                                y1="4"
                                y2="4"
                                stroke={ink.bar}
                                strokeWidth={on ? 3 : 2}
                                strokeDasharray={ink.dash}
                                opacity={on ? 1 : 0.55}
                            />
                        </svg>
                    </span>
                );
            })}
        </span>
    );
}

function LanguesStage({
    cssFamily,
    active,
    onPick,
}: {
    cssFamily: string;
    active: LangId;
    onPick: (id: LangId) => void;
}) {
    return (
        <div className="mx-auto w-full max-w-[44rem] space-y-5">
            {LANGUES.map(l => {
                const on = l.id === active;
                return (
                    <button
                        key={l.id}
                        type="button"
                        onClick={() => onPick(l.id)}
                        className={`flex w-full cursor-pointer items-baseline gap-4 border-0 bg-transparent p-0 text-left ${
                            on ? 'text-(--color-ink)' : 'text-(--color-ink-muted)'
                        }`}
                    >
                        <span
                            className="w-8 shrink-0 text-ui-caption tracking-[0.12em] text-(--color-ink-soft) uppercase"
                            style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}
                        >
                            {l.id}
                        </span>
                        <span className="min-w-0 flex-1 select-text">
                            <VisibleLine
                                text={l.line}
                                cssFamily={cssFamily}
                                active={on ? 'all' : undefined}
                                compact
                                lang={l.id}
                            />
                        </span>
                    </button>
                );
            })}
        </div>
    );
}

function HtmlCode({ source }: { source: string }) {
    return (
        <ScrollableCode
            className="mx-auto mt-0 w-full min-w-0 max-w-[40rem] overflow-x-auto border border-(--color-rule) px-3 py-3 text-ui-meta leading-relaxed text-(--color-ink-soft)"
            style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}
        >
            {source}
        </ScrollableCode>
    );
}

function Legend() {
    const { t } = useTranslation('rooms');
    return (
        <ul className="mx-auto mt-0 flex flex-wrap gap-x-6 gap-y-2 text-ui-meta text-(--color-ink-soft)">
            {SPACES.map(s => {
                const ink = SPACE_INK[s.id];
                return (
                    <li key={s.id} className="flex items-center gap-2">
                        <svg width="22" height="8" aria-hidden>
                            <line
                                x1="0"
                                x2="22"
                                y1="5"
                                y2="5"
                                stroke={ink.bar}
                                strokeWidth="2"
                                strokeDasharray={ink.dash}
                            />
                        </svg>
                        {t($ => $.composition.spaces[spaceI18nKey(s.id)].title)}
                    </li>
                );
            })}
        </ul>
    );
}

function spaceI18nKey(id: SpaceId): 'mot' | 'insec' | 'fine' | 'fineSecable' {
    return id === 'fine-secable' ? 'fineSecable' : id;
}
