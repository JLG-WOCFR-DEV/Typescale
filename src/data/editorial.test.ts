import { describe, expect, it } from 'vitest';
import { LANGUES, RULES } from './composition';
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

    it('évite les conclusions juridiques non démontrées sur l’IA', () => {
        expect(NEURAL_COPY.glyphe).not.toContain('donc pas d’OFL');
        expect(NEURAL_STAGE.glyphe.note).not.toContain('Google Fonts demande de déclarer l’IA');
    });

    it('décrit le Bold comme un second master compatible', () => {
        expect(VARIABLE_COPY.masters).toContain('second master compatible');
        expect(VARIABLE_COPY.masters).not.toContain('ce n’est pas un second dessin');
    });
});
