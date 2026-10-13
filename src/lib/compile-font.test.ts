import { create } from 'fontkit';
import { describe, expect, it } from 'vitest';
import { compileOpenType } from './compile-font-core';
import type { OutlineMetrics } from './font-outline';

const metrics: OutlineMetrics = {
    unitsPerEm: 1000,
    ascent: 800,
    descent: -200,
    capHeight: 700,
    xHeight: 500,
    lineGap: 0,
    familyName: 'Test',
    capFromOs2: false,
    xFromOs2: false,
};

describe('compiled font names', () => {
    it.each(['Épreuve & école', 'Projet [test] / 100%', '漢字', 'A'.repeat(200)])(
        'preserves the family name but emits a portable PostScript name: %s',
        familyName => {
            const buffer = compileOpenType(
                metrics,
                { familyName, styleName: 'Regular', weightClass: 400 },
                []
            );
            expect(new TextDecoder('ascii').decode(buffer.slice(0, 4))).toBe('OTTO');
            const font = create(new Uint8Array(buffer) as never);
            if ('fonts' in font) throw new Error('Expected a single font');
            expect(font.familyName).toBe(familyName);
            expect(font.postscriptName).toMatch(/^[A-Za-z0-9-]{1,63}$/);
            expect(font.postscriptName).toMatch(/-Regular$/);
        }
    );
});
