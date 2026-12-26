import { render, screen } from '@testing-library/react';
import { create, type Font } from 'fontkit';
import { parse } from 'opentype.js';
import { describe, expect, it } from 'vitest';
import { KerningExportNotice } from '../components/KerningExportNotice';
import { compileOpenType } from './compile-font-core';
import type { OutlineMetrics } from './font-outline';
import type { ProjectKerning } from './kerning';
import { interpolateKerningPairs } from './opentype-kerning';
import type { TdGlyph } from './td-outline';
import { ufoFiles, withCoreGlyphs } from './ufo';
import { variablePackageEntries } from './variable-exports';
import { compileVariableFont } from './variable-ttf';

const metrics: OutlineMetrics = {
    unitsPerEm: 1000,
    ascent: 800,
    descent: -200,
    capHeight: 700,
    xHeight: 500,
    lineGap: 0,
    familyName: 'KerningTest',
    capFromOs2: false,
    xFromOs2: false,
};

function makeGlyph(char: string, advance: number, widthDelta = 0): TdGlyph {
    const x1 = 40;
    const x2 = advance - 40 + widthDelta;
    return {
        char,
        advance,
        source: 'construction',
        commands: [
            { command: 'moveTo', args: [x1, 0] },
            { command: 'lineTo', args: [x2, 0] },
            { command: 'lineTo', args: [x2, 700] },
            { command: 'lineTo', args: [x1, 700] },
            { command: 'closePath', args: [] },
        ],
    };
}

const regularGlyphs: TdGlyph[] = [
    makeGlyph('A', 640),
    makeGlyph('V', 620),
    makeGlyph('L', 540),
    makeGlyph('T', 600),
    makeGlyph('o', 520),
    makeGlyph('t', 360),
    makeGlyph('a', 500),
    makeGlyph('l', 280),
];

const boldGlyphs: TdGlyph[] = regularGlyphs.map(g => makeGlyph(g.char, g.advance + 40, 20));
const timestamp = new Date('2026-12-26T00:00:00Z');

function openFontkit(buffer: ArrayBuffer): Font {
    const font = create(new Uint8Array(buffer) as never);
    if ('fonts' in font) throw new Error('Expected a single font');
    return font;
}

function assertValidSfntChecksums(buffer: ArrayBuffer, expectedSfntVersion: number) {
    const bytes = new Uint8Array(buffer);
    const view = new DataView(buffer);
    expect(view.getUint32(0)).toBe(expectedSfntVersion);
    expect(bytes.length % 4).toBe(0);

    let whole = 0;
    for (let off = 0; off < bytes.length; off += 4) {
        whole = (whole + view.getUint32(off)) >>> 0;
    }
    expect(whole).toBe(0xb1b0afba);

    const count = view.getUint16(4);
    const tags: string[] = [];
    for (let i = 0; i < count; i++) {
        const rec = 12 + i * 16;
        const tag = new TextDecoder('ascii').decode(bytes.subarray(rec, rec + 4));
        tags.push(tag);
        const off = view.getUint32(rec + 8);
        const len = view.getUint32(rec + 12);
        expect(off % 4).toBe(0);
        expect(off + len).toBeLessThanOrEqual(bytes.length);
        if (tag === 'head') continue;
        let sum = 0;
        for (let cur = off; cur < off + len; cur += 4) {
            sum = (sum + view.getUint32(cur)) >>> 0;
        }
        expect(sum, `checksum ${tag}`).toBe(view.getUint32(rec + 4));
    }
    expect(tags).toEqual([...tags].sort());
    return tags;
}

/**
 * Measure the exact second-glyph x-position delta (kern ON minus kern OFF) in font units
 * using the independent `fontkit` shaper.
 */
function measureSecondGlyphDelta(font: Font, text: string, pairIndex = 0): number {
    const runOn = font.layout(text, { kern: true });
    const runOff = font.layout(text, { kern: false });
    const xOn = runOn.positions.slice(0, pairIndex + 1).reduce((sum, p) => sum + p.xAdvance, 0);
    const xOff = runOff.positions.slice(0, pairIndex + 1).reduce((sum, p) => sum + p.xAdvance, 0);
    return xOn - xOff;
}

