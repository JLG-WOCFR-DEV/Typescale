import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { MAX_SVG_TEXT_LENGTH } from './import-limits';
import { importSvgGlyph } from './svg-path';

describe('parsePathD', () => {
    it('terminates on numbers that follow a closed path', () => {
        const moduleUrl = pathToFileURL(resolve(process.cwd(), 'src/lib/svg-path.ts')).href;
        const script = [
            `import { parsePathD } from ${JSON.stringify(moduleUrl)};`,
            `process.stdout.write(JSON.stringify(parsePathD("M0 0 Z 1")));`,
        ].join('\n');
        const result = spawnSync(
            process.execPath,
            ['--experimental-strip-types', '--input-type=module', '--eval', script],
            { cwd: process.cwd(), encoding: 'utf8', timeout: 1000 }
        );

        expect(result.error).toBeUndefined();
        expect(result.status).toBe(0);
        expect(JSON.parse(result.stdout)).toEqual([
            { command: 'moveTo', args: [0, 0] },
            { command: 'closePath', args: [] },
        ]);
    });

    it('rejects oversized SVG before parsing its document tree', () => {
        const result = importSvgGlyph(
            `<svg>${' '.repeat(MAX_SVG_TEXT_LENGTH)}</svg>`,
            {
                unitsPerEm: 1000,
                ascent: 800,
                descent: -200,
                capHeight: 700,
                xHeight: 500,
                lineGap: 0,
                familyName: 'Test',
                capFromOs2: true,
                xFromOs2: true,
            },
            600
        );

        expect(result.commands).toEqual([]);
        expect(result.warnings).toEqual(['SVG trop volumineux.']);
    });
});
