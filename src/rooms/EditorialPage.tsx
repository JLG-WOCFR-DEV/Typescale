import {
    editorialGeometry,
    MM_TO_PX,
    PT_TO_PX,
    type EditorialOptions,
} from '../data/editorial-workshop';
import type { Face } from '../data/library';
import { editorialFlowStyle } from '../lib/editorial-layout';
import { useEditorialCopy } from '../lib/use-editorial-workshop';
import { EditorialText } from './EditorialText';

export function EditorialPage({
    face,
    options,
    text,
    page,
    side,
}: {
    face: Face;
    options: EditorialOptions;
    text: string;
    page: number | null;
    side: 'left' | 'right';
}) {
    const { copy, t } = useEditorialCopy();
    const geometry = editorialGeometry(options);
    const left = (side === 'left' ? options.outer : options.inner) * MM_TO_PX;
    const columnStep = (geometry.columnWidth + options.gutter) * MM_TO_PX;
    return (
        <section
            className={`editorial-page${page === null ? ' editorial-blank' : ''}`}
            style={{ width: geometry.width * MM_TO_PX, height: geometry.height * MM_TO_PX }}
            aria-label={
                page === null
                    ? copy.labels.blank
                    : t(
                          side === 'left'
                              ? $ => $.editorialWorkshop.labels.left
                              : $ => $.editorialWorkshop.labels.right,
                          { page }
                      )
            }
        >
            {page !== null && (
                <>
                    <div
                        className="editorial-running"
                        aria-hidden="true"
                        style={{
                            left,
                            top: (options.top * MM_TO_PX) / 2,
                            fontFamily: face.cssFamily,
                        }}
                    >
                        {copy.labels.chapter}
                    </div>
                    <div
                        className="editorial-page-body"
                        aria-hidden="true"
                        style={{
                            left,
                            top: options.top * MM_TO_PX,
                            width: geometry.bodyWidth * MM_TO_PX,
                            height: geometry.bodyHeight * MM_TO_PX,
                            backgroundImage: options.grid
                                ? 'repeating-linear-gradient(to bottom, transparent 0, transparent calc(100% - 1px), var(--color-rule) calc(100% - 1px), var(--color-rule) 100%)'
                                : undefined,
                            backgroundSize: `100% ${options.leading * PT_TO_PX}px`,
                        }}
                    >
                        <div
                            className="editorial-flow"
                            style={{
                                ...editorialFlowStyle(options, face.cssFamily),
                                transform: `translateX(-${(page - 1) * options.columns * columnStep}px)`,
                            }}
                        >
                            <EditorialText text={text} options={options} />
                        </div>
                    </div>
                    <div
                        className="editorial-folio"
                        style={{
                            [side]: options.outer * MM_TO_PX,
                            bottom: (options.bottom * MM_TO_PX) / 2,
                            fontFamily: face.cssFamily,
                        }}
                    >
                        {page}
                    </div>
                </>
            )}
        </section>
    );
}
