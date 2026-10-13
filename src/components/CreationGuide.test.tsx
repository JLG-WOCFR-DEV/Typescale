import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { FACES } from '../data/library';
import { placeHash } from '../data/place';
import { i18n } from '../i18n/config';
import {
    getWorkspaceSnapshot,
    resetWorkspaceStoreForTests,
    setProjectSettings,
} from '../lib/project-workspace';
import { CreationGuide } from './CreationGuide';

const fixture = vi.hoisted(() => ({ downloadBlob: vi.fn() }));

vi.mock('../lib/zip-store', async importOriginal => ({
    ...(await importOriginal<typeof import('../lib/zip-store')>()),
    downloadBlob: fixture.downloadBlob,
}));

function activeSettings() {
    const workspace = getWorkspaceSnapshot().workspace;
    return workspace.projects.find(item => item.id === workspace.activeByFace[FACES[0].id])
        ?.settings;
}

describe('CreationGuide', () => {
    beforeEach(async () => {
        localStorage.clear();
        resetWorkspaceStoreForTests();
        fixture.downloadBlob.mockClear();
        await i18n.changeLanguage('fr');
    });

    it('persists mode, stage, observation and self-declared completion per project', async () => {
        render(<CreationGuide face={FACES[0]} onClose={vi.fn()} />);

        fireEvent.click(screen.getByRole('radio', { name: /^Projet éditorial/ }));
        fireEvent.click(screen.getByRole('button', { name: /Définir le jeu de caractères/ }));
        fireEvent.change(screen.getByLabelText('Observation pour ce jalon'), {
            target: { value: 'Vérifier les capitales accentuées.' },
        });
        fireEvent.click(screen.getByLabelText('Je déclare ce jalon effectué'));

        await waitFor(() =>
            expect(activeSettings()).toMatchObject({
                'creationGuide.mode': 'editorial',
                'creationGuide.stage': 'charset',
                'creationGuide.completedMask': 2,
                'creationGuide.observation.charset': 'Vérifier les capitales accentuées.',
            })
        );
        expect(screen.getByText(/ne contrôle ni les contours/)).toBeInTheDocument();
    });

    it('normalizes malformed saved values and keeps a valid stage visible', async () => {
        setProjectSettings(FACES[0].id, {
            'creationGuide.mode': 'invalid',
            'creationGuide.stage': 'invalid',
            'creationGuide.completedMask': 900,
        });

        render(<CreationGuide face={FACES[0]} onClose={vi.fn()} />);

        expect(screen.getByRole('heading', { name: 'Formuler le brief' })).toBeInTheDocument();
        expect(screen.getByRole('radio', { name: /^Découverte/ })).toBeChecked();
        await waitFor(() =>
            expect(activeSettings()).toMatchObject({
                'creationGuide.mode': 'discovery',
                'creationGuide.stage': 'brief',
                'creationGuide.completedMask': 255,
            })
        );
    });

    it('links a milestone to its existing room and closes the guide', () => {
        const onClose = vi.fn();
        render(<CreationGuide face={FACES[0]} onClose={onClose} />);

        fireEvent.click(screen.getByRole('button', { name: /Construire l’espacement/ }));
        const link = screen.getByRole('link', { name: 'Ouvrir la salle Espacement' });
        expect(link).toHaveAttribute('href', placeHash('espace', FACES[0].id));
        fireEvent.click(link);
        expect(onClose).toHaveBeenCalledOnce();
    });

    it('exports all observations and declarations as JSON without a font', async () => {
        render(<CreationGuide face={FACES[0]} onClose={vi.fn()} />);
        fireEvent.change(screen.getByLabelText('Observation pour ce jalon'), {
            target: { value: 'Le brief doit nommer le support.' },
        });
        fireEvent.click(screen.getByLabelText('Je déclare ce jalon effectué'));
        fireEvent.click(screen.getByRole('button', { name: 'Exporter le guide JSON' }));

        expect(fixture.downloadBlob).toHaveBeenCalledOnce();
        const [blob, filename] = fixture.downloadBlob.mock.calls[0] as [Blob, string];
        expect(filename).toBe('atelier-guide-creation-garamond.json');
        const artifact = JSON.parse(await blob.text()) as {
            stages: Array<{ id: string; completed: boolean; observation: string }>;
            includesFontFiles: boolean;
            completionIsSelfDeclared: boolean;
        };
        expect(artifact).toMatchObject({
            includesFontFiles: false,
            completionIsSelfDeclared: true,
        });
        expect(artifact.stages).toHaveLength(8);
        expect(artifact.stages[0]).toMatchObject({
            id: 'brief',
            completed: true,
            observation: 'Le brief doit nommer le support.',
        });
    });
});
