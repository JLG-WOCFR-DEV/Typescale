import { useFirstScreenFit } from '../components/useFirstScreenFit';
import { useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaceLoadError } from '../components/FaceLoadError';
import { SubstituteBanner } from '../components/SubstituteBanner';
import { resolveAnatomyComparisonStudy } from '../data/anatomy-comparisons';
import {
    ANATOMY_TERMS,
    type AnatomyExample,
    type AnatomyExampleId,
    type AnatomyModeId,
    type AnatomyTermId,
} from '../data/anatomy';
import { resolveAnatomyAnnotation } from '../data/anatomy-annotations';
import { FACES, type Face, type FaceId } from '../data/library';
import {
    activeAnatomyTerm,
    anatomyFamilyLabel,
    anatomyNeighbors,
    canonicalExample,
    charWhenSelectingMode,
    charWhenSelectingTerm,
    exploreCharFor,
    exploreFaceIds,
    resolveAnatomyMode,
    resolveExploreFaceId,
    resolveStudyExample,
} from '../lib/anatomy-selection';
import { useFaceOutline } from '../lib/font-outline';
import { setProjectSettings } from '../lib/project-workspace';
import { referenceFace } from '../lib/reference-fonts';
import { useProjectSetting } from '../lib/td-draft';
import {
    AnatomyModeSwitch,
    AnnotationStatus,
    ExploreControls,
    GlyphCanvas,
    MetricsTable,
    StudyExamples,
    TermNavigation,
    TermSummary,
    type AnatomyTermCopy,
} from './AnatomyPanels';
import { AnatomyComparison } from './AnatomyComparison';
import { AnatomyPanorama } from '../components/AnatomyPanorama';

