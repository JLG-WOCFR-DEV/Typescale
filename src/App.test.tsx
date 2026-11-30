import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { createProject, getActiveProject, setProjectSetting } from './lib/project-workspace';
import { readSessionPlace, SESSION_PLACE_KEY } from './lib/session-place';

vi.mock('./lib/course-fonts', () => ({ useCourseFonts: vi.fn() }));
vi.mock('./rooms/registry', async importOriginal => {
    const original = await importOriginal<typeof import('./rooms/registry')>();
    const rooms = original.ROOMS.map(room => ({
        ...room,
        load: async () => () => (
            <>
                <p>Atelier {room.id}</p>
                {room.id === 'livre' && <a href="#/maquette/inter">Lire une page</a>}
            </>
        ),
    }));
    return {
        ...original,
        ROOMS: rooms,
        ROOM_BY_ID: Object.fromEntries(rooms.map(room => [room.id, room])),
    };
});

afterEach(() => vi.restoreAllMocks());

function remember(room = 'composition', faceId = 'jenson') {
    localStorage.setItem(SESSION_PLACE_KEY, JSON.stringify({ version: 1, room, faceId }));
}

describe('session resume', () => {
    it('finds a concept and continues by keyboard while preserving the active face and language', async () => {
        history.replaceState(null, '', '?lang=fr#/specimen/jenson');
        render(<App />);
        await screen.findByText('Atelier specimen');
        fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
        const dialog = screen.getByRole('dialog', { name: 'Palette de commandes' });
        fireEvent.change(within(dialog).getByRole('searchbox'), { target: { value: 'hauteur x' } });
        fireEvent.click(within(dialog).getByRole('button', { name: '03 Anatomie' }));
        await screen.findByText('Atelier anatomie');
        expect(window.location.hash).toBe('#/anatomie/jenson');
        await waitFor(() => expect(screen.getByRole('main')).toHaveFocus());
        const next = screen.getByRole('link', { name: 'Salle suivante 04 Classification' });
        next.focus();
        await userEvent.keyboard('{Enter}');
        await screen.findByText('Atelier classification');
        expect(window.location.hash).toBe('#/classification/jenson');
        expect(window.location.search).toBe('?lang=fr');
        await waitFor(() => expect(screen.getByRole('main')).toHaveFocus());
    });
    it('arrives at the focused course start through an internal course link', async () => {
        history.replaceState(null, '', '?lang=fr#/livre/inter');
        render(<App />);
        const link = await screen.findByRole('link', { name: 'Lire une page' });
        link.focus();
        vi.mocked(Element.prototype.scrollIntoView).mockClear();
        const pushState = history.pushState.bind(history);
        vi.spyOn(history, 'pushState').mockImplementation((data, unused, url) => {
            // Preserve the outgoing page's native scroll position before replacing it.
            expect(link).toBeVisible();
            pushState(data, unused, url);
        });
        fireEvent.click(link);
        await screen.findByText('Atelier maquette');
        expect(screen.getByRole('main')).toHaveFocus();
        expect(Element.prototype.scrollIntoView).toHaveBeenCalledWith({ block: 'start' });
        expect(window.location.search).toBe('?lang=fr');
    });

    it('leaves browser history restoration free of forced focus and scrolling', async () => {
        history.replaceState(null, '', '?lang=fr#/livre/inter');
        render(<App />);
        await screen.findByText('Atelier livre');
        vi.mocked(Element.prototype.scrollIntoView).mockClear();
        history.replaceState(null, '', '?lang=fr#/maquette/inter');
        fireEvent.popState(window);
        await screen.findByText('Atelier maquette');
        expect(screen.getByRole('main')).not.toHaveFocus();
        expect(Element.prototype.scrollIntoView).not.toHaveBeenCalled();
    });

    it('opens a fresh session with the bundled Inter family', async () => {
        render(<App />);
        await screen.findByText('Atelier specimen');
        expect(window.location.hash).toBe('#/specimen/inter');
        expect(
            screen.queryByText(/La police Inter du cours n’est pas chargée/)
        ).not.toBeInTheDocument();
    });

    it('keeps explicit Garamond links and their saved project', async () => {
        const project = createProject('garamond', 'À conserver')!;
        setProjectSetting('garamond', 'composition.text', 'Texte Garamond');
        history.replaceState(null, '', '?lang=fr#/composition/garamond');
        render(<App />);
        await screen.findByText('Atelier composition');
        expect(window.location.hash).toBe('#/composition/garamond');
        expect(getActiveProject('garamond')).toMatchObject({
            id: project.id,
            settings: { 'composition.text': 'Texte Garamond' },
        });
    });

    it('keeps the default welcome, then resumes the existing active project and URL language', async () => {
        const old = createProject('jenson', 'Premier')!;
        const active = createProject('jenson', 'Projet actif')!;
        setProjectSetting('jenson', 'composition.text', 'Texte conservé');
        remember();
        history.replaceState(null, '', '?lang=fr');
        render(<App />);
        await screen.findByText('Atelier specimen');
        expect(window.location.hash).toBe('#/specimen/inter');
        expect(readSessionPlace()).toEqual({ room: 'composition', faceId: 'jenson' });
        const resume = screen.getByRole('button', {
            name: /Reprendre ma séance.*Composition.*Jenson/,
        });
        fireEvent.click(resume);
        await screen.findByText('Atelier composition');
        expect(window.location.hash).toBe('#/composition/jenson');
        expect(screen.getByRole('main')).toHaveFocus();
        expect(window.location.search).toBe('?lang=fr');
        expect(getActiveProject('jenson')).toMatchObject({
            id: active.id,
            settings: { 'composition.text': 'Texte conservé' },
        });
        expect(getActiveProject('jenson')?.id).not.toBe(old.id);
        expect(
            screen.queryByRole('button', { name: /Reprendre ma séance/ })
        ).not.toBeInTheDocument();
    });

    it('gives an explicit link priority and remembers browser history navigation', async () => {
        remember();
        history.replaceState(null, '', '?lang=fr#/anatomie/didot');
        render(<App />);
        await screen.findByText('Atelier anatomie');
        expect(
            screen.queryByRole('button', { name: /Reprendre ma séance/ })
        ).not.toBeInTheDocument();
        expect(readSessionPlace()).toEqual({ room: 'anatomie', faceId: 'didot' });
        history.replaceState(null, '', '?lang=fr#/figma/jenson');
        fireEvent.popState(window);
        await screen.findByText('Atelier figma');
        expect(readSessionPlace()).toEqual({ room: 'figma', faceId: 'jenson' });
        history.replaceState(null, '', '?lang=fr#/anatomie/didot');
        fireEvent.popState(window);
        await screen.findByText('Atelier anatomie');
        expect(readSessionPlace()).toEqual({ room: 'anatomie', faceId: 'didot' });
    });

    it.each([
        ['unknown', 'garamond'],
        ['specimen', 'unknown'],
    ])('ignores invalid room %s or face %s', async (room, faceId) => {
        remember(room, faceId);
        render(<App />);
        await screen.findByText('Atelier specimen');
        expect(
            screen.queryByRole('button', { name: /Reprendre ma séance/ })
        ).not.toBeInTheDocument();
    });

    it('works when storage is unavailable', async () => {
        vi.spyOn(localStorage, 'getItem').mockImplementation(() => {
            throw new Error('blocked');
        });
        vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
            throw new Error('blocked');
        });
        render(<App />);
        await screen.findByText('Atelier specimen');
        expect(
            screen.queryByRole('button', { name: /Reprendre ma séance/ })
        ).not.toBeInTheDocument();
        history.replaceState(null, '', '#/fonte/garamond');
        fireEvent.popState(window);
        await screen.findByText('Atelier fonte');
    });
});
