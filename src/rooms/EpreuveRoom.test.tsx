import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { FACES } from '../data/library';
import { EpreuveRoom } from './EpreuveRoom';
import { loadProjectFont, saveProjectFont } from '../lib/project-assets';
import { createProject, getWorkspaceSnapshot, patchActiveProject } from '../lib/project-workspace';
import { compileOpenTypeAsync, useCompiledFace } from '../lib/compile-font';
import { downloadBlob } from '../lib/zip-store';
import { MAX_FONT_IMPORT_BYTES } from '../lib/import-limits';

const outline = vi.hoisted(() => ({ current: { status: 'loading' } as unknown }));
vi.mock('../lib/font-outline', () => ({ useFaceOutline: () => outline.current }));
vi.mock('../lib/zip-store', () => ({ downloadBlob: vi.fn() }));
vi.mock('../lib/compile-font', () => ({
    compileOpenTypeAsync: vi.fn(),
    useCompiledFace: vi.fn(() => null),
}));
vi.mock('../lib/ttf-cover', () => ({
    charsInTtfAsync: async () => new Set(['n']),
}));
vi.mock('../lib/project-assets', () => ({ loadProjectFont: vi.fn(), saveProjectFont: vi.fn() }));

afterEach(() => {
    vi.resetAllMocks();
    outline.current = { status: 'loading' };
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

it('proofs the draft with the kerning pairs of the project, on screen and in the HTML file', async () => {
    vi.mocked(loadProjectFont).mockResolvedValue(null);
    vi.mocked(compileOpenTypeAsync).mockResolvedValue(new ArrayBuffer(4));
    outline.current = {
        status: 'ready',
        face: {
            metrics: { unitsPerEm: 1000, ascent: 800, descent: -200 },
            hasGlyph: () => true,
        },
    };
    const face = FACES[0];
    const glyph = (char: string) => ({
        char,
        advance: 600,
        source: 'construction' as const,
        commands: [
            { command: 'moveTo' as const, args: [40, 0] },
            { command: 'lineTo' as const, args: [500, 0] },
            { command: 'lineTo' as const, args: [300, 700] },
            { command: 'closePath' as const, args: [] },
        ],
    });
    const regular = [{ left: 'A', right: 'V', value: -80 }];
    createProject(face.id, 'Épreuve crénée');
    patchActiveProject(face.id, {
        glyphs: [glyph('A'), glyph('V')],
        bold: [],
        kerning: { regular, bold: [] },
    });
    render(<EpreuveRoom face={face} />);
    expect(vi.mocked(useCompiledFace).mock.lastCall?.[3]).toEqual(regular);

    fireEvent.click(screen.getByRole('button', { name: /brouillon/i }));
    expect(screen.getByText(/Paires de crénage incluses : 1\./)).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: /HTML/ }));
    await waitFor(() => expect(downloadBlob).toHaveBeenCalledOnce());
    expect(vi.mocked(compileOpenTypeAsync).mock.lastCall?.[3]).toEqual({ kerning: regular });
});
