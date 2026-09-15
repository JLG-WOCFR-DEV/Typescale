import { describe, expect, it } from 'vitest';
import { pseudoLocalize } from './pseudo';

describe('development pseudo-locale', () => {
    it('expands copy, marks its boundaries and preserves placeholders', () => {
        const source = {
            title: 'Show {{count}} glyphs',
            nested: ['Optical size', 'Bold'],
        };
        const pseudo = pseudoLocalize(source);

        expect(pseudo.title).toMatch(/^⟦.*⟧$/);
        expect(pseudo.title).toContain('{{count}}');
        expect(pseudo.title.length).toBeGreaterThan(source.title.length * 1.3);
        expect(pseudo.nested[0].length).toBeGreaterThan(source.nested[0].length);
    });
});
