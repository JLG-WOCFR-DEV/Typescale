import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseOutlineSnapshot } from './font-outline-parse';
import { fontTableDirectory } from './font-table-directory';

describe('real bundled font metadata', () => {
    it('reads factual names, style, features and nominal coverage from EB Garamond', () => {
        const bytes = readFileSync(
            resolve(
                process.cwd(),
                'node_modules/@fontsource/eb-garamond/files/eb-garamond-latin-400-normal.woff2'
            )
        );
        const buffer = Uint8Array.from(bytes).buffer;
        const sheet = parseOutlineSnapshot(buffer).sheet;

        expect(sheet.type).toBe('WOFF2');
        expect(sheet.nameRecords?.family).toBe('EB Garamond');
        expect(sheet.nameRecords?.subfamily).toMatch(/Regular/i);
        expect(sheet.nameRecords?.version).toMatch(/Version/i);
        expect(sheet.italicAngle).toBe(0);
        expect(sheet.codePoints).toContain('é'.codePointAt(0));
        expect(sheet.features).toContain('kern');
        expect(sheet.nominalGlyphs?.[' '].id).toBeGreaterThan(0);
        expect(sheet.nominalGlyphs?.['é'].id).toBeGreaterThan(0);
        expect(sheet.nominalGlyphs?.['🧪']).toBeUndefined();
        expect(sheet.tables).toEqual(expect.arrayContaining(['cmap', 'name', 'GSUB', 'GPOS']));
    });

    it('reads native TrueType and OpenType/CFF proof directories', () => {
        const ttf = Uint8Array.from(
            readFileSync(
                resolve(
                    process.cwd(),
                    'docs/production-reference/build/Atelier-Construction-Proof-Regular.ttf'
                )
            )
        );
        const otf = Uint8Array.from(
            readFileSync(
                resolve(process.cwd(), 'docs/production-reference/qa/browser-compile-output.otf')
            )
        );

        expect(fontTableDirectory(ttf)).toEqual(
            expect.arrayContaining(['glyf', 'loca', 'head', 'name'])
        );
        expect(fontTableDirectory(otf)).toEqual(expect.arrayContaining(['CFF ', 'head', 'name']));
        const nominal = parseOutlineSnapshot(otf.buffer).sheet.nominalGlyphs;
        expect(nominal?.n).toEqual({ id: expect.any(Number), name: 'n' });
        expect(nominal?.[' ']).toEqual({ id: expect.any(Number), name: 'space' });
    });
});
