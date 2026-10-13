import { expect, it } from 'vitest';
import { BOOK_SPREADS, INITIAL_BOOK, bookReducer, partsForBinding } from './book-anatomy';
import { bookPages } from '../lib/book-pages';
import { bookCourseFr } from '../i18n/resources/fr/book-course';
import { bookCourseEn } from '../i18n/resources/en/book-course';
it('keeps the eight excerpts in order with even versos and odd rectos', () => {
    expect(BOOK_SPREADS).toHaveLength(8);
    for (const spread of BOOK_SPREADS) {
        expect(spread.folios[0] % 2).toBe(0);
        expect(spread.folios[1]).toBe(spread.folios[0] + 1);
    }
    for (const copy of [bookCourseFr, bookCourseEn]) {
        expect(bookPages(0, copy)[0].kind).toBe('blank');
        expect(bookPages(0, copy)[1].folio).toBeNull();
        expect(bookPages(1, copy)[1].heading).toBe(copy.bookTitle);
        expect(bookPages(3, copy)[0].kind).toBe('blank');
        expect(bookPages(7, copy)[1].paragraphs).toContain(copy.colophon);
    }
});
it('never exposes sewn gatherings, boards or endpapers on the glued paperback', () => {
    const sewn = bookReducer(INITIAL_BOOK, { type: 'part', value: 'sewing' });
    expect(sewn.view).toBe('exploded');
    const paperback = bookReducer(sewn, { type: 'binding', value: 'paperback' });
    expect(paperback.part).toBe('block');
    expect(partsForBinding('paperback').map(p => p.id)).not.toEqual(
        expect.arrayContaining(['sewing', 'endpapers', 'boards', 'gathering'])
    );
    expect(partsForBinding('paperback').some(p => p.id === 'glue')).toBe(true);
    expect(bookReducer(paperback, { type: 'part', value: 'sewing' })).toBe(paperback);
});
it('bounds navigation and camera movement and keeps the chosen finish on reset', () => {
    expect(bookReducer(INITIAL_BOOK, { type: 'spread', value: -1 }).spread).toBe(0);
    expect(bookReducer(INITIAL_BOOK, { type: 'spread', value: 8 }).spread).toBe(7);
    expect(bookReducer(INITIAL_BOOK, { type: 'zoom', value: 99 }).zoom).toBe(1.65);
    expect(bookReducer(INITIAL_BOOK, { type: 'orbit', yaw: 0, pitch: 99 }).pitch).toBe(1.35);
    const sprinkled = bookReducer(INITIAL_BOOK, { type: 'finish', value: 'sprinkled' });
    expect(sprinkled.part).toBe('finish');
    expect(bookReducer(sprinkled, { type: 'reset' }).finish).toBe('sprinkled');
});
