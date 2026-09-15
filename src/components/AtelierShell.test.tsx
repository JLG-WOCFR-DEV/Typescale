import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { FACES } from '../data/library';
import { LEARNING_KEY } from '../lib/learning-progress';
import { WORKSPACE_KEY, setProjectSetting, type ProjectWorkspace } from '../lib/project-workspace';
import { WritingRoom } from '../rooms/WritingRoom';
import { AtelierShell } from './AtelierShell';
import { ScrollableCode } from './ScrollableCode';

const face = FACES[0];

function stubMatchMedia(matches: boolean) {
    const original = window.matchMedia;
    const listeners = new Set<(event: MediaQueryListEvent) => void>();
    const media = {
        matches,
        media: '(min-width: 768px)',
        onchange: null,
        addEventListener(_type: string, listener: (event: MediaQueryListEvent) => void) {
            listeners.add(listener);
        },
        removeEventListener(_type: string, listener: (event: MediaQueryListEvent) => void) {
            listeners.delete(listener);
        },
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
    };

    Object.defineProperty(window, 'matchMedia', {
        configurable: true,
        value: vi.fn(() => media),
    });

    return {
        setMatches(next: boolean) {
            media.matches = next;
            act(() => {
                for (const listener of listeners) {
                    listener({ matches: next } as MediaQueryListEvent);
                }
            });
        },
        restore() {
            Object.defineProperty(window, 'matchMedia', {
                configurable: true,
                value: original,
            });
        },
    };
}

function renderShell(children: React.ReactNode, onStep = vi.fn()) {
    render(
        <AtelierShell room="specimen" onRoom={vi.fn()} face={face} onFace={vi.fn()} onStep={onStep}>
            {children}
        </AtelierShell>
    );
    return onStep;
}

describe('AtelierShell keyboard ownership', () => {
    it('leaves arrow keys to an interactive descendant', () => {
        const onStep = vi.fn();
        const onLocalStep = vi.fn();
        renderShell(
            <div
                role="slider"
                aria-label="Angle"
                aria-valuemin={0}
                aria-valuemax={45}
                aria-valuenow={20}
                tabIndex={0}
                onKeyDown={event => {
                    if (event.key === 'ArrowRight') {
                        event.preventDefault();
                        onLocalStep();
                    }
                }}
            />,
            onStep
        );

        fireEvent.keyDown(screen.getByRole('slider'), { key: 'ArrowRight' });

        expect(onLocalStep).toHaveBeenCalledOnce();
        expect(onStep).not.toHaveBeenCalled();
    });

    it('respects a locally consumed keyboard event', () => {
        const onStep = renderShell(<p>Contenu</p>);
        const event = new KeyboardEvent('keydown', {
            key: 'ArrowLeft',
            bubbles: true,
            cancelable: true,
        });
        event.preventDefault();

        window.dispatchEvent(event);

        expect(onStep).not.toHaveBeenCalled();
    });

    it('keeps arrows available for room navigation outside controls', () => {
        const onStep = renderShell(<p>Contenu</p>);

        fireEvent.keyDown(window, { key: 'ArrowRight' });

        expect(onStep).toHaveBeenCalledWith(1);
    });

    it('preserves PageUp and PageDown for document scrolling', () => {
        const onStep = renderShell(<p>Contenu</p>);

        const pageUp = new KeyboardEvent('keydown', {
            key: 'PageUp',
            bubbles: true,
            cancelable: true,
        });
        const pageDown = new KeyboardEvent('keydown', {
            key: 'PageDown',
            bubbles: true,
            cancelable: true,
        });

        window.dispatchEvent(pageUp);
        window.dispatchEvent(pageDown);

        expect(pageUp.defaultPrevented).toBe(false);
        expect(pageDown.defaultPrevented).toBe(false);
        expect(onStep).not.toHaveBeenCalled();
    });

    it('leaves arrow keys to a focused horizontal code region', () => {
        const onStep = renderShell(<ScrollableCode>une-ligne-très-longue</ScrollableCode>);
        const code = screen.getByRole('region', {
            name: 'Extrait de code à défilement horizontal',
        });
        code.focus();

        fireEvent.keyDown(code, { key: 'ArrowRight' });

        expect(onStep).not.toHaveBeenCalled();
    });

    it('lets the writing room consume arrows without changing rooms', () => {
        const onStep = vi.fn();

        function Harness() {
            const [activeFace] = useState(face);
            return (
                <AtelierShell
                    room="histoire"
                    onRoom={vi.fn()}
                    face={activeFace}
                    onFace={vi.fn()}
                    onStep={onStep}
                >
                    <WritingRoom face={activeFace} />
                </AtelierShell>
            );
        }

        render(<Harness />);
        fireEvent.keyDown(window, { key: 'ArrowRight' });

        expect(onStep).not.toHaveBeenCalled();
    });
});

