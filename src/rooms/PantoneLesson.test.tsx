import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { FACES } from '../data/library';
import { i18n } from '../i18n/config';
import { getWorkspaceSnapshot } from '../lib/project-workspace';
import { PantoneLesson } from './PantoneLesson';
import { PrintmakingRoom } from './PrintmakingRoom';

it('explores the palette with arrow keys without creating or editing a project', async () => {
    const user = userEvent.setup();
    const before = getWorkspaceSnapshot();
    render(<PantoneLesson face={FACES[0]} titleRef={null} />);
    screen.getByRole('radio', { name: 'Rouge carmin' }).focus();
    await user.keyboard('{ArrowRight}');
    const orange = screen.getByRole('radio', { name: 'Orange vermillon' });
    expect(orange).toHaveFocus();
    expect(orange).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByText('HEX #E56A35 · RVB 229 / 106 / 53')).toBeInTheDocument();
    await user.keyboard('{End}{ArrowRight}');
    expect(screen.getByRole('radio', { name: 'Rouge carmin' })).toHaveFocus();
    expect(getWorkspaceSnapshot()).toEqual(before);
});

it('jumps to the lesson without changing the room and exposes the Adobe explanation', async () => {
    const user = userEvent.setup();
    render(<PrintmakingRoom face={FACES[0]} />);
    const hash = window.location.hash;
    await user.click(
        screen.getByRole('button', { name: 'Découvrir Pantone : couleurs et histoire' })
    );
    expect(screen.getByRole('heading', { name: 'Pantone, nommer la couleur' })).toHaveFocus();
    expect(window.location.hash).toBe(hash);
    await user.click(screen.getByText('Les anciens fichiers ne deviennent pas tous noirs'));
    expect(screen.getByText(/Les fichiers Photoshop existants/)).toBeVisible();
    expect(screen.getByText(/ne sont pas des équivalences certifiées/)).toBeVisible();
});

it('translates the lesson and palette together', async () => {
    await i18n.changeLanguage('en');
    render(<PantoneLesson face={FACES[0]} titleRef={null} />);
    expect(screen.getByRole('heading', { name: 'Pantone, naming colour' })).toBeInTheDocument();
    expect(screen.getByRole('radiogroup', { name: 'Study palette colour' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Carmine red' })).toHaveAttribute(
        'aria-checked',
        'true'
    );
    expect(screen.getByText('October 2023')).toBeInTheDocument();
});
