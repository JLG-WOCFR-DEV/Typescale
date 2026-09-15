import { describe, expect, it } from 'vitest';
import type { OutlineMetrics } from './font-outline';
import { ingestFonteText, splitFonteImportWarning } from './fonte-ingest';
import type { PortableAtelierProject } from './project-workspace';

const metrics: OutlineMetrics = {
    unitsPerEm: 1000,
    ascent: 800,
    descent: -200,
    capHeight: 700,
    xHeight: 500,
    lineGap: 0,
    familyName: 'Course',
    capFromOs2: true,
    xFromOs2: true,
};

const project: PortableAtelierProject = {
    format: 'atelier-project-v1',
    sourceFaceId: 'garamond',
    familyName: 'Essai',
    glyphs: [
        {
            char: 'n',
            advance: 600,
            commands: [{ command: 'moveTo', args: [0, 0] }],
            source: 'figma',
        },
    ],
    bold: [],
    settings: {},
    revisions: [],
};

describe('ingestFonteText', () => {
    it('refuse le kit Figma nu', () => {
        expect(
            ingestFonteText({
                text: '{ "format": "atelier-td-figma-v1" }',
                faceId: 'garamond',
                char: 'n',
                metrics,
                courseAdvance: 500,
            })
        ).toEqual({ type: 'empty-figma' });
    });

    it('refuse un projet d’une autre face sans l’importer', () => {
        expect(
            ingestFonteText({
                text: JSON.stringify({ ...project, sourceFaceId: 'didot' }),
                faceId: 'garamond',
                char: 'n',
                metrics,
                courseAdvance: 500,
            })
        ).toEqual({ type: 'face-mismatch', sourceFaceId: 'didot' });
    });

    it('importe un projet portable de la face courante', () => {
        expect(
            ingestFonteText({
                text: JSON.stringify(project),
                faceId: 'garamond',
                char: 'o',
                metrics,
                courseAdvance: 500,
            })
        ).toMatchObject({ type: 'project', firstChar: 'n', project: { familyName: 'Essai' } });
    });

    it('n’essaie pas un SVG tant que les métriques manquent', () => {
        expect(
            ingestFonteText({
                text: '<svg><path d="M0 0 L10 0 L10 10 Z" fill="black"/></svg>',
                faceId: 'garamond',
                char: 'n',
                metrics: null,
                courseAdvance: null,
            })
        ).toBeNull();
    });

    it('importe un SVG rempli comme glyphe Figma', () => {
        expect(
            ingestFonteText({
                text: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><path d="M 10 10 L 80 10 L 80 90 L 10 90 Z" fill="#000"/></svg>',
                faceId: 'garamond',
                char: 'n',
                metrics,
                courseAdvance: 520,
            })
        ).toEqual(
            expect.objectContaining({
                type: 'svg',
                glyph: expect.objectContaining({
                    char: 'n',
                    advance: 520,
                    source: 'figma',
                    commands: expect.any(Array),
                }),
            })
        );
    });
});

describe('splitFonteImportWarning', () => {
    it('conserve le préfixe de glyphe et identifie le message canonique', () => {
        expect(splitFonteImportWarning('n regular : SVG illisible.')).toEqual({
            prefix: 'n regular : ',
            raw: 'SVG illisible.',
            id: 'svgUnreadable',
        });
    });

    it('laisse intact un message inconnu', () => {
        expect(splitFonteImportWarning('Autre chose')).toEqual({
            prefix: '',
            raw: 'Autre chose',
            id: undefined,
        });
    });
});
