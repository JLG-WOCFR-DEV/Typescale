import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { editorialGeometry, editorialPageCount, MM_TO_PX } from '../data/editorial-workshop';
import type { Face } from '../data/library';
import { useEditorialCopy, type useEditorialWorkshop } from '../lib/use-editorial-workshop';
import { EditorialPrintDocument, type EditorialPrintSnapshot } from './EditorialPrintDocument';

export function EditorialPrint({
    face,
    workshop,
}: {
    face: Face;
    workshop: ReturnType<typeof useEditorialWorkshop>;
}) {
    const { copy, i18n } = useEditorialCopy();
    const [snapshot, setSnapshot] = useState<EditorialPrintSnapshot | null>(null);
    const [error, setError] = useState(false);
    const measure = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (!snapshot) return;
        let cancelled = false;
        let frame = 0;
        async function prepare() {
            try {
                await document.fonts?.ready;
                if (cancelled) return;
                frame = requestAnimationFrame(() => {
                    if (cancelled) return;
                    if (snapshot?.pages === null && measure.current) {
                        const geometry = editorialGeometry(snapshot.options);
                        const pages = editorialPageCount(
                            measure.current.scrollWidth,
                            geometry.columnWidth * MM_TO_PX,
                            snapshot.options.gutter * MM_TO_PX,
                            snapshot.options.columns
                        );
                        setSnapshot(previous =>
                            previous === snapshot ? { ...snapshot, pages } : previous
                        );
                    } else {
                        try {
                            window.print();
                        } catch {
                            setError(true);
                        } finally {
                            setSnapshot(null);
                        }
                    }
                });
            } catch {
                if (!cancelled) {
                    setError(true);
                    setSnapshot(null);
                }
            }
        }
        void prepare();
        return () => {
            cancelled = true;
            cancelAnimationFrame(frame);
        };
    }, [snapshot]);
    function print() {
        setError(false);
        setSnapshot({
            face,
            projectId: workshop.draft.projectId,
            projectName: workshop.draft.familyName,
            text: workshop.text,
            options: { ...workshop.options },
            observations: { ...workshop.observations },
            guide: { ...workshop.guide },
            pages: null,
            language: i18n.resolvedLanguage ?? 'fr',
        });
    }
    return (
        <div>
            <button
                type="button"
                className="editorial-export"
                onClick={print}
                disabled={
                    snapshot !== null ||
                    !workshop.text.trim() ||
                    workshop.draft.unavailableReason !== null
                }
                aria-busy={snapshot !== null}
            >
                {snapshot ? copy.print.preparing : copy.print.action}
            </button>
            <p className="mt-2 text-ui-caption">{copy.print.hint}</p>
            {error && <p role="alert">{copy.print.error}</p>}
            {snapshot &&
                createPortal(
                    <EditorialPrintDocument snapshot={snapshot} ref={measure} />,
                    document.body
                )}
        </div>
    );
}
