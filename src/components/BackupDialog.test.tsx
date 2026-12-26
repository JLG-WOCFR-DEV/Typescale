import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { parseAndVerifyAtelierBackup } from '../lib/atelier-backup';
import {
    createProject,
    createProjectRevision,
    patchActiveProject,
    setActiveProject,
    setProjectSetting,
    WORKSPACE_KEY,
} from '../lib/project-workspace';
import { downloadBlob } from '../lib/zip-store';
import { BackupDialog } from './BackupDialog';
import { WorkspaceNotice } from './WorkspaceNotice';

vi.mock('../lib/zip-store', () => ({ downloadBlob: vi.fn() }));

afterEach(() => {
    vi.restoreAllMocks();
    vi.mocked(downloadBlob).mockClear();
});

describe('BackupDialog and memory-only access (0.2)', () => {
    it('keeps the full backup button accessible in memory-only mode and exports the in-memory copy', async () => {
        const first = createProject('garamond', 'Garamond TD')!;
        createProjectRevision(first.id, 'Jalon initial');
        const second = createProject('garamond', 'Garamond TD')!;
        setActiveProject('garamond', second.id);

        vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
            throw new DOMException('QuotaExceededError', 'QuotaExceededError');
        });
        patchActiveProject('garamond', { familyName: 'Garamond TD' });
        setProjectSetting('garamond', 'fonte.note', 'Observation accentuée en mémoire : éàœ');

        const onOpenBackup = vi.fn();
        render(<WorkspaceNotice onOpenBackup={onOpenBackup} />);

        const openBtn = screen.getByRole('button', { name: 'Sauvegarder tout l’atelier' });
        expect(openBtn).toBeEnabled();
        fireEvent.click(openBtn);
        expect(onOpenBackup).toHaveBeenCalledTimes(1);

        const onClose = vi.fn();
        render(<BackupDialog onClose={onClose} />);

        await waitFor(() => {
            expect(
                screen.getByText(/Relecture sans écriture validée : conforme à l’état courant/i)
            ).toBeInTheDocument();
        });
        expect(
            screen.getByText(/Mode mémoire actif : cette sauvegarde inclut vos modifications/i)
        ).toBeInTheDocument();

        const downloadBtn = screen.getByRole('button', {
            name: 'Télécharger la sauvegarde (.json)',
        });
        expect(downloadBtn).toBeEnabled();
        fireEvent.click(downloadBtn);

        expect(downloadBlob).toHaveBeenCalledTimes(1);
        const [blob, fileName] = vi.mocked(downloadBlob).mock.calls[0];
        expect(fileName).toMatch(/^atelier-sauvegarde-\d{4}-\d{2}-\d{2}\.json$/);
        const text = await blob.text();
        const verified = parseAndVerifyAtelierBackup(text);
        expect(verified.ok).toBe(true);
        if (!verified.ok) throw new Error('Expected valid backup');
        expect(verified.backup.workspace.projects).toHaveLength(2);
        const gotSecond = verified.backup.workspace.projects.find(p => p.id === second.id)!;
        expect(gotSecond.settings['fonte.note']).toBe('Observation accentuée en mémoire : éàœ');
    });

    it('cancels without downloading and rejects truncated files in read-only inspection', async () => {
        createProject('garamond', 'Projet témoin');
        const beforeRaw = localStorage.getItem(WORKSPACE_KEY);
        const onClose = vi.fn();

        render(<BackupDialog onClose={onClose} />);
        await waitFor(() => {
            expect(
                screen.getByText(/Relecture sans écriture validée : conforme à l’état courant/i)
            ).toBeInTheDocument();
        });

        // Verify a truncated file read-only via the file picker
        const input = screen.getByLabelText('Choisir un fichier (.json)') as HTMLInputElement;
        const truncatedFile = new File(
            ['{"format":"atelier-backup-v1","schemaVersion":1,"wo'],
            'tronque.json',
            {
                type: 'application/json',
            }
        );
        fireEvent.change(input, { target: { files: [truncatedFile] } });

        await waitFor(() => {
            expect(screen.getByText(/Archive JSON incomplète ou tronquée/i)).toBeInTheDocument();
        });

        // Cancel closes without triggering any download
        fireEvent.click(screen.getByRole('button', { name: 'Annuler' }));
        expect(onClose).toHaveBeenCalledTimes(1);
        expect(downloadBlob).not.toHaveBeenCalled();
        expect(localStorage.getItem(WORKSPACE_KEY)).toBe(beforeRaw);
    });
});
