import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const SRC = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CSS = readFileSync(join(SRC, 'index.css'), 'utf8');

function filesBelow(directory: string): string[] {
    return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
        const path = join(directory, entry.name);
        return entry.isDirectory() ? filesBelow(path) : [path];
    });
}

function cssHex(variable: string): string {
    const value = CSS.match(new RegExp(`${variable}:\\s*(#[0-9a-f]{6})`, 'i'))?.[1];
    if (!value) throw new Error(`Jeton CSS introuvable : ${variable}`);
    return value;
}

function luminance(hex: string): number {
    const channels = hex
        .slice(1)
        .match(/.{2}/g)!
        .map(value => Number.parseInt(value, 16) / 255)
        .map(value => (value <= 0.04045 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4)));
    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrast(a: string, b: string): number {
    const [bright, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (bright + 0.05) / (dark + 0.05);
}

describe('échelle typographique de l’interface', () => {
    it('emploie des jetons en rem plutôt que des tailles de texte arbitraires en pixels', () => {
        const offenders = filesBelow(SRC)
            .filter(path => path.endsWith('.tsx'))
            .filter(path => /text-\[\d+px\]/.test(readFileSync(path, 'utf8')));

        expect(CSS).toMatch(/body\s*\{[\s\S]*font-size:\s*1rem/);
        expect(offenders).toEqual([]);
    });

    it('conserve les champs de saisie mobiles à 16 px pour éviter le zoom au focus', () => {
        expect(CSS).toMatch(
            /@media \(max-width: 47\.999rem\)[\s\S]*input:not\(\[type='range'\]\)[\s\S]*select,[\s\S]*textarea[\s\S]*font-size:\s*var\(--text-ui-input\)/
        );
        expect(CSS).toMatch(/--text-ui-input:\s*1rem/);
    });

    it('garde les deux couleurs atténuées au contraste AA pour du texte normal', () => {
        expect(
            contrast(cssHex('--color-ink-muted'), cssHex('--color-paper'))
        ).toBeGreaterThanOrEqual(4.5);
        expect(
            contrast(cssHex('--color-paper-soft'), cssHex('--color-ink'))
        ).toBeGreaterThanOrEqual(4.5);
        expect(
            contrast(cssHex('--color-proof-text'), cssHex('--color-paper-2'))
        ).toBeGreaterThanOrEqual(4.5);
    });

    it('keeps the same contrast floor in the dark theme', () => {
        const dark = CSS.match(
            /@media \(prefers-color-scheme: dark\)\s*\{\s*:root\s*\{([\s\S]*?)\}\s*\}/
        )?.[1];
        if (!dark) throw new Error('Thème sombre introuvable');
        const token = (variable: string) => {
            const value = dark.match(new RegExp(`${variable}:\\s*(#[0-9a-f]{6})`, 'i'))?.[1];
            if (!value) throw new Error(`Jeton sombre introuvable : ${variable}`);
            return value;
        };
        expect(contrast(token('--color-ink-muted'), token('--color-paper'))).toBeGreaterThanOrEqual(
            4.5
        );
        expect(contrast(token('--color-paper-soft'), token('--color-ink'))).toBeGreaterThanOrEqual(
            4.5
        );
        expect(
            contrast(token('--color-proof-text'), token('--color-paper-2'))
        ).toBeGreaterThanOrEqual(4.5);
    });

    it('does not fade inactive chrome text with CSS opacity', () => {
        const allow = new Set([
            join(SRC, 'rooms/DuctusRoom.tsx'),
            join(SRC, 'rooms/EpreuveRoom.tsx'),
        ]);
        const faded = filesBelow(SRC)
            .filter(path => path.endsWith('.tsx'))
            .filter(path => !allow.has(path))
            .filter(path => {
                const source = readFileSync(path, 'utf8');
                return /opacity:\s*(?:on|active|selected)\s*\?\s*1/.test(source);
            })
            .map(path => path.slice(SRC.length + 1));

        expect(faded).toEqual([]);
    });

    it('keeps focus and selection visible in the system palette', () => {
        const forced = CSS.slice(CSS.lastIndexOf('@media (forced-colors: active)'));
        expect(forced).toMatch(/border: 1px solid ButtonText/);
        expect(forced).toMatch(/aria-checked='true'[\s\S]+text-decoration: underline/);
        expect(forced).toMatch(/:focus-visible[\s\S]+outline: 3px solid Highlight/);
    });
});
