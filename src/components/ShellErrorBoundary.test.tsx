import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ShellErrorBoundary } from './ShellErrorBoundary';

function Broken(): never {
    throw new Error('shell');
}

afterEach(() => vi.restoreAllMocks());

describe('ShellErrorBoundary', () => {
    it('replaces a crashed shell with a focused reload message', () => {
        vi.spyOn(console, 'error').mockImplementation(() => undefined);
        render(
            <ShellErrorBoundary>
                <Broken />
            </ShellErrorBoundary>
        );
        const alert = screen.getByRole('alert');
        expect(alert).toHaveFocus();
        expect(
            screen.getByRole('heading', { name: 'L’atelier n’a pas pu s’afficher' })
        ).toBeVisible();
        expect(screen.getByRole('button', { name: 'Recharger l’application' })).toBeVisible();
    });

    it('renders its children when nothing fails', () => {
        render(
            <ShellErrorBoundary>
                <p>Atelier</p>
            </ShellErrorBoundary>
        );
        expect(screen.getByText('Atelier')).toBeVisible();
    });
});
