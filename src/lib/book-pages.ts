import { BOOK_SPREADS, type BookBinding } from '../data/book-anatomy';
import type { LocaleShape } from '../i18n/catalog-shape';
import type { bookCourseFr } from '../i18n/resources/fr/book-course';
export type BookCopy = LocaleShape<typeof bookCourseFr>;
export type BookPage = {
    heading: string;
    paragraphs: string[];
    kind: 'blank' | 'title' | 'text' | 'list' | 'figure';
    folio: number | null;
    running: string;
    note?: string;
};
export function bookPages(
    index: number,
    copy: BookCopy,
    binding: BookBinding = 'hardback'
): [BookPage, BookPage] {
    const spread = BOOK_SPREADS[index] ?? BOOK_SPREADS[0];
    const base = (side: number): BookPage => ({
        heading: '',
        paragraphs: [],
        kind: 'text',
        folio: spread.folios[side],
        running: copy.bookTitle,
    });
    const left = base(0),
        right = base(1);
    switch (spread.id) {
        case 'halfTitle':
            Object.assign(left, {
                kind: 'blank',
                folio: null,
                running: '',
                note: binding === 'hardback' ? copy.flyleaf : copy.insideCover,
            });
            Object.assign(right, {
                kind: 'title',
                heading: copy.bookTitle,
                folio: null,
                running: '',
            });
            break;
        case 'title':
            Object.assign(left, {
                paragraphs: [copy.publisher, copy.colophon],
                folio: null,
                running: '',
            });
            Object.assign(right, {
                kind: 'title',
                heading: copy.bookTitle,
                paragraphs: [copy.author, copy.publisher],
                folio: null,
                running: '',
            });
            break;
        case 'contents':
            Object.assign(left, {
                heading: copy.spreads.contents.title,
                paragraphs: copy.contentsLines,
                kind: 'list',
            });
            Object.assign(right, { paragraphs: [copy.prose, copy.prose2] });
            break;
        case 'opening':
            Object.assign(left, { kind: 'blank', folio: null, running: '', note: copy.blank });
            Object.assign(right, {
                heading: copy.contentsLines[0].split(' · ')[0],
                paragraphs: [copy.prose, copy.prose2],
                running: '',
            });
            break;
        case 'notes':
            Object.assign(left, { paragraphs: [copy.prose, copy.prose2] });
            Object.assign(right, { paragraphs: [copy.prose2, copy.prose], note: copy.note });
            break;
        case 'figure':
            Object.assign(left, { paragraphs: [copy.prose, copy.prose2] });
            Object.assign(right, { kind: 'figure', paragraphs: [copy.caption, copy.prose2] });
            break;
        case 'bibliography':
            Object.assign(left, {
                heading: copy.spreads.bibliography.title,
                paragraphs: copy.bibliographyLines,
                kind: 'list',
            });
            Object.assign(right, { paragraphs: [copy.note] });
            break;
        case 'index':
            Object.assign(left, {
                heading: copy.spreads.index.title.split(' ')[0],
                paragraphs: copy.indexLines,
                kind: 'list',
            });
            Object.assign(right, { heading: 'Colophon', paragraphs: [copy.colophon], running: '' });
            break;
    }
    return [left, right];
}