describe('AtelierShell navigation', () => {
    it('keeps command dialogs out of the tree until they are opened', () => {
        renderShell(<p>Contenu</p>);
        expect(
            screen.queryByRole('dialog', { name: 'Palette de commandes' })
        ).not.toBeInTheDocument();
        expect(
            screen.queryByRole('dialog', { name: 'Raccourcis clavier' })
        ).not.toBeInTheDocument();
    });

    it('switches to English without moving focus or replacing the room content', async () => {
        const viewport = stubMatchMedia(true);
        try {
            renderShell(<p>Contenu persistant</p>);
            const languageButton = screen.getByRole('button', { name: 'English' });
            languageButton.focus();

            fireEvent.click(languageButton);

            await waitFor(() => expect(document.documentElement).toHaveAttribute('lang', 'en'));
            expect(screen.getByText('Contenu persistant')).toBeVisible();
            expect(screen.getByRole('link', { name: 'Skip to content' })).toBeVisible();
            expect(screen.getByRole('navigation', { name: 'Interface language' })).toBeVisible();
            expect(languageButton).toHaveFocus();
            expect(window.location.search).toContain('lang=en');
        } finally {
            viewport.restore();
        }
    });

    it('exposes the current room and a named course landmark', () => {
        const viewport = stubMatchMedia(true);
        try {
            renderShell(<p>Contenu</p>);

            const navigations = screen.getAllByRole('navigation', { name: 'Salles du cours' });
            expect(navigations).toHaveLength(1);
            for (const navigation of navigations) {
                expect(
                    within(navigation).getByRole('button', { name: '00 Spécimen' })
                ).toHaveAttribute('aria-current', 'page');
            }
            expect(screen.getByRole('link', { name: 'Aller au contenu' })).toHaveAttribute(
                'href',
                '#course-content'
            );
            window.location.hash = '#/specimen/garamond';
            fireEvent.click(screen.getByRole('link', { name: 'Aller au contenu' }));
            expect(window.location.hash).toBe('#/specimen/garamond');
            expect(screen.getByRole('main')).toHaveFocus();
            expect(screen.getByRole('main', { name: '00 Spécimen' })).toBeVisible();
            expect(within(navigations[0]).getByRole('group', { name: 'Observer' })).toBeVisible();
            expect(within(navigations[0]).getByRole('group', { name: 'Horizon' })).toBeVisible();
        } finally {
            viewport.restore();
        }
    });

    it('exposes the learning contract, evidence and source for the current room', async () => {
        renderShell(<p>Contenu</p>);

        fireEvent.click(screen.getByText('Contrat d’apprentissage'));

        expect(await screen.findByRole('heading', { name: 'Objectifs' })).toBeVisible();
        expect(
            screen.getByText(
                'Décrire une face à partir de formes observables plutôt que d’une impression générale.'
            )
        ).toBeVisible();
        expect(screen.getByRole('heading', { name: 'Preuve à conserver' })).toBeVisible();
        expect(screen.getByRole('link', { name: /Thinking with Type/ })).toHaveAttribute(
            'href',
            'https://papress.com/products/thinking-with-type-3-edition'
        );
        expect(screen.getByRole('button', { name: 'Exporter la progression JSON' })).toBeVisible();
        expect(screen.getByRole('button', { name: 'Exporter la progression CSV' })).toBeVisible();
    });

    it('stores and resets completion independently of the active project', async () => {
        const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true);
        renderShell(<p>Contenu</p>);
        fireEvent.click(screen.getByText('Contrat d’apprentissage'));

        const mark = await screen.findByRole('button', {
            name: 'Marquer cette salle comme acquise',
        });
        fireEvent.click(mark);

        expect(
            screen.getByRole('button', { name: 'Retirer cette salle des acquis' })
        ).toHaveAttribute('aria-pressed', 'true');
        const record = JSON.parse(localStorage.getItem(LEARNING_KEY) ?? '{}') as {
            completed: string[];
        };
        expect(record.completed).toContain('specimen');
        const workspace = JSON.parse(
            localStorage.getItem(WORKSPACE_KEY) ?? '{}'
        ) as ProjectWorkspace;
        expect(workspace.projects[0]?.settings['learning.completed.specimen']).toBeUndefined();

        fireEvent.click(screen.getByRole('button', { name: 'Réinitialiser la progression' }));

        expect(JSON.parse(localStorage.getItem(LEARNING_KEY) ?? '{}')).toMatchObject({
            completed: [],
        });
        expect(confirm).toHaveBeenCalledOnce();
    });

    it('opens keyboard help from the registry and restores focus when closed', async () => {
        renderShell(<p>Contenu</p>);
        const helpTrigger = screen.getByRole('button', {
            name: 'Afficher les raccourcis clavier',
        });

        fireEvent.keyDown(window, { key: '?', shiftKey: true });

        const dialog = screen.getByRole('dialog', { name: 'Raccourcis clavier' });
        expect(within(dialog).getByText('Salle précédente')).toBeVisible();
        expect(within(dialog).getByText('Salle suivante')).toBeVisible();
        expect(
            within(dialog).getByText('Annuler la dernière modification du projet')
        ).toBeVisible();
        expect(
            within(dialog).getByText('Rétablir la dernière modification du projet')
        ).toBeVisible();
        expect(within(dialog).getByText('Ouvrir la palette de commandes')).toBeVisible();
        expect(within(dialog).getByText('Afficher cette aide')).toBeVisible();
        expect(within(dialog).getByText('Polices de référence')).toBeVisible();

        fireEvent.click(within(dialog).getByRole('button', { name: 'Fermer' }));
        await waitFor(() =>
            expect(
                screen.queryByRole('dialog', { name: 'Raccourcis clavier' })
            ).not.toBeInTheDocument()
        );

        helpTrigger.focus();
        fireEvent.click(helpTrigger);
        const reopened = screen.getByRole('dialog', { name: 'Raccourcis clavier' });
        expect(reopened).toHaveAttribute('open');
        fireEvent.click(within(reopened).getByRole('button', { name: 'Fermer' }));

        await waitFor(() => expect(helpTrigger).toHaveFocus());
    });

    it('undoes and redoes project changes without stealing native field undo', () => {
        renderShell(<input aria-label="Texte local" />);
        act(() => setProjectSetting(face.id, 'specimen.text', 'Version A'));
        const field = screen.getByRole('textbox', { name: 'Texte local' });
        field.focus();

        fireEvent.keyDown(field, { key: 'z', metaKey: true });
        let workspace = JSON.parse(localStorage.getItem(WORKSPACE_KEY) ?? '{}') as ProjectWorkspace;
        expect(workspace.projects[0].settings['specimen.text']).toBe('Version A');

        field.blur();
        fireEvent.keyDown(window, { key: 'z', metaKey: true });
        workspace = JSON.parse(localStorage.getItem(WORKSPACE_KEY) ?? '{}') as ProjectWorkspace;
        expect(workspace.projects[0].settings['specimen.text']).toBeUndefined();

        fireEvent.keyDown(window, { key: 'z', metaKey: true, shiftKey: true });
        workspace = JSON.parse(localStorage.getItem(WORKSPACE_KEY) ?? '{}') as ProjectWorkspace;
        expect(workspace.projects[0].settings['specimen.text']).toBe('Version A');
    });

    it('marks redo as disabled without fading the control', () => {
        renderShell(<p>Contenu</p>);
        fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
        const redo = screen.getByRole('button', {
            name: 'Rétablir la dernière modification du projet',
        });
        expect(redo).toBeDisabled();
        expect(redo.className).not.toMatch(/opacity-/);
        expect(redo.className).toMatch(/ink-muted/);
    });

    it('opens the global command palette from a field and navigates to a filtered room', async () => {
        const onRoom = vi.fn();
        render(
            <AtelierShell
                room="specimen"
                onRoom={onRoom}
                face={face}
                onFace={vi.fn()}
                onStep={vi.fn()}
            >
                <input aria-label="Champ local" />
            </AtelierShell>
        );
        const localField = screen.getByRole('textbox', { name: 'Champ local' });
        localField.focus();

        fireEvent.keyDown(localField, { key: 'k', ctrlKey: true });

        const dialog = screen.getByRole('dialog', { name: 'Palette de commandes' });
        const search = within(dialog).getByRole('searchbox', {
            name: 'Rechercher une salle ou une commande',
        });
        fireEvent.change(search, { target: { value: 'Neural' } });
        fireEvent.click(within(dialog).getByRole('button', { name: /19.*Neural/ }));

        expect(onRoom).toHaveBeenCalledWith('neural');
        await waitFor(() =>
            expect(
                screen.queryByRole('dialog', { name: 'Palette de commandes' })
            ).not.toBeInTheDocument()
        );
    });

    it('opens reference fonts from the command palette', async () => {
        renderShell(<p>Contenu</p>);

        fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
        const palette = screen.getByRole('dialog', { name: 'Palette de commandes' });
        const search = within(palette).getByRole('searchbox', {
            name: 'Rechercher une salle ou une commande',
        });
        fireEvent.change(search, { target: { value: 'référence' } });
        fireEvent.click(within(palette).getByRole('button', { name: 'Polices de référence' }));

        await waitFor(() =>
            expect(
                screen.queryByRole('dialog', { name: 'Palette de commandes' })
            ).not.toBeInTheDocument()
        );
        expect(
            await screen.findByRole('dialog', { name: 'Polices de référence' }, { timeout: 4000 })
        ).toBeVisible();
    });

    it('keeps the mobile room dialog out of the tree until Salles is opened', () => {
        const viewport = stubMatchMedia(false);
        try {
            renderShell(<p>Contenu</p>);
            expect(
                screen.queryByRole('dialog', { name: 'Salles du cours' })
            ).not.toBeInTheDocument();
            expect(
                screen.queryByRole('combobox', { name: 'Face du cours' })
            ).not.toBeInTheDocument();
        } finally {
            viewport.restore();
        }
    });

    it('opens the mobile room dialog and closes it after a selection', () => {
        const viewport = stubMatchMedia(false);
        const onRoom = vi.fn();
        try {
            render(
                <AtelierShell
                    room="specimen"
                    onRoom={onRoom}
                    face={face}
                    onFace={vi.fn()}
                    onStep={vi.fn()}
                >
                    <p>Contenu</p>
                </AtelierShell>
            );

            fireEvent.click(screen.getByRole('button', { name: 'Salles' }));
            const dialog = screen.getByRole('dialog', { name: 'Salles du cours' });
            expect(dialog).toHaveAttribute('open');
            expect(screen.getAllByRole('navigation', { name: 'Salles du cours' })).toHaveLength(1);
            expect(screen.getByRole('combobox', { name: 'Face du cours' })).toBeVisible();

            fireEvent.click(within(dialog).getByRole('button', { name: '01 Ductus' }));

            expect(onRoom).toHaveBeenCalledWith('ductus');
            expect(
                screen.queryByRole('dialog', { name: 'Salles du cours' })
            ).not.toBeInTheDocument();
            expect(
                screen.queryByRole('navigation', { name: 'Salles du cours' })
            ).not.toBeInTheDocument();
            expect(
                screen.queryByRole('combobox', { name: 'Face du cours' })
            ).not.toBeInTheDocument();
        } finally {
            viewport.restore();
        }
    });

    it('replaces the mobile room dialog with help instead of stacking modals', () => {
        const viewport = stubMatchMedia(false);
        try {
            renderShell(<p>Contenu</p>);
            fireEvent.click(screen.getByRole('button', { name: 'Salles' }));
            expect(screen.getByRole('dialog', { name: 'Salles du cours' })).toHaveAttribute('open');

            fireEvent.click(
                screen.getByRole('button', { name: 'Afficher les raccourcis clavier' })
            );

            expect(
                screen.queryByRole('dialog', { name: 'Salles du cours' })
            ).not.toBeInTheDocument();
            expect(screen.getByRole('dialog', { name: 'Raccourcis clavier' })).toHaveAttribute(
                'open'
            );
            expect(screen.getAllByRole('dialog')).toHaveLength(1);
        } finally {
            viewport.restore();
        }
    });

    it('closes an open mobile dialog when the viewport becomes desktop', () => {
        const viewport = stubMatchMedia(false);
        try {
            renderShell(<p>Contenu</p>);
            fireEvent.click(screen.getByRole('button', { name: 'Salles' }));
            expect(screen.getByRole('dialog', { name: 'Salles du cours' })).toHaveAttribute('open');

            viewport.setMatches(true);

            expect(
                screen.queryByRole('dialog', { name: 'Salles du cours' })
            ).not.toBeInTheDocument();
            expect(screen.getAllByRole('navigation', { name: 'Salles du cours' })).toHaveLength(1);
            expect(document.body.style.overflow).toBe('');
        } finally {
            viewport.restore();
        }
    });

    it('focuses the new course content after a room selection', async () => {
        const viewport = stubMatchMedia(true);
        try {
            function Harness() {
                const [room, setRoom] = useState<'specimen' | 'ductus'>('specimen');
                return (
                    <AtelierShell
                        room={room}
                        onRoom={next => setRoom(next as 'specimen' | 'ductus')}
                        face={face}
                        onFace={vi.fn()}
                        onStep={vi.fn()}
                    >
                        <h1>{room === 'specimen' ? 'Spécimen' : 'Ductus'}</h1>
                    </AtelierShell>
                );
            }

            render(<Harness />);
            fireEvent.click(screen.getByRole('button', { name: '01 Ductus' }));

            await waitFor(() => expect(screen.getByRole('main')).toHaveFocus());
            expect(screen.getByRole('heading', { name: 'Ductus' })).toBeVisible();
        } finally {
            viewport.restore();
        }
    });
});
