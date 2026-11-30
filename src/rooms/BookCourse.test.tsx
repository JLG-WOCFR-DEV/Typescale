import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { DEFAULT_FACE, FACES } from '../data/library';
import { i18n } from '../i18n/config';
import {
    createProject,
    getActiveProject,
    getWorkspaceSnapshot,
    ensureProject,
    setProjectSetting,
    MAX_PROJECTS,
} from '../lib/project-workspace';
import { LivreRoom } from './LivreRoom';
import { MaquetteRoom } from './MaquetteRoom';
import { EditionRoom } from './EditionRoom';

it.each([
    [MaquetteRoom, 'Lire une page'],
    [LivreRoom, 'L’anatomie du livre'],
] as const)('opens a readable course without creating a project', async (Room, title) => {
    const write = vi.spyOn(localStorage, 'setItem');
    render(<Room face={DEFAULT_FACE} />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(title);
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    await act(async () => {});
    expect(write).not.toHaveBeenCalled();
    write.mockRestore();
});
it('keeps every excerpt and definition available when WebGL is unavailable', async () => {
    render(<LivreRoom face={DEFAULT_FACE} />);
    await waitFor(() =>
        expect(screen.getByRole('status')).toHaveTextContent('vue 3D est indisponible')
    );
    expect(screen.getByRole('img', { name: 'Relié toilé — Fermé' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Extrait précédent' })).toBeDisabled();
    fireEvent.change(screen.getByLabelText('Double page repère'), { target: { value: '7' } });
    expect(screen.getByRole('button', { name: 'Extrait suivant' })).toBeDisabled();
    expect(screen.getByRole('article', { name: 'Recto · page droite' })).toHaveTextContent(
        'aucun tirage'
    );
    fireEvent.change(screen.getByLabelText('Parties du livre'), { target: { value: 'sewing' } });
    expect(screen.getByRole('heading', { name: 'Couture' })).toBeVisible();
    fireEvent.change(screen.getByLabelText('Construction du livre'), {
        target: { value: 'paperback' },
    });
    expect(
        within(screen.getByLabelText('Parties du livre')).queryByRole('option', { name: 'Couture' })
    ).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Finition des tranches'), {
        target: { value: 'sprinkled' },
    });
    expect(screen.getByRole('heading', { name: 'Jaspages et finitions' })).toBeVisible();
    expect(screen.getByRole('img', { name: 'Broché collé — Fermé' })).toBeVisible();
});
it.each([
    [MaquetteRoom, 'Ouvrir l’atelier de maquette', 'maquette'],
    [LivreRoom, 'Ouvrir l’atelier du livre', 'livre'],
] as const)('preserves workshop settings and restores course focus', (Room, label, room) => {
    ensureProject('inter', 'Livre');
    setProjectSetting('inter', 'editorial.' + room + '.observation', 'À conserver');
    const id = getActiveProject('inter')?.id;
    render(<Room face={DEFAULT_FACE} />);
    fireEvent.click(screen.getByRole('button', { name: label }));
    expect(screen.getByLabelText('Mes observations')).toHaveValue('À conserver');
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
    fireEvent.click(screen.getByRole('button', { name: 'Revenir au cours' }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
    expect(getActiveProject('inter')?.id).toBe(id);
});
it.each([
    [MaquetteRoom, 'Ouvrir l’atelier de maquette'],
    [LivreRoom, 'Ouvrir l’atelier du livre'],
    [EditionRoom, 'Ouvrir l’atelier d’édition'],
] as const)('allows reading at capacity and blocks only the workshop', (Room, label) => {
    for (let i = 0; i < MAX_PROJECTS; i++) createProject('garamond', 'Projet ' + i);
    const ids = getWorkspaceSnapshot().workspace.projects.map(p => p.id);
    render(<Room face={DEFAULT_FACE} />);
    expect(screen.getByRole('button', { name: label })).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: label }));
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(screen.getByRole('link')).toHaveAttribute('href', '#/fonte/garamond');
    fireEvent.click(screen.getByRole('button', { name: 'Revenir au cours' }));
    expect(screen.getByRole('button', { name: label })).toBeVisible();
    expect(getWorkspaceSnapshot().workspace.projects.map(p => p.id)).toEqual(ids);
});
it('moves between the contents and a lesson without changing the route', () => {
    window.history.replaceState(null, '', '#/maquette/inter');
    render(<MaquetteRoom face={DEFAULT_FACE} />);
    fireEvent.click(screen.getByRole('button', { name: 'La ligne et son rythme', hidden: true }));
    expect(screen.getByRole('heading', { name: 'La ligne et son rythme' })).toHaveFocus();
    fireEvent.click(
        within(screen.getByRole('region', { name: 'La ligne et son rythme' })).getByRole('button', {
            name: 'Retour au sommaire',
        })
    );
    expect(screen.getByText('Dans ce chapitre', { selector: 'summary' })).toHaveFocus();
    expect(window.location.hash).toBe('#/maquette/inter');
});
it('translates the courses and examples while retaining the active face', async () => {
    await i18n.changeLanguage('en');
    const { container } = render(<LivreRoom face={FACES[1]} />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('The anatomy of a book');
    expect(screen.getByRole('heading', { name: 'Sprinkled edges: jaspages' })).toBeVisible();
    expect(container.querySelector('.book-spread')).toHaveAttribute('lang', 'en');
    expect(container.querySelector('.book-spread')).toHaveStyle({ fontFamily: FACES[1].cssFamily });
    expect(screen.getByRole('link', { name: 'Reading a page' })).toHaveAttribute(
        'href',
        '#/maquette/jenson'
    );
});
it('keeps the course usable with inaccessible storage', async () => {
    const read = vi.spyOn(localStorage, 'getItem').mockImplementation(() => {
        throw Error('denied');
    });
    const write = vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
        throw Error('denied');
    });
    try {
        render(<LivreRoom face={DEFAULT_FACE} />);
        await act(async () => {});
        expect(screen.getByRole('heading', { name: 'Le livre en lecture' })).toBeVisible();
        expect(write).not.toHaveBeenCalled();
    } finally {
        read.mockRestore();
        write.mockRestore();
    }
});
it('uses the complete annotated view in forced colors without mounting WebGL', () => {
    vi.stubGlobal('matchMedia', (query: string) => ({
        matches: query === '(forced-colors: active)',
        media: query,
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
    }));
    try {
        const { container } = render(<LivreRoom face={DEFAULT_FACE} />);
        expect(container.querySelector('canvas')).not.toBeInTheDocument();
        expect(screen.getByRole('img', { name: 'Relié toilé — Fermé' })).toBeVisible();
        for (let index = 0; index < 8; index++) {
            fireEvent.change(screen.getByLabelText('Double page repère'), {
                target: { value: String(index) },
            });
            expect(screen.getAllByRole('article')).toHaveLength(2);
        }
    } finally {
        vi.unstubAllGlobals();
    }
});

it('keeps each original edge finish and the fanned artwork accessible in the flat viewer', async () => {
    render(<LivreRoom face={DEFAULT_FACE} />);
    await screen.findByText(/vue 3D est indisponible/);
    const finish = screen.getByLabelText('Finition des tranches');
    for (const value of ['sprinkled', 'stencil', 'panorama']) {
        fireEvent.change(finish, { target: { value } });
        expect(finish).toHaveValue(value);
        expect(
            screen.getByRole('figure', { name: 'Décor déployé des trois tranches' })
        ).toBeVisible();
    }
    const fan = screen.getByRole('slider', { name: 'Éventail des feuillets' });
    fireEvent.change(fan, { target: { value: '80' } });
    expect(fan).toHaveValue('80');
});
