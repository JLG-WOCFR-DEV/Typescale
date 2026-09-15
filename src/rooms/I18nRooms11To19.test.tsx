import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FACES } from '../data/library';
import { i18n } from '../i18n/config';
import { ApprocheRoom } from './ApprocheRoom';
import { EpreuveRoom } from './EpreuveRoom';
import { FigmaRoom } from './FigmaRoom';
import { ItaliqueRoom } from './ItaliqueRoom';
import { NeuralRoom } from './NeuralRoom';
import { OptiqueRoom } from './OptiqueRoom';
import { VariableFontRoom } from './VariableFontRoom';

vi.mock('../lib/font-outline', async importOriginal => {
    const actual = await importOriginal<typeof import('../lib/font-outline')>();
    return {
        ...actual,
        useFaceOutline: () => ({ status: 'loading' as const }),
    };
});

describe('rooms 11 and 13–19 in English', () => {
    it('translates the Figma workshop surface', async () => {
        await i18n.changeLanguage('en');
        render(<FigmaRoom face={FACES[0]} />);

        expect(screen.getByRole('heading', { name: 'Where to begin' })).toBeVisible();
        expect(screen.getByText('Reading font file…')).toBeVisible();
        fireEvent.click(screen.getByRole('button', { name: /Layers/ }));
        expect(screen.getByText(/Begin with the reference letters in Regular/)).toBeVisible();
        const localePicker = screen.getByRole('combobox', {
            name: 'Document language',
        });
        expect(localePicker).toHaveValue('en');
        fireEvent.change(localePicker, { target: { value: 'bilingual' } });
        expect(localePicker).toHaveValue('bilingual');
    });

    it('translates Variable masters and controls', async () => {
        await i18n.changeLanguage('en');
        render(<VariableFontRoom face={FACES[0]} />);

        expect(screen.getByRole('heading', { name: 'Two drawings, one axis' })).toBeVisible();
        expect(screen.getByRole('button', { name: 'Regular 400' })).toBeVisible();
        expect(screen.getByRole('button', { name: 'SVG / atelier.json' })).toBeVisible();
    });

    it('translates the Italic lesson and reference notes', async () => {
        await i18n.changeLanguage('en');
        render(<ItaliqueRoom face={FACES[0]} />);

        expect(screen.getByRole('heading', { name: 'Another form of writing' })).toBeVisible();
        expect(screen.getByText('Italic (chancery)')).toBeVisible();
        expect(screen.getByText(/Often a different construction/)).toBeVisible();
    });

    it('translates the Proof page, source controls and conventions', async () => {
        await i18n.changeLanguage('en');
        render(<EpreuveRoom face={FACES[0]} />);

        expect(screen.getByRole('heading', { name: 'Set type to be read' })).toBeVisible();
        expect(screen.getByRole('button', { name: 'Course' })).toBeVisible();
        expect(
            screen.getByRole('heading', { name: 'French editing is not US typing' })
        ).toBeVisible();
        fireEvent.click(screen.getByRole('button', { name: /Conventions/ }));
        expect(screen.getByText(/US keyboard is not a French editorial convention/)).toBeVisible();
    });

    it('translates the sidebearing workshop', async () => {
        await i18n.changeLanguage('en');
        render(<ApprocheRoom face={FACES[0]} />);

        expect(screen.getByRole('heading', { name: 'n is the unit' })).toBeVisible();
        expect(screen.getByText(/Do not space by vague visual instinct/)).toBeVisible();
        expect(screen.getByRole('navigation', { name: 'Sidebearing layers' })).toBeVisible();
    });

    it('translates the optical-size comparisons', async () => {
        await i18n.changeLanguage('en');
        render(<OptiqueRoom face={FACES[0]} />);

        expect(screen.getByRole('heading', { name: 'It is not zoom' })).toBeVisible();
        expect(screen.getByText('72 px · geometric scaling, not display type')).toBeVisible();
        fireEvent.click(screen.getByRole('button', { name: /opsz/ }));
        expect(screen.getByText(/Two drawings at the same CSS size/)).toBeVisible();
    });

    it('translates the Neural limits and comparisons', async () => {
        await i18n.changeLanguage('en');
        render(<NeuralRoom face={FACES[0]} />);

        expect(screen.getByRole('heading', { name: 'It is not a punch' })).toBeVisible();
        expect(screen.getByText('fish, then cut')).toBeVisible();
        fireEvent.click(screen.getByRole('button', { name: /NIV/ }));
        expect(
            screen.getByText(/takes one static Regular and outputs a variable TTF/)
        ).toBeVisible();
        expect(screen.getByText('One Regular. The network invents the deltas.')).toBeVisible();
        expect(screen.getByRole('link', { name: 'NIV — research paper' })).toHaveAttribute(
            'href',
            'https://arxiv.org/abs/2606.05261'
        );
    });
});
