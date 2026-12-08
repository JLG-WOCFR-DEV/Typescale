import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { FACES } from '../data/library';
import { i18n } from '../i18n/config';
import { AtelierShell } from '../components/AtelierShell';
import { DuctusRoom } from './DuctusRoom';

vi.mock('../lib/font-outline', () => ({ useFaceOutline: () => ({ status: 'loading' }) }));

it.each([
    ['fr', 'Type de trait', 'Trait égal', 'Bec'],
    ['en', 'Stroke type', 'Even stroke', 'Broad nib'],
])(
    'exposes the selected stroke and keeps arrow keys inside Ductus (%s)',
    async (locale, label, even, nib) => {
        await i18n.changeLanguage(locale);
        const user = userEvent.setup();
        const face = FACES.find(face => face.id === 'inter')!;
        const onStep = vi.fn();
        render(
            <AtelierShell
                room="ductus"
                face={face}
                onRoom={vi.fn()}
                onFace={vi.fn()}
                onStep={onStep}
            >
                <DuctusRoom face={face} />
            </AtelierShell>
        );
        const group = screen.getByRole('radiogroup', { name: label });
        const equal = within(group).getByRole('radio', { name: even });
        const broad = within(group).getByRole('radio', { name: nib });
        expect(equal).toHaveAttribute('aria-checked', 'true');
        equal.focus();
        await user.keyboard('{ArrowLeft}');
        expect(broad).toHaveFocus();
        expect(broad).toHaveAttribute('aria-checked', 'true');
        expect(equal).toHaveAttribute('tabindex', '-1');
        expect(onStep).not.toHaveBeenCalled();
        await user.keyboard('{End}');
        expect(equal).toHaveFocus();
        expect(equal).toHaveAttribute('aria-checked', 'true');
        expect(onStep).not.toHaveBeenCalled();
    }
);

it('teaches each pen lift and lets a student trace and retry from memory', async () => {
    await i18n.changeLanguage('fr');
    const user = userEvent.setup();
    render(<DuctusRoom face={FACES[0]} />);
    const character = screen.getByRole('combobox', { name: 'Caractère' });
    expect(within(character).getAllByRole('option')).toHaveLength(119);
    await user.selectOptions(character, 'É');
    await user.click(screen.getByRole('radio', { name: 'Plume pointue' }));
    expect(screen.getByRole('slider', { name: /Pression/ })).toBeVisible();
    expect(screen.getByText('Trait 1/3')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Trait suivant' }));
    expect(screen.getByText('Trait 2/3')).toBeVisible();
    await user.click(screen.getByRole('radio', { name: 'Décalquer' }));
    const sheet = screen.getByRole('group', { name: 'Planche de dessin · É' });
    sheet.focus();
    await user.keyboard(' {ArrowDown}{ArrowDown} ');
    expect(screen.getByRole('button', { name: 'Effacer' })).toBeEnabled();
    await user.click(screen.getByRole('radio', { name: 'Essai libre' }));
    expect(screen.getByRole('button', { name: 'Effacer' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Revoir le modèle' }));
    expect(screen.getByRole('button', { name: 'Masquer le modèle' })).toHaveAttribute(
        'aria-pressed',
        'true'
    );
    await user.click(screen.getByRole('radio', { name: 'Décalquer' }));
    await user.click(screen.getByRole('button', { name: 'Effacer' }));
    expect(screen.getByRole('button', { name: 'Annuler le trait' })).toBeDisabled();
});

it('scrubs through the gesture and sets the playback speed and loop', async () => {
    await i18n.changeLanguage('fr');
    const user = userEvent.setup();
    render(<DuctusRoom face={FACES[0]} />);
    await user.selectOptions(screen.getByRole('combobox', { name: 'Caractère' }), 'É');
    await user.click(screen.getByRole('radio', { name: 'Plume pointue' }));
    const scrub = screen.getByRole('slider', { name: 'Position dans le geste' });
    expect(scrub).toHaveAttribute('max', '300');
    fireEvent.change(scrub, { target: { value: '150' } });
    expect(screen.getByText('Trait 2/3')).toBeVisible();
    expect(scrub).toHaveValue('150');
    await user.click(screen.getByRole('radio', { name: 'Lent' }));
    expect(screen.getByRole('radio', { name: 'Lent' })).toHaveAttribute('aria-checked', 'true');
    const loop = screen.getByRole('button', { name: 'En boucle' });
    await user.click(loop);
    expect(loop).toHaveAttribute('aria-pressed', 'true');
});
