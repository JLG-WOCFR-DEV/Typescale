import { act, fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { FACES } from '../data/library';
import { i18n } from '../i18n/config';
import {
    createProject,
    getActiveProject,
    setActiveProject,
    setProjectSetting,
} from '../lib/project-workspace';
import { EditorialWorkshop } from './EditorialWorkshop';

/**
 * Print preparation waits for fonts, then for one animation frame per step (measure, then
 * print). Faking only the frames lets each test drive every step under `act` until none is
 * pending, instead of racing a wall-clock `waitFor` timeout on a loaded machine.
 */
function fakeAnimationFrames() {
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame'] });
}

async function runPendingAnimationFrames() {
    do {
        await act(async () => {
            await vi.runAllTimersAsync();
        });
    } while (vi.getTimerCount() > 0);
}

it('starts collapsed, retains declared progress across rooms and uses the current family in links', () => {
    const { unmount } = render(<EditorialWorkshop face={FACES[0]} room="maquette" />);
    const guide = screen.getByText('Parcours éditorial').closest('details');
    expect(guide).not.toHaveAttribute('open');
    fireEvent.click(
        screen.getByRole('checkbox', { name: 'J’ai justifié ma maquette', hidden: true })
    );
    expect(getActiveProject('garamond')?.settings['editorial.guide.maquette.completed']).toBe(true);
    expect(screen.getByRole('link', { name: 'Ouvrir Livre', hidden: true })).toHaveAttribute(
        'href',
        '#/livre/garamond'
    );
    unmount();
    render(<EditorialWorkshop face={FACES[0]} room="livre" />);
    expect(
        screen.getByRole('checkbox', { name: 'J’ai justifié ma maquette', hidden: true })
    ).toBeChecked();
    expect(screen.getByText('1 / 3 étapes déclarées terminées')).toBeInTheDocument();
});

it('ignores invalid completion values and preserves English labels and the course family', async () => {
    setProjectSetting('jenson', 'editorial.guide.livre.completed', 'true');
    await i18n.changeLanguage('en');
    render(<EditorialWorkshop face={FACES[1]} room="edition" />);
    expect(screen.getByRole('link', { name: 'Open Book', hidden: true })).toHaveAttribute(
        'href',
        '#/livre/jenson'
    );
    expect(
        screen.getByRole('checkbox', { name: 'I have checked the whole chapter', hidden: true })
    ).not.toBeChecked();
    expect(screen.getByRole('button', { name: 'Print the shared proof' })).toBeEnabled();
});

it('prints every measured spread with all observations, settings and complete editorial text', async () => {
    const scrollWidth = vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(1262);
    let printed = '';
    let folios: string[] = [];
    let sheets = 0;
    const print = vi.spyOn(window, 'print').mockImplementation(() => {
        const proof = document.querySelector('.editorial-print-document');
        printed = proof?.textContent ?? '';
        folios = [...document.querySelectorAll('.editorial-print-spread .editorial-folio')].map(
            e => e.textContent ?? ''
        );
        sheets = document.querySelectorAll('.editorial-print-spread').length;
    });
    try {
        setProjectSetting(
            'garamond',
            'editorial.text',
            'Première partie.\n\nDeuxième partie.\n\nDernier passage complet.'
        );
        for (const room of ['maquette', 'livre', 'edition'])
            setProjectSetting('garamond', `editorial.${room}.observation`, `Observation ${room}`);
        setProjectSetting('garamond', 'editorial.guide.maquette.completed', true);
        fakeAnimationFrames();
        render(<EditorialWorkshop face={FACES[0]} room="edition" />);
        fireEvent.click(screen.getByRole('button', { name: 'Imprimer l’épreuve commune' }));
        await runPendingAnimationFrames();
        expect(print).toHaveBeenCalledTimes(1);
        expect(folios).toEqual(['1', '2', '3']);
        expect(sheets).toBe(2);
        expect(printed).toContain('Dernier passage complet.');
        expect(printed).toContain('A5 · 148 × 210 mm');
        expect(printed).toContain('Observation maquette');
        expect(printed).toContain('Observation livre');
        expect(printed).toContain('Observation edition');
        expect(printed).toContain('Substitution de référence');
        expect(printed).toContain('EB Garamond');
    } finally {
        vi.useRealTimers();
        scrollWidth.mockRestore();
        print.mockRestore();
    }
});

it('isolates journey progress by project and restores the original progress on selection', () => {
    render(<EditorialWorkshop face={FACES[0]} room="edition" />);
    fireEvent.click(
        screen.getByRole('checkbox', { name: 'J’ai justifié ma maquette', hidden: true })
    );
    const original = getActiveProject('garamond');
    expect(original).not.toBeNull();
    act(() => {
        createProject('garamond', 'Second projet');
    });
    expect(
        screen.getByRole('checkbox', { name: 'J’ai justifié ma maquette', hidden: true })
    ).not.toBeChecked();
    act(() => {
        setActiveProject('garamond', original?.id ?? 'missing');
    });
    expect(
        screen.getByRole('checkbox', { name: 'J’ai justifié ma maquette', hidden: true })
    ).toBeChecked();
});

it('waits for font loading before requesting print and cancels a preparation on unmount', async () => {
    let resolve!: () => void;
    const ready = new Promise<void>(done => {
        resolve = done;
    });
    const descriptor = Object.getOwnPropertyDescriptor(document, 'fonts');
    Object.defineProperty(document, 'fonts', {
        configurable: true,
        value: { ready, addEventListener: vi.fn(), removeEventListener: vi.fn() },
    });
    const print = vi.spyOn(window, 'print').mockImplementation(() => undefined);
    try {
        const { unmount } = render(<EditorialWorkshop face={FACES[0]} room="edition" />);
        fireEvent.click(screen.getByRole('button', { name: 'Imprimer l’épreuve commune' }));
        expect(screen.getByRole('button', { name: 'Préparation de l’épreuve…' })).toBeDisabled();
        expect(print).not.toHaveBeenCalled();
        unmount();
        await act(async () => {
            resolve();
            await ready;
        });
        expect(print).not.toHaveBeenCalled();
        expect(document.querySelector('.editorial-print-document')).toBeNull();
    } finally {
        if (descriptor) Object.defineProperty(document, 'fonts', descriptor);
        else Reflect.deleteProperty(document, 'fonts');
        print.mockRestore();
    }
});

it('announces print failure while leaving the project usable', async () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => {
        throw new Error('Printing unavailable');
    });
    try {
        fakeAnimationFrames();
        render(<EditorialWorkshop face={FACES[0]} room="edition" />);
        fireEvent.click(screen.getByRole('button', { name: 'Imprimer l’épreuve commune' }));
        await runPendingAnimationFrames();
        expect(screen.getByRole('alert')).toHaveTextContent('Réessayez');
        expect(screen.getByRole('button', { name: 'Imprimer l’épreuve commune' })).toBeEnabled();
        expect(document.querySelector('.editorial-print-document')).toBeNull();
    } finally {
        vi.useRealTimers();
        print.mockRestore();
    }
});

it('prevents an empty text from producing an empty proof', () => {
    setProjectSetting('garamond', 'editorial.text', '   ');
    render(<EditorialWorkshop face={FACES[0]} room="maquette" />);
    expect(screen.getByRole('button', { name: 'Imprimer l’épreuve commune' })).toBeDisabled();
});
