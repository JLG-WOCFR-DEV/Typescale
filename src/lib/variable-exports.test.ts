import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { OutlineMetrics } from './font-outline';
import type { TdGlyph } from './td-outline';
import { demoVariableMasters } from './variable-masters';

const downloadBlob = vi.hoisted(() => vi.fn());
const compileOpenTypeAsync = vi.hoisted(() => vi.fn(async () => new ArrayBuffer(8)));

vi.mock('./compile-font', () => ({
    compileOpenTypeAsync,
    otfBlob: (buffer: ArrayBuffer) => new Blob([buffer], { type: 'font/otf' }),
}));
vi.mock('./zip-store', async importOriginal => {
    const actual = await importOriginal<typeof import('./zip-store')>();
    return { ...actual, downloadBlob };
});

import {
    downloadVariableInstance,
    fontmakeClipboardCommand,
    variablePackageEntries,
} from './variable-exports';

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
    commands: [],
    source: 'construction',
};

beforeEach(() => {
    downloadBlob.mockReset();
    compileOpenTypeAsync.mockClear();
});

describe('variablePackageEntries', () => {
    it('nomme UFO, designspace, script et readme selon la locale', () => {
        const masters = demoVariableMasters(metrics, null);
        const fr = variablePackageEntries({
            metrics,
            masters,
            projectFamily: 'Caroline',
            projectStem: 'Caroline',
            artifactLocale: 'fr',
        });
        const names = fr.map(file => file.name);
        expect(names).toContain('Caroline-Regular.ufo/metainfo.plist');
        expect(names).toContain('Caroline-Bold.ufo/metainfo.plist');
        expect(names).toContain('Caroline.designspace');
        expect(names).toContain('LIRE.txt');
        expect(names).toContain('make_font.py');
        expect(fr.find(file => file.name === 'Caroline.designspace')?.text).toContain('Caroline');

        const en = variablePackageEntries({
            metrics,
            masters,
            projectFamily: 'Caroline',
            projectStem: 'Caroline',
            artifactLocale: 'en',
        });
        expect(en.map(file => file.name)).toContain('READ-ME.txt');
    });
});

describe('fontmakeClipboardCommand', () => {
    it('pointe le designspace du projet', () => {
        expect(fontmakeClipboardCommand('Caroline')).toBe(
            'fontmake -m Caroline.designspace -o variable --output-path Caroline-VF.ttf'
        );
    });
});

describe('downloadVariableInstance', () => {
    it('keeps native FontMake TTF naming but labels the browser-compiled instance OTF', async () => {
        await downloadVariableInstance({
            metrics,
            instance: [glyph],
            projectFamily: 'Caroline',
            projectStem: 'Caroline',
            wght: 550,
        });

        expect(compileOpenTypeAsync).toHaveBeenCalledOnce();
        expect(downloadBlob).toHaveBeenCalledWith(
            expect.objectContaining({ type: 'font/otf' }),
            'Caroline-wght550.otf'
        );
        expect(fontmakeClipboardCommand('Caroline')).toContain('Caroline-VF.ttf');
    });
});
