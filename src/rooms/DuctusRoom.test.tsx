import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { FACES } from '../data/library';
import { i18n } from '../i18n/config';
import { AtelierShell } from '../components/AtelierShell';
import { resetDuctusTrialsForTests } from '../lib/ductus-trials';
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

afterEach(() => {
    resetDuctusTrialsForTests();
    vi.useRealTimers();
    vi.unstubAllGlobals();
});

it('keeps each trial when the student changes tool and comes back', async () => {
    await i18n.changeLanguage('fr');
    const user = userEvent.setup();
    render(<DuctusRoom face={FACES[0]} />);
    await user.selectOptions(screen.getByRole('combobox', { name: 'Caractère' }), 'g');
    await user.click(screen.getByRole('radio', { name: 'Bec' }));
    await user.click(screen.getByRole('radio', { name: 'Décalquer' }));
    screen.getByRole('group', { name: 'Planche de dessin · g' }).focus();
    await user.keyboard(' {ArrowDown}{ArrowDown} ');
    await user.click(screen.getByRole('radio', { name: 'Plume pointue' }));
    expect(screen.getByRole('radio', { name: 'Décalquer' })).toHaveAttribute(
        'aria-checked',
        'true'
    );
    expect(screen.getByRole('button', { name: 'Effacer' })).toBeDisabled();
    screen.getByRole('group', { name: 'Planche de dessin · g' }).focus();
    await user.keyboard(' {ArrowRight}{ArrowRight} ');
    await user.click(screen.getByRole('button', { name: 'Superposer les autres outils' }));
    for (let trip = 0; trip < 3; trip++) {
        await user.click(screen.getByRole('radio', { name: 'Bec' }));
        expect(screen.getByRole('button', { name: 'Effacer' })).toBeEnabled();
        expect(screen.getByText('En couleur · Plume pointue')).toBeVisible();
        await user.click(screen.getByRole('radio', { name: 'Plume pointue' }));
        expect(screen.getByText('En couleur · Bec')).toBeVisible();
    }
    // Clearing only touches the trial on the sheet.
    await user.click(screen.getByRole('button', { name: 'Effacer' }));
    await user.click(screen.getByRole('radio', { name: 'Bec' }));
    expect(screen.getByRole('button', { name: 'Effacer' })).toBeEnabled();
});

it('never rewinds the gesture when the speed changes', async () => {
    await i18n.changeLanguage('fr');
    vi.useFakeTimers({
        toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'],
    });
    vi.stubGlobal('matchMedia', () => ({
        matches: false,
        addEventListener: () => {},
        removeEventListener: () => {},
    }));
    render(<DuctusRoom face={FACES[0]} />);
    fireEvent.change(screen.getByRole('combobox', { name: 'Caractère' }), {
        target: { value: 'n' },
    });
    const position = () =>
        Number(
            screen.getByRole<HTMLInputElement>('slider', { name: 'Position dans le geste' }).value
        );
    act(() => void vi.advanceTimersByTime(400));
    let previous = position();
    expect(previous).toBeGreaterThan(0);
    for (let change = 0; change < 10; change++) {
        fireEvent.click(screen.getByRole('radio', { name: ['Lent', 'Rapide'][change % 2] }));
        act(() => void vi.advanceTimersByTime(60));
        expect(position()).toBeGreaterThanOrEqual(previous);
        previous = position();
    }
    fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
    const paused = position();
    act(() => void vi.advanceTimersByTime(1000));
    expect(position()).toBe(paused);
    fireEvent.click(screen.getByRole('radio', { name: 'Trait égal' }));
    expect(Math.abs(position() - paused)).toBeLessThanOrEqual(1);
    fireEvent.click(screen.getByRole('button', { name: 'Reprendre' }));
    expect(position()).toBeGreaterThanOrEqual(paused - 1);
    act(() => void vi.advanceTimersByTime(20_000));
    expect(position()).toBe(200);
    fireEvent.click(screen.getByRole('button', { name: 'En boucle' }));
    act(() => void vi.advanceTimersByTime(500));
    expect(position()).toBe(200);
    expect(screen.getByRole('button', { name: 'Voir le geste' })).toBeVisible();
});

it('shows a pen on the last inked point, and lets the student hide it', async () => {
    await i18n.changeLanguage('fr');
    const user = userEvent.setup();
    const { container } = render(<DuctusRoom face={FACES[0]} />);
    await user.selectOptions(screen.getByRole('combobox', { name: 'Caractère' }), 'n');
    // A finished stroke is a still image: the arrow stays readable.
    expect(container.querySelector('.ductus-pen')).toBeNull();
    fireEvent.change(screen.getByRole('slider', { name: 'Position dans le geste' }), {
        target: { value: '50' },
    });
    // The first stem of n runs from (23, 46) to (23, 100).
    const moved = container.querySelector('.ductus-pen-body')!.getAttribute('transform')!;
    const [x, y] = moved.match(/-?[\d.]+/g)!.map(Number);
    expect(x).toBeCloseTo(23, 0);
    expect(y).toBeCloseTo(73, 0);
    const toggle = screen.getByRole('button', { name: 'Montrer la plume' });
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await user.click(toggle);
    expect(container.querySelector('.ductus-pen')).toBeNull();
    expect(screen.getByText('Un geste possible, à un rythme simulé.')).toBeVisible();
});
