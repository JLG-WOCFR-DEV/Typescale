import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { bundledFontFamilies, collectLicenses } from './licenses-plugin';

const OFL_BODY = `-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide development.`;
const ofl = (copyright: string, body = OFL_BODY) =>
    `${copyright}\n\nThis Font Software is licensed under the SIL Open Font License, Version 1.1.\nThis license is copied below, and is also available with a FAQ at:\nhttp://scripts.sil.org/OFL\n\n\n${body}\n`;
const apache = (holder: string) =>
    `                                 Apache License\n                           Version 2.0, January 2004\n\n   TERMS\n\n   END OF TERMS AND CONDITIONS\n\n   APPENDIX\n\n      Copyright [yyyy] [name of copyright owner]\n\n   Copyright ${holder}\n`;

let root = '';
function project(packages: Record<string, string | null>, icons = true) {
    root = mkdtempSync(join(tmpdir(), 'atelier-licenses-'));
    writeFileSync(
        join(root, 'package.json'),
        JSON.stringify({
            dependencies: {
                react: '^19',
                ...Object.fromEntries(Object.keys(packages).map(p => [p, '^5'])),
            },
        })
    );
    for (const [pkg, license] of Object.entries(packages)) {
        const directory = join(root, 'node_modules', pkg);
        mkdirSync(directory, { recursive: true });
        writeFileSync(
            join(directory, 'package.json'),
            JSON.stringify({ version: '5.3.0', author: 'Google Inc.' })
        );
        if (license !== null) writeFileSync(join(directory, 'LICENSE'), license);
    }
    if (icons) {
        mkdirSync(join(root, 'licenses'));
        writeFileSync(join(root, 'licenses/carbon-icons.txt'), apache('2015 IBM Corp.'));
    }
    return root;
}

afterEach(() => {
    if (root) rmSync(root, { recursive: true, force: true });
    root = '';
});

describe('collectLicenses', () => {
    it('ships one shared OFL text, per-family copyrights and the icon license', () => {
        const files = collectLicenses(
            project({
                '@fontsource/inter': ofl('Copyright 2016 The Inter Project Authors'),
                '@fontsource-variable/fraunces': ofl('Copyright 2020 The Fraunces Project Authors'),
                '@fontsource/roboto-slab': apache('2018 The Roboto Slab Project Authors'),
            })
        );
        expect([...files.keys()].sort()).toEqual([
            'Apache-2.0.txt',
            'NOTICE.txt',
            'OFL-1.1.txt',
            'carbon-icons.txt',
        ]);
        expect(files.get('OFL-1.1.txt')).toMatch(/^-+\nSIL OPEN FONT LICENSE Version 1\.1/);
        const notice = files.get('NOTICE.txt') ?? '';
        expect(notice).toContain('@fontsource/inter 5.3.0 — OFL-1.1 — OFL-1.1.txt');
        expect(notice).toContain('    Copyright 2016 The Inter Project Authors');
        expect(notice).toContain('@fontsource/roboto-slab 5.3.0 — Apache-2.0 — Apache-2.0.txt');
        expect(notice).toContain('    Copyright 2018 The Roboto Slab Project Authors');
        expect(notice).not.toContain('[yyyy]');
        expect(notice).toContain('carbon-icons.txt');
    });

    it('keeps a differing OFL text in its own file instead of merging it', () => {
        const files = collectLicenses(
            project({
                '@fontsource/inter': ofl('Copyright Inter'),
                '@fontsource/jost': ofl('Copyright Jost', `${OFL_BODY}\nAmended clause.`),
            })
        );
        expect(files.has('jost-OFL-1.1.txt')).toBe(true);
        expect(files.get('NOTICE.txt')).toContain(
            '@fontsource/jost 5.3.0 — OFL-1.1 — jost-OFL-1.1.txt'
        );
    });

    it('fails the build when a font package has no recognised license', () => {
        expect(() => collectLicenses(project({ '@fontsource/inter': null }))).toThrow(
            /Licence introuvable pour @fontsource\/inter/
        );
        expect(() =>
            collectLicenses(project({ '@fontsource/inter': 'All rights reserved.' }))
        ).toThrow(/Licence non reconnue/);
    });
});

describe('bundledFontFamilies', () => {
    it('maps Fontsource asset names to their family slug', () => {
        expect(
            bundledFontFamilies([
                'assets/cormorant-garamond-latin-400-normal-AbCd1234.woff2',
                'assets/fraunces-latin-wght-normal-Xy_z9876.woff2',
                'assets/AGaramondPro-Regular-AbCd1234.otf',
                'assets/index-AbCd1234.js',
            ])
        ).toEqual(new Set(['cormorant-garamond', 'fraunces', 'AGaramondPro-Regular']));
    });
});
