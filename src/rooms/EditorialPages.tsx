import { useFirstScreenFit } from '../components/useFirstScreenFit';
import { useEffect, useRef, useState } from 'react';
import {
    editorialGeometry,
    editorialPageCount,
    editorialPassages,
    editorialSpreads,
    MM_TO_PX,
    type EditorialOptions,
    type EditorialRoom,
} from '../data/editorial-workshop';
import type { Face } from '../data/library';
import { useEditorialCopy } from '../lib/use-editorial-workshop';
import { editorialFlowStyle } from '../lib/editorial-layout';
import { EditorialText } from './EditorialText';
import { EditorialPage } from './EditorialPage';

export function EditorialPages({
    face,
    room,
    text,
    options,
    reading,
    onPages,
}: {
    face: Face;
    room: EditorialRoom;
    text: string;
    options: EditorialOptions;
    reading: boolean;
    onPages: (count: number | null) => void;
}) {
    const { copy, t, i18n } = useEditorialCopy();
    const [firstScreenHeight, setFirstScreenHeight] = useState(Infinity);
    const container = useFirstScreenFit(
        '.editorial-spread-scroll',
        '.proof-fit-controls',
        setFirstScreenHeight
    );
    const measure = useRef<HTMLDivElement>(null);
    const [layout, setLayout] = useState({ pages: 1, scale: 0.35, ready: false });
    const [fit, setFit] = useState(true);
    const [spreadIndex, setSpreadIndex] = useState(room === 'maquette' ? 1 : 0);
    const geometry = editorialGeometry(options);
    const pageWidth = geometry.width * MM_TO_PX;
    const pageHeight = geometry.height * MM_TO_PX;
    const columnWidth = geometry.columnWidth * MM_TO_PX;
    const gap = options.gutter * MM_TO_PX;
    const bodyHeight = geometry.bodyHeight * MM_TO_PX;
    const spreadWidth = 2 * pageWidth + 12 * MM_TO_PX;
    const flowStyle = editorialFlowStyle(options, face.cssFamily);
    const paragraphs = editorialPassages(text);
    const content = <EditorialText text={text} options={options} />;

    useEffect(() => {
        let cancelled = false;
        let frame = 0;
        function readLayout() {
            if (cancelled || !container.current || !measure.current) return;
            const pages = editorialPageCount(
                measure.current.scrollWidth,
                columnWidth,
                gap,
                options.columns
            );
            const toolbarHeight =
                container.current.querySelector('.editorial-pagination')?.getBoundingClientRect()
                    .height ?? 44;
            const viewportHeight = window.visualViewport?.height ?? window.innerHeight;
            const availableHeight = Math.max(120, viewportHeight - toolbarHeight - 100);
            const scale = fit
                ? Math.min(
                      1,
                      container.current.clientWidth / spreadWidth,
                      Math.min(availableHeight, firstScreenHeight) / pageHeight
                  )
                : 1;
            setLayout(previous =>
                previous.pages === pages && previous.scale === scale && previous.ready
                    ? previous
                    : { pages, scale, ready: true }
            );
            onPages(pages);
        }
        function schedule() {
            if (cancelled) return;
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(readLayout);
        }
        const observer =
            typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule);
        if (container.current) observer?.observe(container.current);
        if (measure.current) observer?.observe(measure.current);
        document.fonts?.addEventListener('loadingdone', schedule);
        window.addEventListener('resize', schedule);
        onPages(null);
        schedule();
        void document.fonts?.ready.then(schedule);
        return () => {
            cancelled = true;
            cancelAnimationFrame(frame);
            observer?.disconnect();
            document.fonts?.removeEventListener('loadingdone', schedule);
            window.removeEventListener('resize', schedule);
        };
    }, [
        text,
        container,
        firstScreenHeight,
        fit,
        face.cssFamily,
        columnWidth,
        gap,
        options.columns,
        bodyHeight,
        options.body,
        options.leading,
        options.protection,
        options.chapterBreak,
        options.justify,
        spreadWidth,
        pageHeight,
        i18n.resolvedLanguage,
        onPages,
    ]);

    const spreads = editorialSpreads(layout.pages);
    const current = Math.min(spreadIndex, spreads.length - 1);
    return (
        <div ref={container} className="editorial-pages">
            <div className="editorial-measure" aria-hidden="true">
                <div ref={measure} className="editorial-flow" style={flowStyle}>
                    {content}
                </div>
            </div>
            <div hidden={reading}>
                <div className="editorial-pagination">
                    <button
                        type="button"
                        disabled={current === 0}
                        onClick={() => setSpreadIndex(current - 1)}
                    >
                        {copy.controls.previous}
                    </button>
                    <p role="status">
                        {layout.ready
                            ? t($ => $.editorialWorkshop.labels.pagination, {
                                  count: layout.pages,
                                  current: current + 1,
                                  total: spreads.length,
                              })
                            : copy.labels.measuring}
                    </p>
                    <button
                        type="button"
                        disabled={current === spreads.length - 1}
                        onClick={() => setSpreadIndex(current + 1)}
                    >
                        {copy.controls.next}
                    </button>
                </div>
                <div className="editorial-spread-scroll">
                    <div
                        className="editorial-spread-wrap"
                        style={{
                            height: pageHeight * layout.scale,
                            width: spreadWidth * layout.scale,
                            marginInline: 'auto',
                        }}
                    >
                        <div
                            className="editorial-spread"
                            style={{
                                width: spreadWidth,
                                gap: 12 * MM_TO_PX,
                                transform: `scale(${layout.scale})`,
                            }}
                        >
                            {spreads[current].map((page, side) => (
                                <EditorialPage
                                    key={side === 0 ? 'left' : 'right'}
                                    face={face}
                                    options={options}
                                    text={text}
                                    page={page}
                                    side={side === 0 ? 'left' : 'right'}
                                />
                            ))}
                        </div>
                    </div>
                </div>
                <div className="proof-fit-controls">
                    <button type="button" aria-pressed={fit} onClick={() => setFit(true)}>
                        {i18n.resolvedLanguage === 'en' ? 'Fit spread' : 'Ajuster la double page'}
                    </button>
                    <button type="button" aria-pressed={!fit} onClick={() => setFit(false)}>
                        100 %
                    </button>
                </div>
                <p className="mt-4 text-ui-caption text-(--color-ink-soft)">
                    {t($ => $.editorialWorkshop.labels.scale, {
                        scale: Math.round(layout.scale * 100),
                    })}
                </p>
            </div>
            {!paragraphs.length && (
                <p className="mt-4" role="status">
                    {copy.labels.empty}
                </p>
            )}
        </div>
    );
}