describe('OpenType kerning export and independent shaping verification (4.10)', () => {
    it('4.10a: writes per-master UFO kerning.plist and omits pairs for missing glyphs', () => {
        const kerning: ProjectKerning = {
            regular: [
                { left: 'A', right: 'V', value: -80 },
                { left: 'T', right: 'o', value: -45 },
                { left: 'X', right: 'Y', value: -90 }, // absent glyphs -> must be omitted
            ],
            bold: [
                { left: 'A', right: 'V', value: -40 },
                { left: 'T', right: 'o', value: -20 },
            ],
        };

        const entries = variablePackageEntries({
            metrics,
            masters: { regular: regularGlyphs, bold: boldGlyphs },
            kerning,
            projectFamily: 'Atelier Kern',
            projectStem: 'Atelier-Kern',
            artifactLocale: 'fr',
        });

        const regPlist = entries.find(e => e.name === 'Atelier-Kern-Regular.ufo/kerning.plist');
        const boldPlist = entries.find(e => e.name === 'Atelier-Kern-Bold.ufo/kerning.plist');
        expect(regPlist).toBeDefined();
        expect(boldPlist).toBeDefined();

        expect(regPlist!.text).toContain('<key>A</key>');
        expect(regPlist!.text).toContain('<key>V</key>\n      <integer>-80</integer>');
        expect(regPlist!.text).toContain('<key>T</key>');
        expect(regPlist!.text).toContain('<key>o</key>\n      <integer>-45</integer>');
        expect(regPlist!.text).not.toContain('<key>X</key>');

        expect(boldPlist!.text).toContain('<key>V</key>\n      <integer>-40</integer>');
        expect(boldPlist!.text).toContain('<key>o</key>\n      <integer>-20</integer>');

        // Empty kerning omits kerning.plist cleanly
        const emptyFiles = ufoFiles(
            'Empty.ufo',
            metrics,
            { familyName: 'Empty', styleName: 'Regular', weightClass: 400 },
            withCoreGlyphs(metrics, regularGlyphs),
            []
        );
        expect(emptyFiles.some(f => f.name.endsWith('kerning.plist'))).toBe(false);
    });

    it('4.10b: embeds constant GPOS kerning in Variable TTF and verifies exact shaping on AV, To, VA, and control AL', () => {
        const constantKerning: ProjectKerning = {
            regular: [
                { left: 'A', right: 'V', value: -80 },
                { left: 'T', right: 'o', value: -45 },
            ],
            bold: [
                { left: 'A', right: 'V', value: -80 },
                { left: 'T', right: 'o', value: -45 },
            ],
        };

        const compiled = compileVariableFont({
            metrics,
            familyName: 'KernConstVF',
            regular: regularGlyphs,
            bold: boldGlyphs,
            kerning: constantKerning,
            timestamp,
        });

        const tags = assertValidSfntChecksums(compiled.buffer, 0x00010000);
        expect(tags).toContain('GPOS');
        expect(tags).not.toContain('GDEF'); // constant pairs need no GDEF variation store

        const fk = openFontkit(compiled.buffer);
        for (const wght of [400, 550, 700]) {
            const inst = fk.getVariation({ wght });
            // "AVAL": index 0 = A->V (-80), index 1 = V->A (0), index 2 = A->L (0)
            expect(measureSecondGlyphDelta(inst, 'AVAL', 0), `AV @ ${wght}`).toBe(-80);
            expect(measureSecondGlyphDelta(inst, 'VA', 0), `VA @ ${wght}`).toBe(0);
            expect(measureSecondGlyphDelta(inst, 'AL', 0), `AL @ ${wght}`).toBe(0);
            expect(measureSecondGlyphDelta(inst, 'Total', 0), `To @ ${wght}`).toBe(-45);
        }

        // Cross-check with opentype.js independent parser
        const ot = parse(compiled.buffer);
        const gA = ot.charToGlyph('A');
        const gV = ot.charToGlyph('V');
        const gT = ot.charToGlyph('T');
        const go = ot.charToGlyph('o');
        expect(ot.getKerningValue(gA, gV)).toBe(-80);
        expect(ot.getKerningValue(gV, gA)).toBe(0);
        expect(ot.getKerningValue(gT, go)).toBe(-45);
    });

    it('4.10c: injects valid GPOS kerning into static OTF (OTTO) and interpolated static instance OTF', () => {
        const regularPairs = [
            { left: 'A', right: 'V', value: -80 },
            { left: 'T', right: 'o', value: -45 },
        ];
        const boldPairs = [
            { left: 'A', right: 'V', value: -40 },
            { left: 'T', right: 'o', value: -25 },
        ];

        const otfBuffer = compileOpenType(
            metrics,
            { familyName: 'KernStatic', styleName: 'Regular', weightClass: 400 },
            regularGlyphs,
            regularPairs
        );
        const tags = assertValidSfntChecksums(otfBuffer, 0x4f54544f); // 'OTTO'
        expect(tags).toContain('GPOS');

        const fk = openFontkit(otfBuffer);
        expect(measureSecondGlyphDelta(fk, 'AVAL', 0)).toBe(-80);
        expect(measureSecondGlyphDelta(fk, 'VA', 0)).toBe(0);
        expect(measureSecondGlyphDelta(fk, 'AL', 0)).toBe(0);
        expect(measureSecondGlyphDelta(fk, 'Total', 0)).toBe(-45);

        const ot = parse(otfBuffer);
        expect(ot.getKerningValue(ot.charToGlyph('A'), ot.charToGlyph('V'))).toBe(-80);
        expect(ot.getKerningValue(ot.charToGlyph('V'), ot.charToGlyph('A'))).toBe(0);
        expect(ot.getKerningValue(ot.charToGlyph('T'), ot.charToGlyph('o'))).toBe(-45);

        // Interpolated static OTF at wght 550 (mix = 0.5): AV = -60, To = -35
        const midPairs = interpolateKerningPairs(regularPairs, boldPairs, 0.5);
        const midOtf = compileOpenType(
            metrics,
            { familyName: 'KernStatic', styleName: 'wght550', weightClass: 550 },
            regularGlyphs,
            midPairs
        );
        assertValidSfntChecksums(midOtf, 0x4f54544f);
        const fkMid = openFontkit(midOtf);
        expect(measureSecondGlyphDelta(fkMid, 'AVAL', 0)).toBe(-60);
        expect(measureSecondGlyphDelta(fkMid, 'Total', 0)).toBe(-35);
    });

    it('4.10d: embeds variable GPOS + GDEF ItemVariationStore in Variable TTF and interpolates kerning at wght 400, 550, and 700', () => {
        const varyingKerning: ProjectKerning = {
            regular: [
                { left: 'A', right: 'V', value: -80 },
                { left: 'T', right: 'o', value: -50 },
                { left: 'L', right: 'T', value: -10 }, // constant across both masters
            ],
            bold: [
                { left: 'A', right: 'V', value: -40 },
                { left: 'T', right: 'o', value: -20 },
                { left: 'L', right: 'T', value: -10 },
            ],
        };

        const compiled = compileVariableFont({
            metrics,
            familyName: 'KernVarVF',
            regular: regularGlyphs,
            bold: boldGlyphs,
            kerning: varyingKerning,
            timestamp,
        });

        const tags = assertValidSfntChecksums(compiled.buffer, 0x00010000);
        expect(tags).toContain('GPOS');
        expect(tags).toContain('GDEF');

        const fk = openFontkit(compiled.buffer);
        const w400 = fk.getVariation({ wght: 400 });
        const w550 = fk.getVariation({ wght: 550 });
        const w700 = fk.getVariation({ wght: 700 });

        // AV varies: 400 -> -80, 550 -> -60, 700 -> -40
        expect(measureSecondGlyphDelta(w400, 'AVAL', 0)).toBe(-80);
        expect(measureSecondGlyphDelta(w550, 'AVAL', 0)).toBe(-60);
        expect(measureSecondGlyphDelta(w700, 'AVAL', 0)).toBe(-40);

        // To varies: 400 -> -50, 550 -> -35, 700 -> -20
        expect(measureSecondGlyphDelta(w400, 'Total', 0)).toBe(-50);
        expect(measureSecondGlyphDelta(w550, 'Total', 0)).toBe(-35);
        expect(measureSecondGlyphDelta(w700, 'Total', 0)).toBe(-20);

        // Constant pair LT stays -10 across all weights
        expect(measureSecondGlyphDelta(w400, 'LT', 0)).toBe(-10);
        expect(measureSecondGlyphDelta(w550, 'LT', 0)).toBe(-10);
        expect(measureSecondGlyphDelta(w700, 'LT', 0)).toBe(-10);

        // Reverse VA and control AL remain 0 across all weights
        for (const inst of [w400, w550, w700]) {
            expect(measureSecondGlyphDelta(inst, 'VA', 0)).toBe(0);
            expect(measureSecondGlyphDelta(inst, 'AL', 0)).toBe(0);
        }
    });

    it('reports per-format kerning coverage and omitted pairs before download in KerningExportNotice', () => {
        const kerning: ProjectKerning = {
            regular: [
                { left: 'A', right: 'V', value: -80 },
                { left: 'X', right: 'Y', value: -30 },
            ],
            bold: [{ left: 'A', right: 'V', value: -40 }],
        };

        render(
            <KerningExportNotice
                kerning={kerning}
                regularGlyphs={regularGlyphs}
                boldGlyphs={boldGlyphs}
                context="variable"
                wght={550}
            />
        );

        expect(screen.getByText(/1 paire\(s\) Regular, 1 paire\(s\) Bold/i)).toBeInTheDocument();
        expect(screen.getByText(/GDEF ItemVariationStore/i)).toBeInTheDocument();
        expect(screen.getByText(/wght 550/i)).toBeInTheDocument();
        expect(screen.getByText(/Omises : 1 paire\(s\)/i)).toBeInTheDocument();
    });
});
