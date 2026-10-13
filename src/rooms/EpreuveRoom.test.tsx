import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { FACES } from '../data/library';
import { EpreuveRoom } from './EpreuveRoom';
import { loadProjectFont, saveProjectFont } from '../lib/project-assets';
import { createProject, getWorkspaceSnapshot } from '../lib/project-workspace';
import { MAX_FONT_IMPORT_BYTES } from '../lib/import-limits';

vi.mock('../lib/font-outline', () => ({ useFaceOutline: () => ({ status: 'loading' }) }));
vi.mock('../lib/compile-font', () => ({
    compileOpenTypeAsync: vi.fn(),
    useCompiledFace: () => null,
}));
vi.mock('../lib/ttf-cover', () => ({
    charsInTtfAsync: async () => new Set(['n']),
}));
vi.mock('../lib/project-assets', () => ({ loadProjectFont: vi.fn(), saveProjectFont: vi.fn() }));

afterEach(() => {
    vi.resetAllMocks();
});

function deferred<T>() {
    let resolve!: (value: T) => void;
    const promise = new Promise<T>(done => {
        resolve = done;
    });
    return { promise, resolve };
}

it('keeps a newly imported font when its save is slower than the initial storage read', async () => {
    const load = deferred<null>();
    const save = deferred<boolean>();
    vi.mocked(loadProjectFont).mockReturnValue(load.promise);
    vi.mocked(saveProjectFont).mockReturnValue(save.promise);
    const { container } = render(<EpreuveRoom face={FACES[0]} />);
    const file = new File([new Uint8Array([0, 1])], 'Essai.ttf', { type: 'font/ttf' });
    fireEvent.change(container.querySelector('input[type="file"]')!, { target: { files: [file] } });
    await waitFor(() => expect(saveProjectFont).toHaveBeenCalledOnce());
    await act(async () => {
        load.resolve(null);
        await load.promise;
    });
    await act(async () => {
        save.resolve(true);
        await save.promise;
    });
    expect(screen.getByRole('status')).toHaveTextContent('Essai.ttf est conservé');
    expect(screen.getByText(/Fichier déposé\./)).toBeVisible();
});

it('does not select an old upload in a newly activated project', async () => {
    vi.mocked(loadProjectFont).mockResolvedValue(null);
    vi.mocked(saveProjectFont).mockResolvedValue(true);
    const read = deferred<ArrayBuffer>();
    const file = new File([], 'Ancien.ttf', { type: 'font/ttf' });
    vi.spyOn(file, 'arrayBuffer').mockReturnValue(read.promise);
    const { container } = render(<EpreuveRoom face={FACES[0]} />);
    fireEvent.change(container.querySelector('input[type="file"]')!, { target: { files: [file] } });
    let nextId = '';
    act(() => {
        nextId = createProject('garamond', 'Nouveau projet')!.id;
    });
    await act(async () => {
        read.resolve(new ArrayBuffer(2));
        await read.promise;
    });
    const next = getWorkspaceSnapshot().workspace.projects.find(project => project.id === nextId)!;
    expect(next.settings['proof.source']).not.toBe('fichier');
    expect(screen.queryByText(/Ancien.ttf/)).not.toBeInTheDocument();
});

it('rejects an oversized font before reading or saving it', async () => {
    vi.mocked(loadProjectFont).mockResolvedValue(null);
    const file = new File([], 'Enorme.ttf', { type: 'font/ttf' });
    Object.defineProperty(file, 'size', { value: MAX_FONT_IMPORT_BYTES + 1 });
    const read = vi.spyOn(file, 'arrayBuffer');
    const { container } = render(<EpreuveRoom face={FACES[0]} />);

    fireEvent.change(container.querySelector('input[type="file"]')!, {
        target: { files: [file] },
    });

    expect(await screen.findByRole('alert')).toHaveTextContent(/limite d’import de 16 Mio/);
    expect(read).not.toHaveBeenCalled();
    expect(saveProjectFont).not.toHaveBeenCalled();
});
