import type { PathCommand } from 'fontkit';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MAX_TEXT_IMPORT_BYTES } from './import-limits';
import {
    MAX_TEXT_SETTING_LENGTH,
    WORKSPACE_KEY,
    createProject,
    createProjectRevision,
    getActiveProject,
    getWorkspaceSnapshot,
    importPortableProject,
    parsePortableProject,
    patchActiveProject,
    portableProject,
    projectsForFace,
    resetWorkspaceStoreForTests,
    setProjectSetting,
} from './project-workspace';
import type { TdGlyph } from './td-outline';

const CHARSET_116 = [
    ...'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789',
    ...'àâäéèêëîïôöùûüÿçœæÀÂÄÉÈÊËÎÏÔÖÙÛÜŸÇŒÆ',
    ...'.,;:!?-–—()[]«»’€%',
].slice(0, 116);

function syntheticCommands(segments: number, offset: number): PathCommand[] {
    const commands: PathCommand[] = [{ command: 'moveTo', args: [80 + offset, 0] }];
    for (let i = 0; i < segments; i += 1) {
        const x = 100 + ((i * 37 + offset) % 420);
        const y = 40 + ((i * 53 + offset) % 620);
        commands.push({
            command: 'bezierCurveTo',
            args: [x - 18, y - 12, x + 18, y + 12, x, y],
        });
    }
    commands.push({ command: 'closePath', args: [] });
    return commands;
}

function syntheticMaster(count: number, segmentsPerGlyph: number, offset: number): TdGlyph[] {
    return CHARSET_116.slice(0, count).map((char, index) => ({
        char,
        advance: 520 + (index % 7) * 20,
        commands: syntheticCommands(segmentsPerGlyph, offset + (index % 11)),
        source: 'construction',
    }));
}

function utf8Bytes(text: string): number {
    return new TextEncoder().encode(text).byteLength;
}

/**
 * Builds a valid portable project JSON whose UTF-16 string length is exact.
 * `fillChar` lets us test pure ASCII (1 UTF-8 byte/char) vs accented UTF-8 (2 bytes/char).
 */
function portableJsonWithExactLength(targetLength: number, fillChar = 'a'): string {
    const settings: Record<string, string> = {};
    const base = {
        format: 'atelier-project-v1' as const,
        sourceFaceId: 'garamond',
        familyName: 'Limite exacte',
        glyphs: [] as TdGlyph[],
        bold: [] as TdGlyph[],
        settings,
        revisions: [] as unknown[],
    };
    const baseLen = JSON.stringify(base).length;
    const chunk = fillChar.repeat(MAX_TEXT_SETTING_LENGTH);
    // Each entry `"pad.000":"<20000 chars>",` adds 20013 chars (or 20012 for the first)
    const perEntry = MAX_TEXT_SETTING_LENGTH + 13;
    const count = Math.max(0, Math.floor((targetLength - baseLen - 20) / perEntry));
    for (let idx = 0; idx < count; idx += 1) {
        settings[`pad.${String(idx).padStart(3, '0')}`] = chunk;
    }
    settings.tail = '';
    const overhead = JSON.stringify(base).length;
    const remaining = targetLength - overhead;
    if (remaining < 0 || remaining > MAX_TEXT_SETTING_LENGTH) {
        throw new Error(`Unable to hit exact length ${targetLength} (remaining=${remaining})`);
    }
    settings.tail = fillChar.repeat(remaining);
    const json = JSON.stringify(base);
    if (json.length !== targetLength) {
        throw new Error(`Expected length ${targetLength}, got ${json.length}`);
    }
    return json;
}

afterEach(() => {
    vi.restoreAllMocks();
});

