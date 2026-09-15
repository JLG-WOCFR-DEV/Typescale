import { fireEvent, render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { FACES } from '../data/library';
import { FonteRoom } from './FonteRoom';

vi.mock('../lib/font-outline', async importOriginal => ({
    ...(await importOriginal<typeof import('../lib/font-outline')>()),
    useFaceOutline: () => ({ status: 'loading' as const }),
}));

it('restores the oldest of twenty milestones before retaining the safety snapshot', () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true);
    try {
        render(<FonteRoom face={FACES[0]} />);
        const family = screen.getByLabelText('Nom du projet / de la famille');
        for (let i = 0; i < 20; i++) {
            fireEvent.change(family, { target: { value: `Famille ${i}` } });
            fireEvent.change(screen.getByLabelText('Nom du jalon'), {
                target: { value: `Jalon ${i}` },
            });
            fireEvent.click(screen.getByRole('button', { name: 'Créer le jalon' }));
        }
        fireEvent.change(family, { target: { value: 'Dernier état' } });
        const oldest = screen.getByText('Jalon 0').closest('li')!;
        fireEvent.click(within(oldest).getByRole('button', { name: 'Restaurer' }));
        expect(family).toHaveValue('Famille 0');
        expect(screen.getAllByRole('button', { name: 'Restaurer' })).toHaveLength(20);
        const safety = screen.getByText('Avant restauration').closest('li')!;
        fireEvent.click(within(safety).getByRole('button', { name: 'Restaurer' }));
        expect(family).toHaveValue('Dernier état');
    } finally {
        confirm.mockRestore();
    }
}, 30_000);
