import { describe, expect, it } from 'vitest';
import { formatUtf16, formatUtf8, inspectEncoding } from './encoding-bytes';

describe('encoding bytes', () => {
    it('distinguishes an astral code point from its UTF-16 surrogate pair', () => {
        const result = inspectEncoding('🧪');

        expect(result.codePoints).toEqual([{ char: '🧪', value: 0x1f9ea, hex: 'U+1F9EA' }]);
        expect(result.utf16).toEqual([0xd83e, 0xddea]);
        expect(formatUtf16(result.utf16)).toBe('D83E DDEA');
        expect(formatUtf8(result.utf8)).toBe('F0 9F A7 AA');
    });

    it('shows different bytes and code units for canonically equivalent NFC and NFD text', () => {
        const nfc = inspectEncoding('é');
        const nfd = inspectEncoding('e\u0301');

        expect(nfc.codePoints.map(point => point.hex)).toEqual(['U+00E9']);
        expect(nfd.codePoints.map(point => point.hex)).toEqual(['U+0065', 'U+0301']);
        expect(nfc.utf8).not.toEqual(nfd.utf8);
        expect(nfc.text.normalize('NFD')).toBe(nfd.text);
    });
});
