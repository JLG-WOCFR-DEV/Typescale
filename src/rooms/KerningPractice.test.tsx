import { fireEvent, render, screen, within } from '@testing-library/react';
import { expect, it } from 'vitest';
import { FACES } from '../data/library';
import { KerningPractice } from './KerningPractice';

it('keeps the reference fixed and remembers independent corrections for AV and To', () => {
    render(<KerningPractice face={FACES[0]} />);
    const picker = screen.getByRole('combobox', { name: 'Paire à régler' });
    const slider = screen.getByRole('slider', { name: /Correction de la paire/ });
    fireEvent.change(slider, { target: { value: '-65' } });
    const [reference, adjusted] = screen.getAllByRole('figure');
    expect(within(reference).getByText('VAL').style.marginInlineStart).toBe('0em');
    for (const sample of within(adjusted).getAllByText('VAL')) {
        expect(sample.style.marginInlineStart).toBe('-0.065em');
    }
    fireEvent.change(picker, { target: { value: 'To' } });
    expect(slider).toHaveValue('0');
    fireEvent.change(slider, { target: { value: '25' } });
    fireEvent.change(picker, { target: { value: 'AV' } });
    expect(slider).toHaveValue('-65');
    fireEvent.click(screen.getByRole('button', { name: 'Remettre la correction à zéro' }));
    expect(slider).toHaveValue('0');
});

it('sends a student with a missing glyph to the room where it is drawn', () => {
    render(<KerningPractice face={FACES[0]} />);
    const link = screen.getByRole('link', { name: /salle 12 · Fonte/ });
    expect(link).toHaveAttribute('href', `#/fonte/${FACES[0].id}`);
});
