import { describe, expect, it } from 'vitest';
import { checklistText, seanceText } from '../data/seance';
import { FACES } from '../data/library';
import { ordreFor } from '../data/td-ordre';
import { figmaPageReadme, type FigmaPage } from '../lib/figma-page';
import { fontmakePython, fontmakeReadme } from '../lib/ufo';
import { workshopHumanArtifactFiles } from '../lib/workshop-artifacts';

const face = FACES[0];
const ordre = ordreFor(face);
const orderCopy = {
    why: ordre.start.map(step => `Why ${step.char}`),
    derive: 'Derive the remaining forms.',
    wordNote: 'Use this word as the family proof.',
};

const page: FigmaPage = {
    format: 'atelier-td-figma-v1',
    familyName: 'Test Family',
    faceId: 'garamond',
    upm: 1000,
    ascent: 800,
    descent: -200,
    capHeight: 700,
    xHeight: 500,
    grid: { unit: 50, overshoot: 12 },
    groups: [],
};

describe('downloaded artifact locale', () => {
    it('generates the workshop session and checklist in English', () => {
        const session = seanceText(face, ordre, {
            locale: 'en',
            faceName: 'Garamond',
            substituteNote: 'English substitute note.',
            orderCopy,
        });

        expect(session).toContain('Suggested duration: 3 hours');
        expect(session).toContain('English substitute note.');
        expect(session).toContain('Derive the remaining forms.');
        expect(session).not.toContain('Durée indicative');
        expect(checklistText(ordre, 'en')).toContain('Workshop checklist');
    });

    it('generates the Figma and fontmake readmes in English', () => {
        const readme = figmaPageReadme(page, ordre, {
            locale: 'en',
            orderCopy,
        });

        expect(readme).toContain('French character set');
        expect(readme).toContain('Begin in this order');
        expect(fontmakeReadme('en')).toContain('Pipeline');
        expect(fontmakePython('en')).toContain('fontmake is not installed');
        expect(fontmakePython('en')).not.toContain('Pas de Atelier.designspace');
    });

    it('builds a deterministic bilingual set of human documents', () => {
        const files = workshopHumanArtifactFiles(face, ordre, page, 'bilingual', locale => ({
            locale,
            faceName: locale === 'en' ? 'English face' : 'Face française',
            substituteNote:
                locale === 'en' ? 'English substitute note.' : 'Note de substitut française.',
            orderCopy,
        }));

        expect(files.map(file => file.name)).toEqual([
            'SEANCE-FR.txt',
            'CHECKLIST-FR.txt',
            'LIRE-FR.txt',
            'SESSION-EN.txt',
            'CHECKLIST-EN.txt',
            'READ-ME-EN.txt',
        ]);
        expect(files.find(file => file.name === 'SEANCE-FR.txt')?.text).toContain(
            'Durée indicative'
        );
        expect(files.find(file => file.name === 'SESSION-EN.txt')?.text).toContain(
            'Suggested duration'
        );
    });
});
