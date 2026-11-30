import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { liveFontFaceCss } from './webfont-face';

const SRC = resolve(dirname(fileURLToPath(import.meta.url)), '..');

describe('liveFontFaceCss', () => {
    it('annonce swap pour une URL blob et une data URL', () => {
        expect(liveFontFaceCss('Atelier TD Live', 'blob:proof')).toBe(
            "@font-face{font-family:'Atelier TD Live';src:url('blob:proof');font-display:swap;}"
        );
        expect(liveFontFaceCss('Épreuve Live', 'data:font/ttf;base64,AAA')).toBe(
            "@font-face{font-family:'Épreuve Live';src:url(data:font/ttf;base64,AAA);font-display:swap;}"
        );
    });

    it('interdit une @font-face live sans font-display dans les salles d’épreuve', () => {
        for (const file of ['FonteRoom.tsx', 'EpreuveRoom.tsx']) {
            const source = readFileSync(join(SRC, 'rooms', file), 'utf8');
            const faces = source.match(/@font-face\{[^}]+\}/g) ?? [];
            expect(faces, file).toEqual([]);
            expect(source).toContain('liveFontFaceCss(');
        }
    });

    it('charge la fonte variable par l’API FontFace, sans règle @font-face', () => {
        // The family is swapped only once loaded, so the proof never waits on it.
        const stage = readFileSync(join(SRC, 'rooms', 'VariableStages.tsx'), 'utf8');
        expect(stage).not.toContain('@font-face');
        const hook = readFileSync(join(SRC, 'lib', 'use-variable-face.ts'), 'utf8');
        expect(hook).toContain('new FontFace(');
        expect(hook).toContain('document.fonts.add(');
    });
});
