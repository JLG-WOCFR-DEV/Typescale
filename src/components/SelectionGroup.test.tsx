import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SelectionGroup } from './SelectionGroup';

function Harness() {
    const [selected, setSelected] = useState('a');
    return (
        <SelectionGroup
            label="Glyphes"
            selectedId={selected}
            onSelect={setSelected}
            options={[
                { id: 'a', label: 'a' },
                { id: 'disabled', label: 'x', disabled: true },
                { id: 'b', label: 'b' },
            ]}
        />
    );
}

describe('SelectionGroup', () => {
    it('expose une sélection exclusive avec un seul arrêt de tabulation', () => {
        render(<Harness />);

        const group = screen.getByRole('radiogroup', { name: 'Glyphes' });
        const a = screen.getByRole('radio', { name: 'a' });
        const b = screen.getByRole('radio', { name: 'b' });

        expect(group).toHaveAttribute('aria-orientation', 'horizontal');
        expect(a).toHaveAttribute('aria-checked', 'true');
        expect(a).toHaveAttribute('tabindex', '0');
        expect(b).toHaveAttribute('aria-checked', 'false');
        expect(b).toHaveAttribute('tabindex', '-1');
    });

    it('déplace la sélection aux flèches, ignore les options désactivées et boucle', () => {
        render(<Harness />);

        const a = screen.getByRole('radio', { name: 'a' });
        const b = screen.getByRole('radio', { name: 'b' });

        a.focus();
        fireEvent.keyDown(a, { key: 'ArrowRight' });
        expect(b).toHaveFocus();
        expect(b).toHaveAttribute('aria-checked', 'true');

        fireEvent.keyDown(b, { key: 'ArrowRight' });
        expect(a).toHaveFocus();
        expect(a).toHaveAttribute('aria-checked', 'true');
    });

    it('conserve un arrêt clavier lorsque la valeur vient d’un contrôle libre', () => {
        render(
            <SelectionGroup
                label="Mesures"
                selectedId="65"
                onSelect={() => undefined}
                options={[
                    { id: '45', label: '45' },
                    { id: '66', label: '66' },
                ]}
            />
        );

        expect(screen.getByRole('radio', { name: '45' })).toHaveAttribute('tabindex', '0');
        expect(screen.getByRole('radio', { name: '66' })).toHaveAttribute('tabindex', '-1');
    });
});
