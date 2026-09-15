import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { RoomErrorBoundary } from './RoomErrorBoundary';

function FlakyRoom({ fail }: { fail: boolean }) {
    if (fail) throw new Error('chunk unavailable');
    return <p>Salle restaurée</p>;
}

function Harness() {
    const [attempt, setAttempt] = useState(0);
    return (
        <RoomErrorBoundary
            resetKey={String(attempt)}
            title="Salle indisponible"
            message="Le reste de l’atelier reste accessible."
            retryLabel="Réessayer"
            reloadLabel="Recharger"
            onRetry={() => setAttempt(value => value + 1)}
        >
            <FlakyRoom fail={attempt === 0} />
        </RoomErrorBoundary>
    );
}

describe('RoomErrorBoundary', () => {
    it('announces a room failure and recovers with a new reset key', () => {
        const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
        render(<Harness />);

        const alert = screen.getByRole('alert');
        expect(alert).toHaveAccessibleName('Salle indisponible');
        expect(alert).toHaveFocus();

        fireEvent.click(screen.getByRole('button', { name: 'Réessayer' }));
        expect(screen.getByText('Salle restaurée')).toBeVisible();
        consoleError.mockRestore();
    });
});
