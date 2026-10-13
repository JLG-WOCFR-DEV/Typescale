import type { BookBinding } from '../data/book-anatomy';
import type { Face } from '../data/library';
import { bookPages, type BookCopy } from '../lib/book-pages';
export function BookSpread({
    index,
    binding,
    copy,
    face,
    language,
}: {
    index: number;
    binding: BookBinding;
    copy: BookCopy;
    face: Face;
    language: string;
}) {
    return (
        <div className="book-spread" lang={language} style={{ fontFamily: face.cssFamily }}>
            {bookPages(index, copy, binding).map((page, side) => (
                <article
                    key={side}
                    className={'book-page book-page-' + page.kind}
                    aria-label={side ? copy.recto : copy.verso}
                >
                    <p className="book-running">{page.running}</p>
                    {page.kind === 'blank' ? (
                        <p className="book-blank">{page.note}</p>
                    ) : (
                        <>
                            {page.heading && <h3>{page.heading}</h3>}
                            {page.kind === 'figure' && (
                                <svg viewBox="0 0 240 170" role="img" aria-label={copy.caption}>
                                    <rect
                                        x="20"
                                        y="15"
                                        width="200"
                                        height="140"
                                        fill="none"
                                        stroke="currentColor"
                                    />
                                    <path
                                        d="M20 85H220M120 15V155M50 45H90V65H50ZM150 105H190V125H150Z"
                                        fill="none"
                                        stroke="currentColor"
                                    />
                                </svg>
                            )}
                            {page.paragraphs.map((p, i) => (
                                <p key={i}>{p}</p>
                            ))}
                            {page.note && <p className="book-footnote">{page.note}</p>}
                        </>
                    )}
                    {page.folio !== null && <p className="book-folio">{page.folio}</p>}
                </article>
            ))}
        </div>
    );
}
