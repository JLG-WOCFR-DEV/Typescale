import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { FACES } from '../data/library';
import { i18n } from '../i18n/config';
import { InterfaceRoom } from './InterfaceRoom';

describe('InterfaceRoom', () => {
    beforeEach(async () => {
        await i18n.changeLanguage('fr');
    });

    it('combines viewport, text and state stressors in one product proof', () => {
        render(<InterfaceRoom face={FACES[0]} />);

        const preview = screen.getByTestId('product-preview');
        expect(preview).toHaveStyle({ maxWidth: '1120px' });

        fireEvent.click(screen.getByRole('radio', { name: 'Mobile · 320 px' }));
        expect(preview).toHaveStyle({ maxWidth: '320px' });

        fireEvent.change(screen.getByRole('slider', { name: /agrandissement du texte/i }), {
            target: { value: '200' },
        });
        expect(preview.style.getPropertyValue('--lab-body')).toBe('32px');

        fireEvent.click(screen.getByRole('radio', { name: 'Erreur' }));
        expect(screen.getByRole('textbox', { name: 'Adresse e-mail' })).toHaveAttribute(
            'aria-invalid',
            'true'
        );
        expect(screen.getByRole('alert')).toHaveTextContent('nom@domaine.fr');
    });

    it('uses RTL content without forcing Latin letter spacing', () => {
        render(<InterfaceRoom face={FACES[0]} />);

        fireEvent.click(screen.getByRole('radio', { name: 'Arabe RTL' }));
        fireEvent.click(screen.getByRole('checkbox', { name: /test d’espacement WCAG/i }));

        const preview = screen.getByTestId('product-preview');
        expect(preview).toHaveAttribute('data-text-spacing', 'true');
        expect(preview).toHaveAttribute('dir', 'rtl');
        expect(preview).toHaveAttribute('lang', 'ar');
        expect(preview.style.getPropertyValue('--lab-letter')).toBe('normal');
        expect(screen.getByRole('columnheader', { name: 'الورشة' })).toBeInTheDocument();
        expect(screen.getByText('نظرة عامة')).toBeInTheDocument();
    });

    it('exposes a meaningful empty state and keeps the normal table locally scrollable', () => {
        const { rerender } = render(<InterfaceRoom face={FACES[0]} />);

        expect(screen.getByTestId('product-table-scroller')).toHaveClass('overflow-x-auto');
        expect(screen.getByTestId('product-table-scroller')).toHaveAttribute('tabindex', '0');
        expect(screen.getByTestId('product-table-scroller')).toHaveAttribute(
            'data-keyboard-scope',
            'local'
        );

        fireEvent.click(screen.getByRole('radio', { name: 'Vide' }));
        expect(
            screen.getByText('Aucun atelier à afficher').closest('[role="status"]')
        ).toHaveTextContent('Le prochain atelier apparaîtra ici');

        rerender(<InterfaceRoom face={FACES[0]} />);
        fireEvent.change(screen.getByRole('textbox', { name: 'Adresse e-mail' }), {
            target: { value: 'personne@example.com' },
        });
        fireEvent.submit(
            screen.getByRole('button', { name: 'Préparer l’invitation' }).closest('form')!
        );
        expect(screen.getByText('Invitation préparée.')).toBeInTheDocument();
    });

    it('compares webfont recipes by bytes and requests', () => {
        render(<InterfaceRoom face={FACES[0]} />);

        const digits = (node: HTMLElement) => node.textContent?.replace(/\s/g, '') ?? '';
        const metrics = screen.getByTestId('webfont-metrics');
        expect(digits(metrics)).toContain('17968');
        expect(metrics).toHaveTextContent('FOIT');
        expect(metrics).toHaveTextContent('non');

        fireEvent.click(screen.getByRole('radio', { name: '3 coupes' }));
        expect(digits(screen.getByTestId('webfont-metrics'))).toContain('59032');
        expect(screen.getByTestId('webfont-metrics')).toHaveTextContent('3');

        fireEvent.click(screen.getByRole('radio', { name: 'Variable' }));
        expect(digits(screen.getByTestId('webfont-metrics'))).toContain('121016');
        expect(screen.getByText(/plus lourde ici que 3 coupes/i)).toBeVisible();

        fireEvent.click(screen.getByRole('radio', { name: 'block' }));
        expect(screen.getByTestId('webfont-metrics')).toHaveTextContent('3000 ms');
    });

    it('rejects empty and malformed email, focuses the error and clears stale success', () => {
        render(<InterfaceRoom face={FACES[0]} />);
        const field = screen.getByRole('textbox', { name: 'Adresse e-mail' });
        const form = field.closest('form')!;
        for (const value of ['', 'adresse-invalide']) {
            fireEvent.change(field, { target: { value } });
            fireEvent.submit(form);
            expect(field).toHaveFocus();
            expect(field).toHaveAttribute('aria-invalid', 'true');
            expect(screen.queryByText('Invitation préparée.')).not.toBeInTheDocument();
        }
        fireEvent.change(field, { target: { value: 'nom@example.com' } });
        fireEvent.submit(form);
        expect(screen.getByText('Invitation préparée.')).toBeInTheDocument();
        fireEvent.change(field, { target: { value: 'nouveau@example.com' } });
        expect(screen.queryByText('Invitation préparée.')).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole('radio', { name: 'Erreur' }));
        const simulated = screen.getByRole('textbox', { name: 'Adresse e-mail' });
        fireEvent.change(simulated, { target: { value: 'nom@example.com' } });
        fireEvent.submit(simulated.closest('form')!);
        expect(screen.queryByText('Invitation préparée.')).not.toBeInTheDocument();
    });
});