describe('Ticket 0.1 — Reproduire les limites de sauvegarde', () => {
    it('R1 : distingue deux projets homonymes, préserve ordre des jalons et projet voisin intact', () => {
        const neighbor = createProject('jenson', 'Voisin Jenson')!;
        setProjectSetting('jenson', 'composition.note', 'Marqueur voisin — intact');

        const first = createProject('garamond', 'Atelier Homonyme')!;
        patchActiveProject('garamond', {
            glyphs: syntheticMaster(2, 6, 0),
            bold: syntheticMaster(2, 6, 30),
        });
        setProjectSetting('garamond', 'composition.note', 'Note A — épreuve « à l’œil »');
        createProjectRevision(first.id, 'Jalon A1 — initial');
        createProjectRevision(first.id, 'Jalon A2 — affiné');

        const second = createProject('garamond', 'Atelier Homonyme')!;
        patchActiveProject('garamond', {
            glyphs: syntheticMaster(2, 6, 15),
            bold: syntheticMaster(2, 6, 45),
        });
        setProjectSetting('garamond', 'composition.note', 'Note B — cœur & cætera');
        createProjectRevision(second.id, 'Jalon B1');

        const raw = localStorage.getItem(WORKSPACE_KEY);
        expect(raw).not.toBeNull();

        // Reload simulation
        resetWorkspaceStoreForTests();
        const active = getActiveProject('garamond');
        expect(active?.id).toBe(second.id);
        expect(active?.settings['composition.note']).toBe('Note B — cœur & cætera');

        const garamondProjects = projectsForFace('garamond');
        expect(garamondProjects).toHaveLength(2);
        expect(garamondProjects.map(p => p.familyName)).toEqual([
            'Atelier Homonyme',
            'Atelier Homonyme',
        ]);
        const reloadedFirst = garamondProjects.find(p => p.id === first.id)!;
        expect(reloadedFirst.settings['composition.note']).toBe('Note A — épreuve « à l’œil »');
        expect(reloadedFirst.revisions.map(r => r.label)).toEqual([
            'Jalon A2 — affiné',
            'Jalon A1 — initial',
        ]);
        expect(reloadedFirst.glyphs[0].commands[0].args).not.toEqual(
            active?.glyphs[0].commands[0].args
        );

        const reloadedNeighbor = getActiveProject('jenson');
        expect(reloadedNeighbor?.id).toBe(neighbor.id);
        expect(reloadedNeighbor?.settings['composition.note']).toBe('Marqueur voisin — intact');
    });

    it('R2 : mesure 2 et 116 glyphes (2 masters, 0/1/20 jalons, accents) et prouve le refus d’auto-réouverture de l’export indenté', () => {
        // 1) Compact project with 2 glyphs + accents + 1 revision round-trips cleanly
        const small = createProject('garamond', 'Épreuve « non »')!;
        patchActiveProject('garamond', {
            glyphs: syntheticMaster(2, 8, 0),
            bold: syntheticMaster(2, 8, 25),
        });
        setProjectSetting(
            'garamond',
            'specimen.text',
            'Voix ambiguë d’un cœur qui au zéphyr préfère les jattes de kiwi.'
        );
        createProjectRevision(small.id, 'Jalon accentué — éàçœ');
        const smallPortable = portableProject(small.id)!;
        const smallIndented = `${JSON.stringify(smallPortable, null, 2)}\n`;
        const reparsedSmall = parsePortableProject(smallIndented);
        expect(reparsedSmall).not.toBeNull();
        expect(reparsedSmall?.revisions[0].label).toBe('Jalon accentué — éàçœ');
        const reimported = importPortableProject('garamond', reparsedSmall!);
        expect(reimported).not.toBeNull();
        expect(reimported?.glyphs).toHaveLength(2);

        // 2) 116 glyphs × 2 masters × 20 revisions (simple 7-curve contours, ~9 commands/glyph):
        // fits in compact workspace (< 8 MiB) but indented *-atelier.json export exceeds 8 MiB!
        resetWorkspaceStoreForTests();
        localStorage.clear();
        const neighbor = createProject('jenson', 'Voisin intact')!;
        const full = createProject('garamond', 'Famille 116 signes — été')!;
        const glyphs = syntheticMaster(116, 7, 0);
        const bold = syntheticMaster(116, 7, 20);
        expect(patchActiveProject('garamond', { glyphs, bold })).toBe(true);
        setProjectSetting('garamond', 'composition.note', 'Accentuation complète : éèêëàâîïôùûçœæ');
        for (let r = 1; r <= 20; r += 1) {
            const rev = createProjectRevision(full.id, `Jalon ${r} — révision`);
            expect(rev).not.toBeNull();
        }

        const compactWorkspaceRaw = localStorage.getItem(WORKSPACE_KEY)!;
        expect(compactWorkspaceRaw).not.toBeNull();
        expect(compactWorkspaceRaw.length).toBeLessThanOrEqual(MAX_TEXT_IMPORT_BYTES);
        expect(getWorkspaceSnapshot().storageStatus).toBe('saved');
        expect(getActiveProject('jenson')?.id).toBe(neighbor.id);

        // Actual downloaded file format from src/lib/fonte-exports.ts (`JSON.stringify(..., null, 2) + '\n'`)
        const exported = portableProject(full.id)!;
        const compactExport = JSON.stringify(exported);
        const indentedDownload = `${JSON.stringify(exported, null, 2)}\n`;

        // Compact export stays under 8 MiB and re-parses cleanly...
        expect(compactExport.length).toBeLessThan(MAX_TEXT_IMPORT_BYTES);
        expect(parsePortableProject(compactExport)).not.toBeNull();

        // ...while the indented file produced by `createProjectDownloads().project()` exceeds 8 MiB
        // and is rejected by both file-size checks and `parsePortableProject()`!
        expect(indentedDownload.length).toBeGreaterThan(MAX_TEXT_IMPORT_BYTES);
        expect(utf8Bytes(indentedDownload)).toBeGreaterThan(MAX_TEXT_IMPORT_BYTES);
        expect(parsePortableProject(indentedDownload)).toBeNull();
    });

    it('R3 : vérifie les bornes exactes (limite - 1, limite, limite + 1) et la divergence octets UTF-8 vs longueur UTF-16', () => {
        // Exact boundary on parsePortableProject (checks text.length <= MAX_TEXT_IMPORT_BYTES)
        const under = portableJsonWithExactLength(MAX_TEXT_IMPORT_BYTES - 1, 'a');
        const exact = portableJsonWithExactLength(MAX_TEXT_IMPORT_BYTES, 'a');
        const over = portableJsonWithExactLength(MAX_TEXT_IMPORT_BYTES + 1, 'a');

        expect(parsePortableProject(under)).not.toBeNull();
        expect(parsePortableProject(exact)).not.toBeNull();
        expect(parsePortableProject(over)).toBeNull();

        // Multibyte divergence: 5_000_000 chars with 'é' (2 UTF-8 bytes each) =>
        // text.length (~5.0 Mi) passes parsePortableProject, while UTF-8 byte size (~9.8 MiB)
        // exceeds MAX_TEXT_IMPORT_BYTES (8 MiB) and is rejected by File.size checks!
        const multibyte = portableJsonWithExactLength(5_000_000, 'é');
        expect(multibyte.length).toBeLessThan(MAX_TEXT_IMPORT_BYTES);
        expect(utf8Bytes(multibyte)).toBeGreaterThan(MAX_TEXT_IMPORT_BYTES);
        expect(parsePortableProject(multibyte)).not.toBeNull();

        // Workspace mutation limit (> 8 MiB compact JSON) triggers mutation rejection ('invalid'),
        // NOT memory-only mode, leaving previous saved state and neighbor project untouched.
        const neighbor = createProject('jenson', 'Voisin stable')!;
        const heavy = createProject('garamond', 'Lourd')!;
        // 40 cubic curves (~42 commands/glyph, Garamond-level serif complexity) crosses 8 MiB compact before 20 revisions
        const denseGlyphs = syntheticMaster(116, 40, 0);
        const denseBold = syntheticMaster(116, 40, 20);
        expect(patchActiveProject('garamond', { glyphs: denseGlyphs, bold: denseBold })).toBe(true);

        let acceptedCount = 0;
        let rejectedAt = -1;
        for (let r = 1; r <= 20; r += 1) {
            const created = createProjectRevision(heavy.id, `Jalon dense ${r}`);
            if (created) {
                acceptedCount += 1;
            } else {
                rejectedAt = r;
                break;
            }
        }
        expect(rejectedAt).toBeGreaterThan(1);
        expect(getWorkspaceSnapshot().mutationError).toBe('invalid');
        expect(getWorkspaceSnapshot().storageStatus).toBe('saved');
        expect(getActiveProject('garamond')?.revisions).toHaveLength(acceptedCount);
        expect(getActiveProject('jenson')?.id).toBe(neighbor.id);
    }, 30_000);

    it('R4 : distingue refus de quota (mémoire seule) et persistance réelle au rechargement', () => {
        const neighbor = createProject('jenson', 'Voisin durable')!;
        const project = createProject('garamond', 'Avant quota')!;
        expect(
            patchActiveProject('garamond', {
                glyphs: syntheticMaster(2, 5, 0),
            })
        ).toBe(true);
        const durableSnapshot = localStorage.getItem(WORKSPACE_KEY);
        expect(getWorkspaceSnapshot().storageStatus).toBe('saved');

        // Allow reads, reject writes with QuotaExceededError
        vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
            throw new DOMException('Quota exceeded', 'QuotaExceededError');
        });

        const acceptedInMemory = patchActiveProject('garamond', {
            familyName: 'Modifié en mémoire',
            glyphs: syntheticMaster(4, 5, 10),
        });
        expect(acceptedInMemory).toBe(true);
        expect(getWorkspaceSnapshot().storageStatus).toBe('memory');
        expect(getWorkspaceSnapshot().mutationError).toBeNull();
        expect(getActiveProject('garamond')?.familyName).toBe('Modifié en mémoire');

        // In-memory copy remains exportable despite storage failure
        const backup = portableProject(project.id);
        expect(backup?.familyName).toBe('Modifié en mémoire');
        expect(backup?.glyphs).toHaveLength(4);

        // Reload loses the in-memory edit and restores the last durable state cleanly
        vi.restoreAllMocks();
        expect(localStorage.getItem(WORKSPACE_KEY)).toBe(durableSnapshot);
        resetWorkspaceStoreForTests();
        expect(getWorkspaceSnapshot().storageStatus).toBe('saved');
        expect(getActiveProject('garamond')?.familyName).toBe('Avant quota');
        expect(getActiveProject('garamond')?.glyphs).toHaveLength(2);
        expect(getActiveProject('jenson')?.id).toBe(neighbor.id);
    }, 30_000);
});
