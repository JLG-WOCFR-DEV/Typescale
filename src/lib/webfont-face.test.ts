import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { liveFontFaceCss } from './webfont-face';

const SRC = resolve(dirname(fileURLToPath(import.meta.url)), '..');

describe('liveFontFaceCss', () => {
    it('annonce swap pour une URL blob et une data URL', () => {
        expect(liveFontFaceCss('Atelier TD Live', 'blob:proof')).toBe(
            "@font-face{font-family:'Atelier TD Live';src:url('blob:proof') format('truetype');font-display:swap;}"
        );
        expect(liveFontFaceCss('Épreuve Live', 'data:font/ttf;base64,AAA')).toBe(
            "@font-face{font-family:'Épreuve Live';src:url(data:font/ttf;base64,AAA) format('truetype');font-display:swap;}"
        );
    });

    it('interdit une @font-face live sans font-display dans les salles d’épreuve', () => {
        for (const file of ['FonteRoom.tsx', 'VariableStages.tsx', 'EpreuveRoom.tsx']) {
            const source = readFileSync(join(SRC, 'rooms', file), 'utf8');
            const faces = source.match(/@font-face\{[^}]+\}/g) ?? [];
            expect(faces, file).toEqual([]);
            expect(source).toContain('liveFontFaceCss(');
        }
    });
});
