import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FACES } from '../data/library';
import { i18n } from '../i18n/config';
import { AnatomyRoom } from './AnatomyRoom';
import { ClassificationRoom } from './ClassificationRoom';
import { DuctusRoom } from './DuctusRoom';
import { MachineRoom } from './MachineRoom';
import { WritingRoom } from './WritingRoom';

vi.mock('../lib/font-outline', async importOriginal => {
    const actual = await importOriginal<typeof import('../lib/font-outline')>();
    return {
        ...actual,
        useFaceOutline: () => ({ status: 'loading' as const }),
    };
});

describe('rooms 01–05 in English', () => {
    it('translates the Ductus explanation and controls', async () => {
        await i18n.changeLanguage('en');
        render(<DuctusRoom face={FACES[0]} />);

        expect(screen.getByRole('heading', { name: 'The hand before metal type' })).toBeVisible();
        expect(screen.getAllByText('Broad nib').length).toBeGreaterThan(0);
        expect(screen.getByLabelText('Nib angle')).toBeVisible();
        expect(screen.getByText(/Ductus is the order and direction of strokes/)).toBeVisible();
    });

    it('translates the Writing timeline and its Caroline source', async () => {
        await i18n.changeLanguage('en');
        render(<WritingRoom face={FACES[0]} />);

        expect(screen.getByRole('heading', { name: 'From stone to roman type' })).toBeVisible();
        fireEvent.click(screen.getByRole('button', { name: /Carolingian minuscule/ }));

        expect(screen.getByText(/Early examples appear at Corbie/)).toBeVisible();
        expect(
            screen.getByRole('link', { name: /Carolingian cultural renaissance/ })
        ).toBeVisible();
        expect(
            screen.getByLabelText('Documentary landmarks for Carolingian minuscule')
        ).toBeVisible();
    });

    it('translates Anatomy terms, definitions and glyph controls', async () => {
        await i18n.changeLanguage('en');
        render(<AnatomyRoom face={FACES[0]} />);

        expect(screen.getByRole('heading', { name: 'Naming the parts' })).toBeVisible();
        expect(screen.getByText(/The main, usually vertical stroke/)).toBeVisible();
        expect(screen.getByRole('radio', { name: /^Canonical example/ })).toBeVisible();
        expect(screen.getByRole('navigation', { name: 'Letter parts' })).toBeVisible();
    });

    it('translates Classification and its interactive drill', async () => {
        await i18n.changeLanguage('en');
        render(<ClassificationRoom face={FACES[0]} />);

        expect(screen.getByRole('heading', { name: 'Vox, without naivety' })).toBeVisible();
        expect(screen.getByText(/ATypI used the system and retired it in 2021/)).toBeVisible();

        fireEvent.click(screen.getByRole('button', { name: 'Exercise: classify 6 letters' }));
        expect(screen.getByText('Which Vox class is intended?')).toBeVisible();
        expect(screen.getByRole('button', { name: 'Humanist' })).toBeVisible();
        for (const name of [
            'Garalde',
            'Didone',
            'Geometric sans',
            'Grotesque sans',
            'Neo-grotesque sans',
        ]) {
            fireEvent.click(screen.getByRole('button', { name }));
            fireEvent.click(screen.getByRole('button', { name: 'Next letter' }));
        }
        expect(screen.queryByText(/Courier’s slab serifs/)).toBeNull();
        fireEvent.click(screen.getByRole('button', { name: 'Slab serif' }));
        expect(screen.getByText(/Courier’s slab serifs/)).toBeVisible();
        fireEvent.click(screen.getByRole('button', { name: 'Show score' }));
        expect(screen.getByRole('heading', { name: '6 / 6' })).toBeVisible();
    });

    it('translates Machine controls and teaching copy', async () => {
        await i18n.changeLanguage('en');
        render(<MachineRoom face={FACES[0]} />);

        expect(
            screen.getByRole('heading', { name: 'The carriage advances one unit' })
        ).toBeVisible();
        expect(screen.getByLabelText('Type')).toBeVisible();
        expect(screen.getByText(/Every character pays the same rent/)).toBeVisible();
        expect(screen.getByText('Fixed pitch')).toBeVisible();
    });
});
