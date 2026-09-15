import { create, type Font, type FontCollection } from 'fontkit';
import { MAX_FONT_IMPORT_BYTES } from './import-limits';

export function charsInTtf(buffer: ArrayBuffer, chars: string[]): Set<string> {
    if (buffer.byteLength > MAX_FONT_IMPORT_BYTES) {
        throw new Error('Font file exceeds the import limit');
    }
    const font = create(new Uint8Array(buffer) as never);
    if (isCollection(font)) return new Set();
    const have = new Set<string>();
    for (const char of chars) {
        const codePoint = char.codePointAt(0);
        if (codePoint != null && font.hasGlyphForCodePoint(codePoint)) have.add(char);
    }
    return have;
}

function isCollection(font: Font | FontCollection): font is FontCollection {
    return 'fonts' in font;
}