export function AnatomyRoom({ face }: { face: Face }) {
    const workbench = useFirstScreenFit('.anatomy-reference', '.anatomy-reference');
    const { t, i18n } = useTranslation('rooms');
    const [storedChar] = useProjectSetting(face.id, 'anatomy.char', 'n');
    const [storedTerm] = useProjectSetting<AnatomyTermId>(face.id, 'anatomy.term', 'stem');
    const [storedMode] = useProjectSetting(face.id, 'anatomy.mode', 'learn');
    const [storedComparisonId, setStoredComparisonId] = useProjectSetting(
        face.id,
        'anatomy.comparison',
        'serifJoin'
    );
    const mode = resolveAnatomyMode(storedMode);
    const active = activeAnatomyTerm(storedTerm);
    const term = active.id;
    const [studySelection, setStudySelection] = useState<{
        term: AnatomyTermId;
        id: AnatomyExampleId;
    }>({ term, id: 'canonical' });
    const [exploreFaceId, setExploreFaceId] = useState<FaceId>(face.id);
    const summaryRef = useRef<HTMLDivElement>(null);
    const modeGroupId = useId();

    const activeCopy = t($ => $.anatomy.terms[term], {
        returnObjects: true,
    }) as AnatomyTermCopy;
    const glossLang = i18n.resolvedLanguage === 'en' ? 'fr' : 'en';
    const canonical = canonicalExample(active);
    const studyExample = resolveStudyExample(active, studySelection);
    const exploreChar = exploreCharFor(active, storedChar);
    const availableExploreFaceIds = exploreFaceIds(face.id, active);
    const effectiveExploreFaceId = resolveExploreFaceId(
        availableExploreFaceIds,
        exploreFaceId,
        face.id
    );
    const displayChar = mode === 'learn' ? studyExample.char : exploreChar;
    const displayFaceId = mode === 'learn' ? studyExample.faceId : effectiveExploreFaceId;
    const baseDisplayFace = FACES.find(item => item.id === displayFaceId) ?? face;
    const displayFace = mode === 'learn' ? baseDisplayFace : referenceFace(baseDisplayFace);
    const outline = useFaceOutline(mode === 'learn' ? `bundled:${displayFaceId}` : displayFaceId);
    const loadedFace = outline.status === 'ready' ? outline.face : null;
    const glyph = loadedFace?.glyph(displayChar) ?? null;
    const metrics = loadedFace?.metrics ?? null;
    const annotation =
        glyph && metrics
            ? resolveAnatomyAnnotation({
                  faceId: displayFaceId,
                  term,
                  glyph,
                  metrics,
              })
            : null;
    const { previous, next, index, total } = anatomyNeighbors(term);
    const comparisonStudy = resolveAnatomyComparisonStudy(storedComparisonId);

    function revealSummaryOnSmallScreen() {
        if (!window.matchMedia?.('(max-width: 1023px)').matches) return;
        requestAnimationFrame(() => summaryRef.current?.scrollIntoView?.({ block: 'start' }));
    }

    function selectTerm(nextTermId: AnatomyTermId) {
        const nextTerm = ANATOMY_TERMS.find(item => item.id === nextTermId);
        if (!nextTerm) return;
        const nextChar = charWhenSelectingTerm({
            mode,
            nextTerm,
            storedChar,
        });
        setStudySelection({ term: nextTermId, id: 'canonical' });
        setProjectSettings(face.id, {
            'anatomy.term': nextTermId,
            'anatomy.char': nextChar,
        });
        revealSummaryOnSmallScreen();
    }

    function selectMode(nextMode: AnatomyModeId) {
        const nextChar = charWhenSelectingMode({
            nextMode,
            term: active,
            canonicalChar: canonical.char,
            displayChar,
        });
        setProjectSettings(face.id, {
            'anatomy.mode': nextMode,
            'anatomy.char': nextChar,
        });
    }

    function selectStudyExample(example: AnatomyExample) {
        setStudySelection({ term, id: example.id });
        setProjectSettings(face.id, { 'anatomy.char': example.char });
    }

    return (
        <div className="flex min-h-dvh flex-col">
            <div className="shrink-0">
                <SubstituteBanner face={face} />
            </div>

            <header className="flex shrink-0 flex-wrap items-end justify-between gap-4 border-b border-(--color-rule) px-4 py-4 sm:px-8">
                <div>
                    <p className="text-ui-caption tracking-[0.16em] text-(--color-ink-soft) uppercase">
                        {t($ => $.anatomy.roomLabel)}
                    </p>
                    <h1 className="mt-1 text-[clamp(1.75rem,3vw,2.35rem)] tracking-[-0.03em]">
                        {t($ => $.anatomy.title)}
                    </h1>
                </div>
                <AnatomyModeSwitch mode={mode} groupId={modeGroupId} onMode={selectMode} />
            </header>

            <div className="anatomy-workbench" ref={workbench}>
                <div className="anatomy-reference">
                    <div className="flex min-h-11 flex-wrap items-center justify-between gap-2">
                        <AnnotationStatus
                            ready={annotation?.status === 'ready'}
                            family={metrics?.familyName ?? anatomyFamilyLabel(displayFace)}
                        />
                    </div>
                    <div className="mt-2 min-h-0 flex-1">
                        {glyph && metrics && annotation ? (
                            <GlyphCanvas
                                glyph={glyph}
                                metrics={metrics}
                                term={term}
                                annotation={annotation}
                                label={activeCopy.title}
                                description={activeCopy.definition}
                            />
                        ) : outline.status === 'error' ? (
                            <FaceLoadError
                                className="px-4"
                                message={t($ => $.anatomy.status.fileError)}
                                onRetry={outline.retry}
                            />
                        ) : (
                            <p
                                className="px-4 text-ui-control text-(--color-ink-soft)"
                                role="status"
                            >
                                {outline.status === 'ready'
                                    ? t($ => $.anatomy.status.missingGlyph)
                                    : t($ => $.anatomy.status.loading)}
                            </p>
                        )}
                    </div>
                </div>

                <div className="min-w-0">
                    <div
                        ref={summaryRef}
                        className="scroll-mt-2 border-b border-(--color-rule) px-4 py-4 sm:px-8 lg:col-start-2 lg:row-start-1 lg:border-l"
                    >
                        <TermSummary
                            active={active}
                            activeCopy={activeCopy}
                            glossLang={glossLang}
                            current={index + 1}
                            total={total}
                            mode={mode}
                            previous={previous}
                            next={next}
                            onTerm={selectTerm}
                        />
                    </div>

                    <section className="order-2 flex min-w-0 flex-col lg:order-none lg:col-start-1 lg:row-span-2 lg:row-start-1">
                        {mode === 'learn' ? (
                            <StudyExamples
                                active={active}
                                activeCopy={activeCopy}
                                selected={studyExample}
                                onSelect={selectStudyExample}
                            />
                        ) : (
                            <ExploreControls
                                face={face}
                                active={active}
                                activeCopy={activeCopy}
                                char={displayChar}
                                faceId={displayFaceId}
                                onChar={nextChar =>
                                    setProjectSettings(face.id, { 'anatomy.char': nextChar })
                                }
                                onFace={setExploreFaceId}
                            />
                        )}

                        {mode === 'explore' && metrics && glyph && (
                            <MetricsTable glyph={glyph} metrics={metrics} />
                        )}
                    </section>

                    <aside className="order-3 flex min-w-0 flex-col border-t border-(--color-rule) lg:order-none lg:col-start-2 lg:row-start-2 lg:border-t-0 lg:border-l">
                        <TermNavigation term={term} glossLang={glossLang} onTerm={selectTerm} />
                        <p className="shrink-0 border-t border-(--color-rule) px-4 py-3 text-ui-caption leading-relaxed text-(--color-ink-soft) sm:px-8">
                            {t($ => $.anatomy.footer, {
                                family: metrics ? ` (${metrics.familyName})` : '',
                            })}
                        </p>
                    </aside>
                    <AnatomyPanorama onSelectTerm={selectTerm} />
                    <AnatomyComparison study={comparisonStudy} onStudy={setStoredComparisonId} />
                </div>
            </div>
        </div>
    );
}
