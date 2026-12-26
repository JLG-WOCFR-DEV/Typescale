import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { LEARNING_KEY, resetLearningProgressForTests } from '../lib/learning-progress';
import { createProject, resetWorkspaceStoreForTests } from '../lib/project-workspace';
import { SESSION_PLACE_KEY } from '../lib/session-place';

vi.mock('../lib/course-fonts', () => ({ useCourseFonts: vi.fn() }));
vi.mock('../rooms/registry', async importOriginal => {
    const original = await importOriginal<typeof import('../rooms/registry')>();
    const rooms = original.ROOMS.map(room => ({
        ...room,
        load: async () => () => <p>Atelier {room.id}</p>,
    }));
    return {
        ...original,
        ROOMS: rooms,
        ROOM_BY_ID: Object.fromEntries(rooms.map(room => [room.id, room])),
    };
});

afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    resetWorkspaceStoreForTests();
    resetLearningProgressForTests();
    history.replaceState(null, '', '/');
});

describe('AtelierWelcome three-entry home (1.9)', () => {
    it('shows Discover, Resume guidance, Draw, and direct Specimen on a fresh profile without writing progress', async () => {
        history.replaceState(null, '', '?lang=fr');
        render(<App />);

        await screen.findByText('Atelier specimen');
        expect(
            screen.getByRole('heading', { name: 'Choisir votre point d’entrée' })
        ).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Je découvre/i })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Je dessine/i })).toBeInTheDocument();
        expect(
            screen.getByText(/Aucune séance enregistrée dans ce navigateur/i)
        ).toBeInTheDocument();
        expect(
            screen.getByRole('button', { name: 'Restaurer une sauvegarde (.json)' })
        ).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Continuer dans Spécimen' })).toBeInTheDocument();

        // Opening the welcome must NOT write learning progress or a session place.
        expect(localStorage.getItem(LEARNING_KEY)).toBeNull();
        expect(localStorage.getItem(SESSION_PLACE_KEY)).toBeNull();
    });

    it('routes Discover to 03 Anatomie, Draw to 01 Ductus, preserves language, and supports browser back', async () => {
        history.replaceState(null, '', '?lang=fr');
        const { unmount } = render(<App />);
        await screen.findByText('Atelier specimen');

        const discoverBtn = screen.getByRole('button', { name: /Je découvre/i });
        discoverBtn.focus();
        await userEvent.keyboard('{Enter}');
        await screen.findByText('Atelier anatomie');
        expect(window.location.hash).toBe('#/anatomie/inter');
        expect(window.location.search).toBe('?lang=fr');
        await waitFor(() => expect(screen.getByRole('main')).toHaveFocus());
        expect(
            screen.queryByRole('heading', { name: 'Choisir votre point d’entrée' })
        ).not.toBeInTheDocument();

        // Browser back returns cleanly to Specimen without trapping focus
        history.replaceState(null, '', '?lang=fr#/specimen/inter');
        fireEvent.popState(window);
        await screen.findByText('Atelier specimen');
        unmount();

        // Fresh open without hash -> Draw opens Ductus
        localStorage.clear();
        history.replaceState(null, '', '?lang=fr');
        render(<App />);
        await screen.findByText('Atelier specimen');
        fireEvent.click(screen.getByRole('button', { name: /Je dessine/i }));
        await screen.findByText('Atelier ductus');
        expect(window.location.hash).toBe('#/ductus/inter');
        expect(window.location.search).toBe('?lang=fr');
        await waitFor(() => expect(screen.getByRole('main')).toHaveFocus());
    });

    it('announces memorized room and hydrated project name in Resume, and falls back cleanly on stale session', async () => {
        createProject('garamond', 'Garamond Mémoire');
        localStorage.setItem(
            SESSION_PLACE_KEY,
            JSON.stringify({ version: 1, room: 'deleted-room', faceId: 'garamond' })
        );
        history.replaceState(null, '', '?lang=fr');

        render(<App />);
        await screen.findByText('Atelier specimen');

        const resumeBtn = screen.getByRole('button', {
            name: /Je reprends.*Fonte.*Garamond.*Garamond Mémoire/i,
        });
        expect(resumeBtn).toBeInTheDocument();

        // Single activation goes directly to the last valid room for the hydrated project
        fireEvent.click(resumeBtn);
        await screen.findByText('Atelier fonte');
        expect(window.location.hash).toBe('#/fonte/garamond');
        await waitFor(() => expect(screen.getByRole('main')).toHaveFocus());
    });

    it('never interposes welcome on direct course links or ?direct=1 comparison entry', async () => {
        history.replaceState(null, '', '?lang=fr#/echelle/didot');
        const first = render(<App />);
        await screen.findByText('Atelier echelle');
        expect(
            screen.queryByRole('heading', { name: 'Choisir votre point d’entrée' })
        ).not.toBeInTheDocument();
        first.unmount();

        history.replaceState(null, '', '?direct=1');
        render(<App />);
        await screen.findByText('Atelier specimen');
        expect(
            screen.queryByRole('heading', { name: 'Choisir votre point d’entrée' })
        ).not.toBeInTheDocument();
    });

    it('opens BackupDialog from the fresh-profile restore button and allows dismissing directly into Specimen', async () => {
        history.replaceState(null, '', '?lang=fr');
        render(<App />);
        await screen.findByText('Atelier specimen');

        fireEvent.click(screen.getByRole('button', { name: 'Restaurer une sauvegarde (.json)' }));
        await screen.findByRole('heading', { name: 'Sauvegarde complète de l’atelier' });

        fireEvent.click(screen.getByRole('button', { name: 'Fermer' }));
        fireEvent.click(screen.getByRole('button', { name: 'Continuer dans Spécimen' }));
        expect(
            screen.queryByRole('heading', { name: 'Choisir votre point d’entrée' })
        ).not.toBeInTheDocument();
        expect(window.location.hash).toBe('#/specimen/inter');
        await waitFor(() => expect(screen.getByRole('main')).toHaveFocus());
    });
});
