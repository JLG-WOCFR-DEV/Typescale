import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { compileOpenType } from '../src/lib/compile-font-core';
import type { OutlineMetrics } from '../src/lib/font-outline';
import { parsePortableProject, type PortableAtelierProject } from '../src/lib/project-workspace';
import { constructionN, constructionO, type TdGlyph } from '../src/lib/td-outline';
import { designspaceXml, ufoFiles, withCoreGlyphs, type UfoStyle } from '../src/lib/ufo';

type MasterSource = Omit<UfoStyle, 'familyName'> & {
    stem: number;
    advanceN: number;
    advanceO: number;
};

type ReferenceSource = {
    familyName: string;
    stem: string;
    metrics: OutlineMetrics;
    masters: { regular: MasterSource; bold: MasterSource };
};

const root = resolve(import.meta.dirname, '..');
const output = resolve(root, 'docs/production-reference');

function glyphs(metrics: OutlineMetrics, master: MasterSource): TdGlyph[] {
    return [
        {
            char: 'n',
            advance: master.advanceN,
            commands: constructionN({
                stem: master.stem,
                advance: master.advanceN,
                xHeight: metrics.xHeight,
            }),
            source: 'construction',
        },
        {
            char: 'o',
            advance: master.advanceO,
            commands: constructionO({
                stem: master.stem,
                advance: master.advanceO,
                xHeight: metrics.xHeight,
            }),
            source: 'construction',
        },
    ];
}

async function writeText(path: string, text: string) {
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, text, 'utf8');
}

async function exportReference(source: ReferenceSource) {
    const regular = glyphs(source.metrics, source.masters.regular);
    const bold = glyphs(source.metrics, source.masters.bold);
    const regularStyle = { familyName: source.familyName, ...source.masters.regular };
    const boldStyle = { familyName: source.familyName, ...source.masters.bold };
    const ufoEntries = [
        ...ufoFiles(
            `${source.stem}-Regular.ufo`,
            source.metrics,
            regularStyle,
            withCoreGlyphs(source.metrics, regular)
        ),
        ...ufoFiles(
            `${source.stem}-Bold.ufo`,
            source.metrics,
            boldStyle,
            withCoreGlyphs(source.metrics, bold)
        ),
    ];

    await rm(resolve(output, 'source'), { recursive: true, force: true });
    for (const entry of ufoEntries) {
        await writeText(resolve(output, 'source', entry.name), entry.text);
    }
    await writeText(
        resolve(output, 'source', `${source.stem}.designspace`),
        designspaceXml(source.familyName, source.stem)
    );

    const portable: PortableAtelierProject = {
        format: 'atelier-project-v1',
        sourceFaceId: 'garamond',
        familyName: source.familyName,
        glyphs: regular,
        bold,
        settings: {},
        revisions: [],
    };
    const portableText = `${JSON.stringify(portable, null, 4)}\n`;
    await writeText(resolve(output, `${source.stem}-atelier.json`), portableText);

    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-09-19T00:00:00Z'));
    const browserBuffer = compileOpenType(source.metrics, regularStyle, regular);
    vi.useRealTimers();
    const magic = new Uint8Array(browserBuffer, 0, 4);
    await writeFile(
        resolve(output, 'qa/browser-compile-output.otf'),
        new Uint8Array(browserBuffer)
    );
    await writeText(
        resolve(output, 'qa/browser-compile-inspection.json'),
        `${JSON.stringify(
            {
                producer: 'src/lib/compile-font-core.ts compileOpenType via opentype.js',
                advertisedDownloadExtension: '.otf',
                advertisedMimeType: 'font/otf',
                firstFourBytesHex: [...magic]
                    .map(value => value.toString(16).padStart(2, '0'))
                    .join(' '),
                firstFourBytesAscii: String.fromCharCode(...magic),
                finding:
                    String.fromCharCode(...magic) === 'OTTO'
                        ? 'CFF-flavoured OpenType binary; .otf and font/otf match the payload'
                        : 'TrueType-flavoured sfnt',
            },
            null,
            4
        )}\n`
    );

    return {
        regular,
        bold,
        portableText,
        files: ufoEntries.map(entry => entry.name),
    };
}

describe('production reference exporter', () => {
    it('uses the application construction and UFO exporters reproducibly', async () => {
        const source = JSON.parse(
            await readFile(resolve(output, 'source.json'), 'utf8')
        ) as ReferenceSource;
        const result = await exportReference(source);

        expect(result.regular.map(glyph => glyph.char)).toEqual(['n', 'o']);
        expect(result.bold.map(glyph => glyph.char)).toEqual(['n', 'o']);
        expect(result.files).toContain(`${source.stem}-Regular.ufo/glyphs/contents.plist`);
        expect(result.files).toContain(`${source.stem}-Bold.ufo/glyphs/uni006F.glif`);
        expect(parsePortableProject(result.portableText)).toMatchObject({
            format: 'atelier-project-v1',
            sourceFaceId: 'garamond',
            familyName: source.familyName,
            settings: {},
            revisions: [],
        });
    });
});
