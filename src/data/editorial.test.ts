import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { create, type Font } from 'fontkit';
import { describe, expect, it } from 'vitest';
import { applyRule, LANGUES, QUOTES, RULES, toHtmlSource } from './composition';
import { ITALIQUE } from './italique';
import { FACES } from './library';
import { NEURAL_COPY, NEURAL_STAGE } from './neural';
import { TD_ORDRE } from './td-ordre';
import { VARIABLE_COPY } from './variable-font';
import { ERAS } from './writing';

describe('contenus pédagogiques vérifiés', () => {
    it('présente la Caroline comme une écriture livresque sans inventer l’origine du a', () => {
        const caroline = ERAS.find(era => era.id === 'caroline');

        expect(caroline?.honesty).toContain('écriture livresque');
        expect(caroline?.body).toContain('Corbie');
        expect(caroline?.body).toContain('Tours');
        expect(caroline?.body).not.toContain('Le a à deux étages naît ici');
    });

    it('sépare Subiaco, Jenson et le travail de Griffo pour Alde', () => {
        const humaniste = ERAS.find(era => era.id === 'humaniste');
        const jenson = FACES.find(face => face.id === 'jenson');

        expect(humaniste?.body).toContain('Sweynheym et Pannartz');
        expect(humaniste?.body).toContain('Jenson');
        expect(jenson?.anecdote).not.toContain('Le premier romain');
        expect(ITALIQUE.jenson.wordNote).toContain('Griffo grave pour Alde');
    });

    it('attribue et nuance correctement les repères historiques sensibles', () => {
        const baskerville = FACES.find(face => face.id === 'baskerville');
        const times = FACES.find(face => face.id === 'times');

        expect(baskerville?.anecdote).toContain('Whatman');
        expect(baskerville?.anecdote).not.toContain('invente aussi le papier vélin');
        expect(times?.model).toContain('Victor Lardent');
        expect(ITALIQUE.gill.word).not.toBe('Underground');
        expect(TD_ORDRE.gill.wordNote).not.toContain('le métro londonien');
    });

    it('nomme explicitement les conventions de composition', () => {
        const espagnol = LANGUES.find(langue => langue.id === 'es');
        const allemand = LANGUES.find(langue => langue.id === 'de');
        const milliers = RULES.find(rule => rule.id === 'mille');

        expect(espagnol?.line).not.toContain('1.234');
        expect(allemand?.body).toContain('En Suisse, «Text»');
        expect(milliers?.note).not.toContain('c’est l’anglais');
    });

    it('conserve le o supérieur, le blanc insécable et les deux niveaux de citation dans le HTML à copier', () => {
        const rule = RULES.find(item => item.id === 'numero')!;
        for (const style of ['in', 'numerique'] as const) {
            const sample = applyRule(rule, style);
            expect(sample).toMatch(/^nº[\u00a0\u202f]12$/u);
            expect(toHtmlSource(sample)).toMatch(/^<p>nº(?:&nbsp;|&#8239;)12<\/p>$/);
        }
        const french = QUOTES.find(item => item.id === 'fr')!;
        expect(toHtmlSource(french.sample)).toContain(
            '&laquo;&#8239;Elle dit &ldquo;oui&rdquo;&#8239;&raquo;'
        );
    });

    it('montre le f redessiné de Courier Prime à chasse constante', () => {
        const require = createRequire(import.meta.url);
        const loadCut = (style: 'normal' | 'italic') =>
            create(
                readFileSync(
                    require.resolve(
                        `@fontsource/courier-prime/files/courier-prime-latin-400-${style}.woff2`
                    )
                )
            ) as Font;
        const roman = loadCut('normal');
        const italic = loadCut('italic');
        const f = 'f'.codePointAt(0)!;
        expect(ITALIQUE.courier.kind).toBe('italic');
        expect(roman.glyphForCodePoint(f).bbox.minY).toBe(0);
        expect(italic.glyphForCodePoint(f).bbox.minY).toBeLessThan(0);
        const advance = roman.glyphForCodePoint(f).advanceWidth;
        for (const char of ITALIQUE.courier.word) {
            expect(italic.glyphForCodePoint(char.codePointAt(0)!).advanceWidth).toBe(advance);
        }
    });

    it('évite les conclusions juridiques non démontrées sur l’IA', () => {
        expect(NEURAL_COPY.glyphe).not.toContain('donc pas d’OFL');
        expect(NEURAL_STAGE.glyphe.note).not.toContain('Google Fonts demande de déclarer l’IA');
    });

    it('décrit le Bold comme un second master compatible', () => {
        expect(VARIABLE_COPY.masters).toContain('second master compatible');
        expect(VARIABLE_COPY.masters).not.toContain('ce n’est pas un second dessin');
    });
});
