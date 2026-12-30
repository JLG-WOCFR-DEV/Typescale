import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { FACES } from '../data/library';
import { KerningPractice } from '../rooms/KerningPractice';
import { prepareVerifiedAtelierBackup } from './atelier-backup';
import { executeAtelierRestore } from './atelier-restore';
import {
    cloneProjectKerning,
    findKerningValue,
    practiceToFontUnits,
    removeKerningPair,
    upsertKerningPair,
} from './kerning';
import { layoutPersonalWord, PERSONAL_CSS_KERNING_GUARD } from './kerning-layout';
import {
    createProject,
    createProjectRevision,
    getActiveProject,
    getWorkspaceSnapshot,
    importPortableProject,
    parsePortableProject,
    patchActiveProject,
    portableProject,
    redoProjectChange,
    resetWorkspaceStoreForTests,
    restoreProjectRevision,
    undoProjectChange,
} from './project-workspace';
import type { TdGlyph } from './td-outline';

function makeGlyph(char: string, advance: number): TdGlyph {
    return {
        char,
        advance,
        source: 'construction',
        commands: [
            { command: 'moveTo', args: [40, 0] },
            { command: 'lineTo', args: [advance - 40, 0] },
            { command: 'lineTo', args: [advance / 2, 700] },
            { command: 'closePath', args: [] },
        ],
    };
}

const SAMPLE_GLYPHS: TdGlyph[] = [
    makeGlyph('A', 640),
    makeGlyph('V', 620),
    makeGlyph('L', 540),
    makeGlyph('T', 600),
    makeGlyph('o', 520),
    makeGlyph('t', 360),
    makeGlyph('a', 500),
    makeGlyph('l', 280),
];

afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    resetWorkspaceStoreForTests();
});

