import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { StrictMode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { useConfirmDialog, type ConfirmRequest } from './ConfirmDialog';

function Harness({
    request,
    onResult,
}: {
    request: ConfirmRequest;
    onResult: (confirmed: boolean) => void;
}) {
    const { confirm, dialog } = useConfirmDialog();
    return (
        <>
            <button type="button" onClick={() => void confirm(request).then(onResult)}>
                Supprimer le projet
            </button>
            <button type="button">Ailleurs</button>
            {dialog}
        </>
    );
}

function open(request: Partial<ConfirmRequest> = {}) {
    const onResult = vi.fn();
    // StrictMode replays effects while the dialog is open, as in development.
    render(
        <StrictMode>
            <Harness
                request={{
                    message: 'Supprimer « Caroline » ?',
                    confirmLabel: 'Supprimer',
                    ...request,
                }}
                onResult={onResult}
            />
        </StrictMode>
    );
    const trigger = screen.getByRole('button', { name: 'Supprimer le projet' });
    trigger.focus();
    fireEvent.click(trigger);
    return { onResult, trigger, dialog: screen.getByRole('dialog', { name: /Caroline/ }) };
}

describe('useConfirmDialog', () => {
    it('focuses Cancel for destructive requests and resolves false on Escape', async () => {
        const { onResult, trigger, dialog } = open();
        expect(within(dialog).getByRole('button', { name: 'Annuler' })).toHaveFocus();
        fireEvent(dialog, new Event('cancel', { cancelable: true }));
        await waitFor(() => expect(onResult).toHaveBeenCalledWith(false));
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(trigger).toHaveFocus();
    });

    it('resolves true only from the explicit action', async () => {
        const { onResult, dialog } = open();
        fireEvent.click(within(dialog).getByRole('button', { name: 'Supprimer' }));
        await waitFor(() => expect(onResult).toHaveBeenCalledWith(true));
        expect(screen.getByRole('button', { name: 'Supprimer le projet' })).toHaveFocus();
    });

    it('focuses the action for neutral requests', () => {
        const { dialog } = open({ tone: 'neutral' });
        expect(within(dialog).getByRole('button', { name: 'Supprimer' })).toHaveFocus();
    });

    it('keeps Tab inside the dialog', () => {
        const { dialog } = open();
        const action = within(dialog).getByRole('button', { name: 'Supprimer' });
        action.focus();
        fireEvent.keyDown(dialog, { key: 'Tab' });
        expect(within(dialog).getByRole('button', { name: 'Annuler' })).toHaveFocus();
    });
});
