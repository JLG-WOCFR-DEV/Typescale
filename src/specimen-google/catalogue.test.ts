import { describe, expect, it } from 'vitest';
import { families, makeChoice, restoreChoices, stylesheetUrl } from './catalogue';

describe('Google specimen catalogue', () => {
    it('restores valid distinct slots and bounds variation coordinates', () => {
        const variable = makeChoice('Fraunces');
        variable.axes = { opsz: 3000, other: 10 };
        const choices = restoreChoices(
            JSON.stringify([null, variable, variable, { family: 'absent' }, makeChoice('Gloock')])
        );
        expect(choices.map(f => f.family)).toEqual(['Fraunces', 'Gloock']);
        expect(choices[0].axes).toEqual({ opsz: 144 });
        expect(restoreChoices('invalid')).toEqual([]);
    });
    it('requests a declared cut and orders the Google axis tags', () => {
        expect(families.size).toBeGreaterThan(1000);
        const choice = makeChoice('Fraunces');
        choice.cut = '400i';
        choice.axes = { SOFT: 20, opsz: 70 };
        expect(new URL(stylesheetUrl(choice)).searchParams.get('family')).toBe(
            'Fraunces:ital,opsz,wght,SOFT@1,70,400,20'
        );
    });
});
