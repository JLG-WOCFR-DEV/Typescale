import type { ReactNode } from 'react';
import type { Face } from '../data/library';

export function ParagraphProof({
    title,
    note,
    face,
    language,
    kind,
    children,
}: {
    title: string;
    note: string;
    face: Face;
    language: string;
    kind: string;
    children: ReactNode;
}) {
    return (
        <figure className="paragraph-proof">
            <figcaption>{title}</figcaption>
            <div
                className={`paragraph-specimen paragraph-${kind}`}
                style={{ fontFamily: face.cssFamily }}
                lang={language}
            >
                {children}
            </div>
            <p className="paragraph-annotation">{note}</p>
        </figure>
    );
}
