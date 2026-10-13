import { fireEvent, render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { FACES } from '../data/library';
import { i18n } from '../i18n/config';
import { ensureProject, getActiveProject, setProjectSetting } from '../lib/project-workspace';
import { EditionRoom } from './EditionRoom';
import { EditorialWorkshop } from './EditorialWorkshop';

it('opens the illustrated course without writing project data or requesting exercises', () => {
    const write = vi.spyOn(localStorage, 'setItem');
    render(<EditionRoom face={FACES[0]} />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
        'La construction du paragraphe'
    );
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
    expect(screen.getAllByRole('figure')).toHaveLength(7);
    expect(screen.getByText(/Textes et références fictifs/)).toBeVisible();
    expect(write).not.toHaveBeenCalled();
    write.mockRestore();
});

it('moves focus from the contents to the lesson and back without changing the room hash', () => {
    window.history.replaceState(null, '', '#/edition/garamond');
    render(<EditionRoom face={FACES[0]} />);
    const summary = screen.getByText('Dans ce chapitre', { selector: 'summary' });
    fireEvent.click(summary);
    fireEvent.click(screen.getByRole('button', { name: 'Lettrines et initiales', hidden: true }));
    expect(screen.getByRole('heading', { name: 'Lettrines et initiales' })).toHaveFocus();
    const lesson = screen.getByRole('region', { name: 'Lettrines et initiales' });
    fireEvent.click(within(lesson).getByRole('button', { name: 'Retour au sommaire' }));
    expect(summary).toHaveFocus();
    expect(summary.closest('details')).toHaveAttribute('open');
    expect(window.location.hash).toBe('#/edition/garamond');
});

it('retains settings when entering the optional workshop and returns focus to the course', () => {
    ensureProject('garamond', 'Édition');
    setProjectSetting('garamond', 'editorial.edition.observation', 'Note conservée');
    const id = getActiveProject('garamond')?.id;
    render(<EditionRoom face={FACES[0]} />);
    fireEvent.click(screen.getByRole('button', { name: 'Ouvrir l’atelier d’édition' }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
    expect(screen.getByLabelText('Mes observations')).toHaveValue('Note conservée');
    fireEvent.click(screen.getByRole('button', { name: 'Revenir au cours' }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
        'La construction du paragraphe'
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
    expect(getActiveProject('garamond')?.id).toBe(id);
    expect(getActiveProject('garamond')?.settings['editorial.edition.observation']).toBe(
        'Note conservée'
    );
});

it('translates the course and its specimens without changing the active family or editorial draft', async () => {
    ensureProject('jenson', 'Livre');
    setProjectSetting('jenson', 'editorial.text', 'Texte commun conservé.');
    await i18n.changeLanguage('en');
    const { container } = render(<EditionRoom face={FACES[1]} />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Building a paragraph');
    expect(screen.getByRole('link', { name: 'See Layout' })).toHaveAttribute(
        'href',
        '#/maquette/jenson'
    );
    expect(screen.getByRole('link', { name: 'See Book' })).toHaveAttribute(
        'href',
        '#/livre/jenson'
    );
    for (const specimen of container.querySelectorAll('.paragraph-specimen')) {
        expect(specimen).toHaveAttribute('lang', 'en');
        expect(specimen).toHaveStyle({ fontFamily: FACES[1].cssFamily });
    }
    expect(getActiveProject('jenson')?.settings['editorial.text']).toBe('Texte commun conservé.');
});

it.each(['maquette', 'livre'] as const)('links %s to the course with the current family', room => {
    render(<EditorialWorkshop face={FACES[1]} room={room} />);
    expect(screen.getByRole('link', { name: 'Lire le cours sur le paragraphe' })).toHaveAttribute(
        'href',
        '#/edition/jenson'
    );
});

it('keeps the course readable when local storage is unavailable', () => {
    const read = vi.spyOn(localStorage, 'getItem').mockImplementation(() => {
        throw new Error('Unavailable');
    });
    const write = vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
        throw new Error('Unavailable');
    });
    try {
        render(<EditionRoom face={FACES[0]} />);
        expect(screen.getByRole('heading', { name: 'Ouvrir un chapitre' })).toBeVisible();
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    } finally {
        read.mockRestore();
        write.mockRestore();
    }
});
