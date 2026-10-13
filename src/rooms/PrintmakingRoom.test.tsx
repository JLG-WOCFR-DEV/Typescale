import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { FACES } from '../data/library';
import { i18n } from '../i18n/config';
import {
    createProject,
    getActiveProject,
    getWorkspaceSnapshot,
    resetWorkspaceStoreForTests,
    setActiveProject,
    setProjectSetting,
} from '../lib/project-workspace';
import { downloadBlob } from '../lib/zip-store';
import { PrintmakingRoom } from './PrintmakingRoom';

vi.mock('../lib/zip-store', () => ({ downloadBlob: vi.fn() }));

it('reveals a real knockout on the background separation and isolates the print passes', () => {
    const { container } = render(<PrintmakingRoom face={FACES[0]} />);
    fireEvent.change(screen.getByLabelText(/Séparation affichée/), { target: { value: 'blue' } });
    expect(container.querySelector('[data-ink="blue"] rect')).not.toHaveAttribute('mask');
    expect(container.querySelector('[data-ink="red"]')).toBeNull();
    fireEvent.click(screen.getByRole('checkbox', { name: /Conserver les encres/ }));
    expect(container.querySelector('[data-ink="blue"] rect')).toHaveAttribute(
        'mask',
        expect.stringContaining('reserve')
    );
    fireEvent.change(screen.getByLabelText(/Séparation affichée/), { target: { value: 'all' } });
    fireEvent.click(screen.getByRole('radio', { name: 'Repiquage seul' }));
    expect(container.querySelector('[data-ink]')).toBeNull();
    expect(container.querySelector('[data-pass="reprint"]')).not.toBeNull();
    fireEvent.click(screen.getByRole('radio', { name: 'Premier tirage seul' }));
    expect(container.querySelector('[data-pass="reprint"]')).toBeNull();
    expect(container.querySelectorAll('[data-ink]')).toHaveLength(2);
});

it('moves separate inks but keeps single-ink type and background registered together', () => {
    const { container } = render(<PrintmakingRoom face={FACES[0]} />);
    fireEvent.change(screen.getByLabelText(/Défaut de repérage simulé/), {
        target: { value: '1' },
    });
    expect(container.querySelector('[data-ink="blue"]')).toHaveAttribute(
        'transform',
        'translate(0 0)'
    );
    expect(container.querySelector('[data-ink="red"]')).toHaveAttribute(
        'transform',
        'translate(1 0)'
    );
    fireEvent.click(screen.getByRole('radio', { name: 'Noir et blanc' }));
    expect(container.querySelector('[data-ink="k"]')).toHaveAttribute(
        'transform',
        'translate(0 0)'
    );
    expect(container.querySelector('[data-pass="reprint"]')).toHaveAttribute(
        'transform',
        'translate(1 0)'
    );
});

it('persists 20,000 observation characters, refuses an excess and reloads the accepted value', () => {
    const { unmount } = render(<PrintmakingRoom face={FACES[0]} />);
    const observation = screen.getByLabelText(/Mes observations d’impression/);
    expect(observation).toHaveAttribute('maxlength', '20000');
    fireEvent.change(observation, { target: { value: 'x'.repeat(20000) } });
    fireEvent.change(observation, { target: { value: 'x'.repeat(20001) } });
    expect(screen.getByRole('alert')).toHaveTextContent('La valeur précédente');
    expect(getActiveProject('garamond')?.settings['printmaking.observation']).toHaveLength(20000);
    unmount();
    resetWorkspaceStoreForTests();
    render(<PrintmakingRoom face={FACES[0]} />);
    expect(screen.getByLabelText(/Mes observations d’impression/)).toHaveValue('x'.repeat(20000));
});

it('keeps checks and settings separate for each project and ignores a string completion', () => {
    setProjectSetting('garamond', 'printmaking.check.proof', 'true');
    render(<PrintmakingRoom face={FACES[0]} />);
    const check = screen.getByRole('checkbox', { name: /Format fini/ });
    expect(screen.getByRole('checkbox', { name: /bon à tirer traité/ })).not.toBeChecked();
    fireEvent.click(check);
    const original = getActiveProject('garamond');
    act(() => {
        createProject('garamond', 'Autre projet');
    });
    expect(check).not.toBeChecked();
    act(() => {
        setActiveProject('garamond', original?.id ?? 'missing');
    });
    expect(check).toBeChecked();
});

it('exports project context and declared checks with explicit simulation limits', async () => {
    vi.mocked(downloadBlob).mockClear();
    setProjectSetting('garamond', 'editorial.text', 'Chapitre complet.');
    render(<PrintmakingRoom face={FACES[0]} />);
    fireEvent.click(screen.getByRole('checkbox', { name: /Format fini/ }));
    fireEvent.change(screen.getByLabelText(/Mes observations d’impression/), {
        target: { value: 'Réserve observée.' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Exporter JSON' }));
    expect(downloadBlob).toHaveBeenCalledTimes(1);
    const blob = vi.mocked(downloadBlob).mock.calls[0][0];
    const json = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsText(blob);
    });
    expect(JSON.parse(json)).toMatchObject({
        faceId: 'garamond',
        editorialText: 'Chapitre complet.',
        observation: 'Réserve observée.',
        declaredChecks: ['paper'],
        limitations: { printableSeparations: false, printApproval: false, iccProfile: false },
    });
    expect(screen.getByRole('link', { name: /Revenir à Édition/ })).toHaveAttribute(
        'href',
        '#/edition/garamond'
    );
});

it('does not evict projects or announce saved work when no project is available', () => {
    for (let i = 0; i < 100; i++) createProject('garamond', `Projet ${i}`);
    const ids = getWorkspaceSnapshot().workspace.projects.map(project => project.id);
    render(<PrintmakingRoom face={FACES[1]} />);
    expect(screen.getByRole('button', { name: 'Exporter JSON' })).toBeDisabled();
    expect(screen.getByLabelText(/Mes observations d’impression/)).toBeDisabled();
    expect(screen.queryByText('Sauvegardé localement')).not.toBeInTheDocument();
    expect(getWorkspaceSnapshot().workspace.projects.map(project => project.id)).toEqual(ids);
});

it('announces memory-only storage and retains the latest comparison for export', () => {
    render(<PrintmakingRoom face={FACES[0]} />);
    const write = vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
        throw new Error('unavailable');
    });
    try {
        fireEvent.change(screen.getByLabelText(/Mes observations d’impression/), {
            target: { value: 'En mémoire.' },
        });
        expect(screen.getByText(/Mémoire seulement/)).toBeInTheDocument();
        expect(screen.getByLabelText(/Mes observations d’impression/)).toHaveValue('En mémoire.');
        expect(screen.getByRole('button', { name: 'Exporter JSON' })).toBeEnabled();
    } finally {
        write.mockRestore();
    }
});

it('uses arrow-key selection and English copy without changing the family link', async () => {
    await i18n.changeLanguage('en');
    const user = userEvent.setup();
    render(<PrintmakingRoom face={FACES[0]} />);
    const spot = screen.getByRole('radio', { name: 'Two spot inks' });
    spot.focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: 'CMYK process colour' })).toHaveFocus();
    expect(getActiveProject('garamond')?.settings['printmaking.mode']).toBe('cmyk');
    expect(screen.getByRole('link', { name: /Return to Editing/ })).toHaveAttribute(
        'href',
        '#/edition/garamond'
    );
    expect(screen.getByRole('heading', { name: 'From page to inks' })).toBeInTheDocument();
});
