import { fireEvent, render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { FACES } from '../data/library';
import { i18n } from '../i18n/config';
import { MachineRoom } from './MachineRoom';

vi.mock('../lib/font-outline', () => ({
    useFaceOutline: (id: string) => ({
        status: 'ready',
        face: {
            metrics: { unitsPerEm: 1000 },
            advance: (char: string) =>
                id === 'courier' ? 600 : char === 'i' || char === 'l' ? 240 : 600,
        },
    }),
}));

it.each(['fr', 'en'])(
    'inspects repeated narrow characters through the equivalent selector (%s)',
    async locale => {
        await i18n.changeLanguage(locale);
        render(<MachineRoom face={FACES.find(face => face.id === 'inter')!} />);
        const input = screen.getByRole('textbox');
        fireEvent.change(input, { target: { value: 'ili' } });
        const selects = screen.getAllByRole('combobox');
        const roman = selects[1];
        const options = within(roman).getAllByRole('option');
        expect(options.map(option => option.textContent)).toContain('3 · i · 240');
        fireEvent.change(roman, { target: { value: 'i-2' } });
        expect(roman).toHaveValue('i-2');
        expect(
            screen.getByText(
                (_, element) =>
                    element?.tagName === 'P' && /240\s*\/\s*1000/.test(element.textContent ?? '')
            )
        ).toBeVisible();
        const glyphs = screen.getAllByRole('button', { name: /i.*240/ });
        expect(glyphs[1]).toHaveAttribute('aria-pressed', 'true');
        expect(glyphs[1].style.width).toBe('12.48px');
        fireEvent.click(glyphs[0]);
        expect(roman).toHaveValue('i-1');
        fireEvent.change(input, { target: { value: '' } });
        expect(roman).toHaveValue('');
        expect(within(roman).getAllByRole('option')).toHaveLength(1);
    }
);
