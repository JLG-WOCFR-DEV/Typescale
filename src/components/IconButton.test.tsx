import { act, fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { expect, it, vi } from 'vitest';
import { IconButton } from './IconButton';

it('names the action and reveals a dismissible keyboard tooltip without consuming Escape', () => {
    const ref = createRef<HTMLButtonElement>();
    const escape = vi.fn();
    const action = vi.fn();
    render(
        <dialog open onKeyDown={escape}>
            <IconButton ref={ref} icon="close" label="Fermer" onClick={action} />
        </dialog>
    );
    const button = screen.getByRole('button', { name: 'Fermer' });
    expect(ref.current).toBe(button);
    act(() => button.focus());
    expect(screen.getByRole('tooltip')).toHaveTextContent('Fermer');
    const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    fireEvent(button, event);
    expect(event.defaultPrevented).toBe(false);
    expect(escape).toHaveBeenCalledOnce();
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    expect(button).toHaveFocus();
    fireEvent.click(button);
    expect(action).toHaveBeenCalledOnce();
});

it('keeps the tooltip hoverable and dismisses it after leaving the action', () => {
    vi.useFakeTimers();
    try {
        const { unmount } = render(<IconButton icon="reset" label="Réinitialiser la vue" />);
        const button = screen.getByRole('button');
        fireEvent.pointerEnter(button, { pointerType: 'mouse' });
        fireEvent.pointerLeave(button, { pointerType: 'mouse' });
        fireEvent.pointerEnter(screen.getByRole('tooltip'), { pointerType: 'mouse' });
        act(() => vi.advanceTimersByTime(200));
        expect(screen.getByRole('tooltip')).toBeVisible();
        fireEvent.pointerLeave(button, { pointerType: 'mouse' });
        act(() => vi.advanceTimersByTime(200));
        expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
        fireEvent.pointerEnter(button, { pointerType: 'mouse' });
        fireEvent.pointerLeave(button, { pointerType: 'mouse' });
        unmount();
        expect(vi.getTimerCount()).toBe(0);
    } finally {
        vi.useRealTimers();
    }
});

it('keeps disabled zoom actions named and prevents activation', () => {
    const action = vi.fn();
    render(<IconButton icon="zoomIn" label="Agrandir le livre" disabled onClick={action} />);
    const button = screen.getByRole('button', { name: 'Agrandir le livre' });
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(action).not.toHaveBeenCalled();
});

it('shows only one tooltip when keyboard focus and pointer hover belong to different actions', () => {
    render(
        <>
            <IconButton icon="right" label="Tourner à droite" />
            <IconButton icon="up" label="Voir davantage le dessus" />
        </>
    );
    const right = screen.getByRole('button', { name: 'Tourner à droite' });
    const up = screen.getByRole('button', { name: 'Voir davantage le dessus' });
    act(() => right.focus());
    fireEvent.pointerEnter(up, { pointerType: 'mouse' });
    expect(screen.getAllByRole('tooltip')).toHaveLength(1);
    expect(screen.getByRole('tooltip')).toHaveTextContent('Voir davantage le dessus');
    expect(right).toHaveFocus();
    fireEvent.keyDown(right, { key: 'Escape' });
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
});

it('dismisses a hovered tooltip with Escape while typing in another control', () => {
    render(
        <>
            <IconButton icon="keyboard" label="Aide clavier" />
            <input aria-label="Recherche" />
        </>
    );
    fireEvent.pointerEnter(screen.getByRole('button'), { pointerType: 'mouse' });
    act(() => screen.getByRole('textbox').focus());
    expect(screen.getByRole('tooltip')).toBeVisible();
    fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Escape' });
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    expect(screen.getByRole('textbox')).toHaveFocus();
});
