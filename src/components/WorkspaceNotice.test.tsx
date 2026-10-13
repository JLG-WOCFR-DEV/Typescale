import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
    createProject,
    MAX_TEXT_SETTING_LENGTH,
    resetWorkspaceStoreForTests,
    WORKSPACE_KEY,
} from '../lib/project-workspace';
import { downloadBlob } from '../lib/zip-store';
import { WorkspaceNotice } from './WorkspaceNotice';

vi.mock('../lib/zip-store', () => ({ downloadBlob: vi.fn() }));

describe('workspace recovery notice', () => {
    it('announces recovery and downloads the complete original text', async () => {
        createProject('garamond', 'Projet');
        const workspace = JSON.parse(localStorage.getItem(WORKSPACE_KEY)!);
        workspace.projects[0].settings.note = 'a'.repeat(MAX_TEXT_SETTING_LENGTH + 1);
        const raw = JSON.stringify(workspace);
        localStorage.setItem(WORKSPACE_KEY, raw);
        resetWorkspaceStoreForTests();
        render(<WorkspaceNotice />);
        expect(screen.getByRole('status')).toHaveTextContent('Sauvegarde récupérée');
        fireEvent.click(screen.getByRole('button', { name: 'Télécharger la copie originale' }));
        const [blob, name] = vi.mocked(downloadBlob).mock.calls.at(-1)!;
        expect(name).toBe('atelier-workspace-recovery.json');
        const downloaded = await blob.text();
        expect(downloaded).toBe(raw);
    });
});
