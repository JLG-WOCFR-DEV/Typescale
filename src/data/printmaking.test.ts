import { describe, expect, it } from 'vitest';
import {
    bookletSheets,
    halftoneRadius,
    inkPlates,
    printOptions,
    validPrintSetting,
} from './printmaking';

describe('printing model', () => {
    it('reads valid settings and rejects malformed imports without inventing a saved value', () => {
        expect(
            printOptions(
                {
                    'printmaking.mode': 'mono',
                    'printmaking.shift': -1.2,
                    'printmaking.pass': 'base',
                    'printmaking.reprintText': '',
                },
                'Default'
            )
        ).toMatchObject({ mode: 'mono', shift: -1.2, pass: 'base', reprintText: '' });
        expect(
            printOptions(
                {
                    'printmaking.mode': 'unknown',
                    'printmaking.shift': Infinity,
                    'printmaking.tone': 101,
                    'printmaking.sheets': 2.5,
                    'printmaking.reprintText': 'x'.repeat(61),
                },
                'Default'
            )
        ).toMatchObject({ mode: 'spot', shift: 0, tone: 50, sheets: 2, reprintText: 'Default' });
        expect(validPrintSetting('shift', 2.1)).toBe(false);
        expect(validPrintSetting('tone', NaN)).toBe(false);
        expect(validPrintSetting('mode', 'offset')).toBe(false);
        expect(validPrintSetting('reprintText', 'x'.repeat(61))).toBe(false);
        expect(validPrintSetting('check.proof', 'true')).toBe(false);
        expect(validPrintSetting('check.unknown', true)).toBe(false);
    });
    it('keeps one, two and four inks distinct and exposes rich black on four separations', () => {
        expect(inkPlates('mono').map(ink => ink.id)).toEqual(['k']);
        expect(inkPlates('spot').map(ink => ink.id)).toEqual(['blue', 'red']);
        expect(inkPlates('cmyk').map(ink => ink.id)).toEqual(['c', 'm', 'y', 'k']);
        const rich = inkPlates('rich');
        expect(rich.every(ink => ink.title > 0)).toBe(true);
        expect(rich.filter(ink => ink.body).map(ink => ink.id)).toEqual(['k']);
    });
    it('makes 0% empty, 25% a quarter cell and 100% a complete square cell', () => {
        expect(halftoneRadius(0, 10)).toBeCloseTo(0, 8);
        expect(Math.PI * halftoneRadius(25, 10) ** 2).toBeCloseTo(25, 6);
        expect(halftoneRadius(100, 10)).toBeCloseTo(Math.sqrt(50), 7);
        expect(halftoneRadius(99, 10)).toBeGreaterThan(5);
        expect(halftoneRadius(200, 10)).toBeCloseTo(halftoneRadius(100, 10), 8);
    });
    it.each([1, 2, 3])('imposes %i nested sheets using every page once', count => {
        const sheets = bookletSheets(count);
        expect(sheets[0].front).toEqual([count * 4, 1]);
        expect(sheets[0].back).toEqual([2, count * 4 - 1]);
        expect(
            sheets.flatMap(sheet => [...sheet.front, ...sheet.back]).sort((a, b) => a - b)
        ).toEqual(Array.from({ length: count * 4 }, (_, i) => i + 1));
    });
});
