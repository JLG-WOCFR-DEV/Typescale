import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { FACES } from '../data/library';
import { i18n } from '../i18n/config';
import type { LoadedFace } from '../lib/font-outline';
import {
    getWorkspaceSnapshot,
    MAX_TEXT_SETTING_LENGTH,
    resetWorkspaceStoreForTests,
    setProjectSettings,
} from '../lib/project-workspace';
import { CompositionExercises } from './CompositionExercises';

const fixture = vi.hoisted(() => ({ downloadBlob: vi.fn() }));

vi.mock('../lib/zip-store', async importOriginal => ({
    ...(await importOriginal<typeof import('../lib/zip-store')>()),
    downloadBlob: fixture.downloadBlob,
}));

const glyph = {
    char: 'A',
    d: 'M 0 0 L 500 0 L 250 700 Z',
    commands: [],
    contours: [],
    advanceWidth: 520,
    bbox: { minX: 0, minY: 0, maxX: 500, maxY: 700 },
    leftBearing: 0,
    rightBearing: 20,
};

const ready: LoadedFace = {
    metrics: {
        unitsPerEm: 1000,
        ascent: 800,
        descent: -200,
        capHeight: 700,
        xHeight: 500,
        lineGap: 0,
        familyName: 'Fixture',
        capFromOs2: true,
        xFromOs2: true,
    },
    sheet: {
        type: 'WOFF2',
        familyName: 'Fixture',
        postscriptName: 'Fixture-Regular',
        unitsPerEm: 1000,
        numGlyphs: 100,
        features: ['kern'],
        axes: [],
        outline: 'cubic',
    },
    glyph: char => ({ ...glyph, char }),
    hasGlyph: () => true,
    advance: () => glyph.advanceWidth,
    layout: (text, options = {}) => ({
        glyphs: [...text].map((char, index) => ({
            char,
            x: index * glyph.advanceWidth,
            advance: glyph.advanceWidth,
            xOffset: 0,
            outline: { ...glyph, char },
        })),
        width: [...text].length * glyph.advanceWidth,
        kern: options.kern ?? false,
    }),
};

describe('CompositionExercises', () => {
    beforeEach(async () => {
        localStorage.clear();
        resetWorkspaceStoreForTests();
        fixture.downloadBlob.mockClear();
        await i18n.changeLanguage('fr');
    });

    it('persists the selected exercise, parameter and student observation', () => {
        render(<CompositionExercises face={FACES[0]} ready={ready} />);

        fireEvent.change(screen.getByLabelText('Exercice de composition'), {
            target: { value: 'reading' },
        });
        fireEvent.change(screen.getByLabelText('Corps du panneau B'), {
            target: { value: '24' },
        });
        fireEvent.change(screen.getByLabelText('Votre constat'), {
            target: { value: 'Le corps 24 augmente le nombre de lignes.' },
        });

        const workspace = getWorkspaceSnapshot().workspace;
        const project = workspace.projects.find(
            item => item.id === workspace.activeByFace[FACES[0].id]
        );
        expect(project?.settings).toMatchObject({
            'composition.exercise': 'reading',
            'composition.exercise.reading.size': 24,
            'composition.exercise.reading.observation': 'Le corps 24 augmente le nombre de lignes.',
        });
    });

    it('limits every exercise observation and keeps a visible character count', () => {
        render(<CompositionExercises face={FACES[0]} ready={ready} />);
        for (const exercise of ['microtype', 'features', 'paragraph', 'page', 'reading']) {
            fireEvent.change(screen.getByLabelText('Exercice de composition'), {
                target: { value: exercise },
            });
            const field = screen.getByLabelText('Votre constat');
            expect(field).toHaveAttribute('maxlength', String(MAX_TEXT_SETTING_LENGTH));
            fireEvent.change(field, { target: { value: 'a'.repeat(MAX_TEXT_SETTING_LENGTH) } });
            expect(screen.getByText('20000 / 20000 caractères')).toBeVisible();
            fireEvent.change(field, { target: { value: 'b'.repeat(MAX_TEXT_SETTING_LENGTH + 1) } });
            expect(field).toHaveValue('a'.repeat(MAX_TEXT_SETTING_LENGTH));
        }
    });

    it('reports an unavailable OpenType feature without claiming rendered success', () => {
        render(<CompositionExercises face={FACES[0]} ready={ready} />);
        fireEvent.change(screen.getByLabelText('Exercice de composition'), {
            target: { value: 'features' },
        });
        fireEvent.change(screen.getByLabelText('Feature demandée'), {
            target: { value: 'smcp' },
        });

        expect(screen.getByRole('status')).toHaveTextContent(
            'Feature smcp non annoncée dans ce fichier'
        );
        expect(screen.getByRole('status')).toHaveTextContent('sans simuler le résultat');
    });

    it('normalizes invalid stored state when the section mounts', () => {
        setProjectSettings(FACES[0].id, {
            'composition.exercise': 'invalid',
            'composition.exercise.reading.size': 13,
        });
        render(<CompositionExercises face={FACES[0]} ready={ready} />);

        expect(screen.getByLabelText('Exercice de composition')).toHaveValue('microtype');
        fireEvent.change(screen.getByLabelText('Exercice de composition'), {
            target: { value: 'reading' },
        });
        expect(screen.getByLabelText('Corps du panneau B')).toHaveValue('16');
    });

    it('exports the current comparison and observation as JSON without a font', async () => {
        render(<CompositionExercises face={FACES[0]} ready={ready} />);
        fireEvent.change(screen.getByLabelText('Votre constat'), {
            target: { value: 'Les espaces insécables gardent les signes ensemble.' },
        });
        fireEvent.click(screen.getByRole('button', { name: 'Exporter JSON' }));

        expect(fixture.downloadBlob).toHaveBeenCalledOnce();
        const [blob, filename] = fixture.downloadBlob.mock.calls[0] as [Blob, string];
        expect(filename).toBe('atelier-composition-microtype.json');
        const artifact = JSON.parse(await blob.text()) as Record<string, unknown>;
        expect(artifact).toMatchObject({
            exerciseId: 'microtype',
            observation: 'Les espaces insécables gardent les signes ensemble.',
            includesFontFiles: false,
        });
    });
});
