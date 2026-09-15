import { describe, expect, it } from 'vitest';
import type { OutlineMetrics } from './font-outline';
import type { TdGlyph } from './td-outline';
import { designspaceXml, fontmakePython, fontmakeReadme, ufoFiles } from './ufo';
import { zipStore } from './zip-store';

const metrics: OutlineMetrics = {
    unitsPerEm: 1000,
    ascent: 800,
    descent: -200,
    capHeight: 700,
    xHeight: 500,
    lineGap: 0,
    familyName: 'Test',
    capFromOs2: true,
    xFromOs2: true,
};

const glyphs: TdGlyph[] = ['a', 'A', ':', '?'].map(char => ({
    char,
    advance: 500,
    commands: [],
    source: 'figma',
}));

describe('UFO export', () => {
    it('creates portable, case-insensitively unique GLIF filenames', () => {
        const names = ufoFiles(
            'Atelier-Regular.ufo',
            metrics,
            { familyName: 'Atelier', styleName: 'Regular', weightClass: 400 },
            glyphs
        )
            .map(file => file.name.split('/').at(-1) ?? '')
            .filter(name => name.endsWith('.glif'));

        expect(new Set(names.map(name => name.toLocaleLowerCase('en-US'))).size).toBe(names.length);
        expect(names.every(name => !/[<>:"/\\|?*]/.test(name))).toBe(true);
    });

    it('rejects traversal paths before creating a ZIP', () => {
        expect(() => zipStore([{ name: '../escape.txt', text: 'no' }])).toThrow(
            /Chemin ZIP non portable/
        );
    });

    it('propagates a safe project stem and escapes the family name', () => {
        const xml = designspaceXml('Caroline & "Fils"', '../Caroline Fils');
        const python = fontmakePython('fr', '../Caroline Fils');
        const readme = fontmakeReadme('en', '../Caroline Fils');

        expect(xml).toContain('Caroline-Fils-Regular.ufo');
        expect(xml).toContain('Caroline-Fils-Bold.ttf');
        expect(xml).toContain('familyname="Caroline &amp; &quot;Fils&quot;"');
        expect(xml).not.toContain('../');
        expect(python).toContain('Caroline-Fils.designspace');
        expect(python).toContain('Caroline-Fils-VF.ttf');
        expect(readme).toContain('Caroline-Fils-Regular.ufo');
    });
});