describe('Project kerning model, layout, and round-trip (4.9)', () => {
    it('converts exercise thousandths of an em explicitly to font units and keeps AV strictly distinct from VA and control pairs', () => {
        expect(practiceToFontUnits(-65, 1000)).toBe(-65);
        expect(practiceToFontUnits(-65, 2048)).toBe(-133);
        expect(practiceToFontUnits(0, 1000)).toBe(0);

        let kerning = upsertKerningPair(undefined, 'regular', {
            left: 'A',
            right: 'V',
            value: -80,
            note: 'Diagonales AV',
        });
        kerning = upsertKerningPair(kerning, 'regular', {
            left: 'T',
            right: 'o',
            value: -45,
        });

        expect(findKerningValue(kerning.regular, 'A', 'V')).toBe(-80);
        expect(findKerningValue(kerning.regular, 'V', 'A')).toBe(0);
        expect(findKerningValue(kerning.regular, 'T', 'o')).toBe(-45);
        expect(findKerningValue(kerning.regular, 'A', 'L')).toBe(0);

        // Layout "AVAL": AV shifts V by -80, VA receives 0, AL (control) receives 0, glyph advances stay untouched!
        const unkerned = layoutPersonalWord('AVAL', SAMPLE_GLYPHS, kerning.regular, {
            applyKerning: false,
        });
        const kerned = layoutPersonalWord('AVAL', SAMPLE_GLYPHS, kerning.regular, {
            applyKerning: true,
        });
        expect(kerned.totalWidth).toBe(unkerned.totalWidth - 80);
        expect(kerned.glyphs.map(g => g.kernBefore)).toEqual([0, -80, 0, 0]);
        expect(kerned.glyphs.map(g => g.advance)).toEqual([640, 620, 640, 540]);

        // Setting VA independently does not change AV
        kerning = upsertKerningPair(kerning, 'regular', { left: 'V', right: 'A', value: -35 });
        const kernedBoth = layoutPersonalWord('AVAL', SAMPLE_GLYPHS, kerning.regular, {
            applyKerning: true,
        });
        expect(kernedBoth.glyphs.map(g => g.kernBefore)).toEqual([0, -80, -35, 0]);
        expect(kernedBoth.totalWidth).toBe(unkerned.totalWidth - 115);

        // Setting AV to 0 deletes AV without touching VA or To
        kerning = upsertKerningPair(kerning, 'regular', { left: 'A', right: 'V', value: 0 });
        expect(findKerningValue(kerning.regular, 'A', 'V')).toBe(0);
        expect(findKerningValue(kerning.regular, 'V', 'A')).toBe(-35);
        expect(findKerningValue(kerning.regular, 'T', 'o')).toBe(-45);

        // Removing VA leaves only To
        kerning = removeKerningPair(kerning, 'regular', 'V', 'A');
        expect(kerning.regular.map(p => `${p.left}${p.right}`)).toEqual(['To']);
    });

    it('supports independent Regular/Bold masters, undo/redo, revisions, portable JSON, and 0.2/0.5 backup round-trip without altering glyph advances', async () => {
        const project = createProject('garamond', 'Garamond Crénage')!;
        patchActiveProject('garamond', {
            glyphs: SAMPLE_GLYPHS,
            bold: SAMPLE_GLYPHS.map(g => ({ ...g, advance: g.advance + 30 })),
        });

        const initialAdvances = getActiveProject('garamond')!.glyphs.map(g => g.advance);

        let k = upsertKerningPair(undefined, 'regular', {
            left: 'A',
            right: 'V',
            value: -80,
            note: 'AV regular',
            sourceFaceId: 'garamond',
            needsReview: true,
        });
        k = upsertKerningPair(k, 'bold', {
            left: 'A',
            right: 'V',
            value: -60,
            note: 'AV bold',
        });
        patchActiveProject('garamond', { kerning: k });

        // Individual advances must never change
        expect(getActiveProject('garamond')!.glyphs.map(g => g.advance)).toEqual(initialAdvances);
        expect(findKerningValue(getActiveProject('garamond')!.kerning!.regular, 'A', 'V')).toBe(
            -80
        );
        expect(findKerningValue(getActiveProject('garamond')!.kerning!.bold, 'A', 'V')).toBe(-60);

        // Save revision, then mutate kerning, then undo/redo and restore revision
        const rev = createProjectRevision(project.id, 'Avant ajustement')!;
        const k2 = upsertKerningPair(k, 'regular', { left: 'T', right: 'o', value: -50 });
        patchActiveProject('garamond', { kerning: k2 });
        expect(findKerningValue(getActiveProject('garamond')!.kerning!.regular, 'T', 'o')).toBe(
            -50
        );

        expect(undoProjectChange(project.id)).toBe(true);
        expect(findKerningValue(getActiveProject('garamond')!.kerning!.regular, 'T', 'o')).toBe(0);
        expect(redoProjectChange(project.id)).toBe(true);
        expect(findKerningValue(getActiveProject('garamond')!.kerning!.regular, 'T', 'o')).toBe(
            -50
        );

        // Portable project round-trip preserves kerning on both masters + revisions
        const exported = portableProject(project.id)!;
        const parsed = parsePortableProject(JSON.stringify(exported));
        if (!parsed) throw new Error('Expected valid portable project with kerning');
        const reimported = importPortableProject('didot', parsed)!;
        expect(findKerningValue(reimported.kerning!.regular, 'A', 'V')).toBe(-80);
        expect(findKerningValue(reimported.kerning!.regular, 'T', 'o')).toBe(-50);
        expect(findKerningValue(reimported.kerning!.bold, 'A', 'V')).toBe(-60);

        // Restore revision removes To and restores AV=-80 only
        expect(restoreProjectRevision(project.id, rev.id)).toBe(true);
        expect(findKerningValue(getActiveProject('garamond')!.kerning!.regular, 'T', 'o')).toBe(0);
        expect(findKerningValue(getActiveProject('garamond')!.kerning!.regular, 'A', 'V')).toBe(
            -80
        );

        // Full 0.2 backup -> 0.5 restore preserves kerning
        const backup = await prepareVerifiedAtelierBackup({ includeProofFontMetadata: false });
        localStorage.clear();
        resetWorkspaceStoreForTests();
        const restored = await executeAtelierRestore(backup.json, { mode: 'replace-all' });
        if (!restored.ok) throw new Error(`Restore failed: ${restored.reason}`);
        const restoredGaramond = getWorkspaceSnapshot().workspace.projects.find(
            p => p.familyName === 'Garamond Crénage'
        )!;
        expect(findKerningValue(restoredGaramond.kerning!.regular, 'A', 'V')).toBe(-80);
        expect(findKerningValue(restoredGaramond.kerning!.bold, 'A', 'V')).toBe(-60);
    });

    it('opens older portable projects and full backups without kerning as an empty pair set', async () => {
        const legacyPortable = {
            format: 'atelier-project-v1',
            sourceFaceId: 'garamond',
            familyName: 'Ancien Projet',
            glyphs: [makeGlyph('A', 640), makeGlyph('V', 620)],
            bold: [],
            settings: {},
            revisions: [],
        };
        const parsed = parsePortableProject(JSON.stringify(legacyPortable));
        if (!parsed) throw new Error('Expected legacy portable project without kerning to parse');
        const imported = importPortableProject('garamond', parsed)!;
        expect(cloneProjectKerning(imported.kerning)).toEqual({ regular: [], bold: [] });

        // Also test older 0.2 backup without kerning property
        const backup = await prepareVerifiedAtelierBackup({ includeProofFontMetadata: false });
        const stripped = JSON.parse(backup.json) as {
            workspace: { projects: Array<Record<string, unknown>> };
        };
        delete stripped.workspace.projects[0].kerning;
        localStorage.clear();
        resetWorkspaceStoreForTests();
        const res = await executeAtelierRestore(JSON.stringify(stripped), { mode: 'replace-all' });
        if (!res.ok) throw new Error(`Legacy backup restore failed: ${res.reason}`);
        expect(cloneProjectKerning(getWorkspaceSnapshot().workspace.projects[0].kerning)).toEqual({
            regular: [],
            bold: [],
        });
    });

    it('transfers an exercise trial into the personal font in KerningPractice, requires review, separates masters, and guards against CSS double kerning', async () => {
        const face = FACES.find(f => f.id === 'garamond') ?? FACES[0];
        createProject(face.id, 'Ma Fonte Perso');
        patchActiveProject(face.id, {
            glyphs: SAMPLE_GLYPHS,
            bold: SAMPLE_GLYPHS,
        });

        render(<KerningPractice face={face} />);

        // Demo samples guard against CSS/native double kerning
        expect(PERSONAL_CSS_KERNING_GUARD.fontKerning).toBe('none');
        expect(PERSONAL_CSS_KERNING_GUARD.fontFeatureSettings).toBe('"kern" 0');

        // Adjust exercise slider to -65 ‰ em and transfer to personal font
        const demoSlider = screen.getByRole('slider', { name: /Correction de la paire/ });
        fireEvent.change(demoSlider, { target: { value: '-65' } });
        const transferBtn = screen.getByRole('button', {
            name: /Transférer AV \(-65 u\) dans ma fonte/i,
        });
        expect(transferBtn).toBeEnabled();
        fireEvent.click(transferBtn);

        // Review warning appears because value came from the course face
        expect(
            screen.getByText(/Valeur importée depuis la face de référence/i)
        ).toBeInTheDocument();
        expect(
            screen.getByRole('img', {
                name: /Ma fonte — crénage du projet.*Corps d’affiche.*AVAL/i,
            })
        ).toBeInTheDocument();
        expect(
            screen.getByRole('img', {
                name: /Ma fonte — crénage du projet.*Corps de lecture.*AVAL/i,
            })
        ).toBeInTheDocument();

        // Mark verified clears the review notice
        fireEvent.click(screen.getByRole('button', { name: 'Marquer vérifiée' }));
        expect(
            screen.queryByText(/Valeur importée depuis la face de référence/i)
        ).not.toBeInTheDocument();

        // Switch to Bold master: starts empty independently of Regular
        fireEvent.click(screen.getByRole('button', { name: 'Bold (700)' }));
        expect(screen.getByText('Aucune paire enregistrée dans ce master.')).toBeInTheDocument();

        // Switch back to Regular: AV is still -65 u, and can be deleted cleanly
        fireEvent.click(screen.getByRole('button', { name: 'Regular (400)' }));
        const projectSlider = screen.getByRole('slider', { name: /Crénage du projet pour AV/i });
        expect(projectSlider).toHaveValue('-65');

        // Delete pair and verify zero pairs remain + glyph advances unchanged
        const deleteButtons = screen.getAllByRole('button', { name: 'Supprimer la paire' });
        fireEvent.click(deleteButtons[0]);
        await waitFor(() => {
            expect(
                screen.getByText('Aucune paire enregistrée dans ce master.')
            ).toBeInTheDocument();
        });
        expect(getActiveProject(face.id)!.glyphs.find(g => g.char === 'A')?.advance).toBe(640);
        expect(getActiveProject(face.id)!.glyphs.find(g => g.char === 'V')?.advance).toBe(620);
    });

    it('never copies the note of the selected pair onto the transferred pair', async () => {
        const face = FACES.find(f => f.id === 'garamond') ?? FACES[0];
        createProject(face.id, 'Notes séparées');
        const kerning = upsertKerningPair(undefined, 'regular', {
            left: 'A',
            right: 'V',
            value: -80,
            note: 'Note de AV',
        });
        patchActiveProject(face.id, {
            glyphs: SAMPLE_GLYPHS,
            bold: SAMPLE_GLYPHS,
            kerning: upsertKerningPair(kerning, 'bold', {
                left: 'T',
                right: 'o',
                value: -20,
                note: 'Note de To en Bold',
            }),
        });
        const pairs = (master: 'regular' | 'bold') => getActiveProject(face.id)!.kerning![master];
        const noteOfTo = (master: 'regular' | 'bold') =>
            pairs(master).find(pair => pair.left === 'T')?.note;

        const { unmount } = render(<KerningPractice face={face} />);
        fireEvent.change(screen.getByRole('combobox', { name: 'Paire à régler' }), {
            target: { value: 'To' },
        });
        fireEvent.change(screen.getByRole('slider', { name: /Correction de la paire/ }), {
            target: { value: '-50' },
        });
        // Changes made in the same tick share one undo step: leave a pause, as a student does.
        const pause = () => act(() => new Promise(resolve => setTimeout(resolve, 10)));
        const transfer = async () => {
            await pause();
            fireEvent.click(screen.getByRole('button', { name: /Transférer To/ }));
            await pause();
        };

        // A new pair starts without a note, even while AV is the selected pair.
        await transfer();
        expect(noteOfTo('regular')).toBeUndefined();
        expect(pairs('regular').find(pair => pair.left === 'A')?.note).toBe('Note de AV');

        // An existing pair keeps its own note in its own master.
        fireEvent.click(screen.getAllByRole('button', { name: 'AV' })[0]);
        fireEvent.click(screen.getByRole('button', { name: 'Bold (700)' }));
        await transfer();
        expect(noteOfTo('bold')).toBe('Note de To en Bold');
        expect(noteOfTo('regular')).toBeUndefined();

        fireEvent.click(screen.getByRole('button', { name: 'Annuler' }));
        expect(pairs('bold').find(pair => pair.left === 'T')?.value).toBe(-20);

        unmount();
        render(<KerningPractice face={face} />);
        expect(noteOfTo('bold')).toBe('Note de To en Bold');
        expect(screen.getAllByText('— Note de AV')).toHaveLength(1);
    });
});
