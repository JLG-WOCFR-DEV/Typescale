import { describe, expect, it } from 'vitest';
import { FACES } from './library';
import { ordreFor, proofWord } from './td-ordre';

describe('proofWord', () => {
    const ordre = ordreFor(FACES[0]);

    it('uses the word of the family once all its letters are drawn', () => {
        expect(proofWord(ordre, [...ordre.word])).toBe(ordre.word);
    });

    it('falls back on the reference letters while nothing is drawn', () => {
        expect(proofWord(ordre, [])).toBe(ordre.start.map(step => step.char).join(''));
    });

    it('shows the letters drawn so far, references first, then the others', () => {
        expect(proofWord(ordre, ['u', 'o', ' ', '.notdef', 'n'])).toBe('nou');
    });

    it('keeps the fallback short enough for one line', () => {
        expect(proofWord(ordre, [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'])).toBe('ABCDEFGHIJKLMN');
    });
});
