import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { OutlineMetrics } from './font-outline';
import type { PortableAtelierProject } from './project-workspace';
import type { TdGlyph } from './td-outline';

const downloadBlob = vi.hoisted(() => vi.fn());
const compileOpenTypeAsync = vi.hoisted(() => vi.fn(async () => new ArrayBuffer(8)));

vi.mock('./zip-store', async importOriginal => {
    const actual = await importOriginal<typeof import('./zip-store')>();
    return { ...actual, downloadBlob };
});
vi.mock('./compile-font', () => ({
    compileOpenTypeAsync,
    otfBlob: (buffer: ArrayBuffer) => new Blob([buffer], { type: 'font/otf' }),
}));

import { createProjectDownloads } from './fonte-exports';

const metrics: OutlineMetrics = {
    unitsPerEm: 1000,
    ascent: 800,
    descent: -200,
    capHeight: 700,
    xHeight: 500,
    lineGap: 0,
    familyName: 'Course',
    capFromOs2: true,
    xFromOs2: true,
};

const glyph: TdGlyph = {
    char: 'n',
    advance: 520,
    commands: [
        { command: 'moveTo', args: [80, 0] },
        { command: 'lineTo', args: [80, 500] },
        { command: 'closePath', args: [] },
    ],
    source: 'construction',
};

const backup: PortableAtelierProject = {
    format: 'atelier-project-v1',
    sourceFaceId: 'garamond',
    familyName: 'Atelier TD',
    glyphs: [glyph],
    bold: [],
    settings: {},
    revisions: [],
};

describe('createProjectDownloads', () => {
    beforeEach(() => {
        downloadBlob.mockReset();
        compileOpenTypeAsync.mockClear();
    });

    it('n’exporte rien sans métriques ou sans glyphes', async () => {
        const empty = createProjectDownloads({
            metrics: null,
            glyphs: [],
            bold: [],
            projectFamily: 'Atelier TD',
            projectStem: 'Atelier-TD',
            artifactLocale: 'fr',
            projectBackup: backup,
        });
        empty.ufo();
        await empty.ttf();
        expect(downloadBlob).not.toHaveBeenCalled();
    });

    it('télécharge un JSON projet et un OpenType/CFF Regular', async () => {
        const downloads = createProjectDownloads({
            metrics,
            glyphs: [glyph],
            bold: [],
            projectFamily: 'Atelier TD',
            projectStem: 'Atelier-TD',
            artifactLocale: 'fr',
            projectBackup: backup,
        });
        downloads.project();
        expect(downloadBlob).toHaveBeenCalledWith(expect.any(Blob), 'Atelier-TD-atelier.json');
        await downloads.ttf();
        expect(compileOpenTypeAsync).toHaveBeenCalledOnce();
        expect(downloadBlob).toHaveBeenCalledWith(
            expect.objectContaining({ type: 'font/otf' }),
            'Atelier-TD-Regular.otf'
        );
    });

    it('emballe Regular+Bold dans un zip Fontra nommé d’après la famille', () => {
        const downloads = createProjectDownloads({
            metrics,
            glyphs: [glyph],
            bold: [{ ...glyph, char: 'n' }],
            projectFamily: 'Atelier TD',
            projectStem: 'Atelier-TD',
            artifactLocale: 'en',
            projectBackup: backup,
        });
        downloads.ufo();
        expect(downloadBlob).toHaveBeenCalledWith(expect.any(Blob), 'Atelier-TD-fontra.zip');
    });
});
