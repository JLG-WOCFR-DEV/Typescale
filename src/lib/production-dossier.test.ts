import { expect, it } from 'vitest';
import type { OutlineMetrics } from './font-outline';
import type { PortableAtelierProject } from './project-workspace';
import type { TdGlyph } from './td-outline';
import { inspectProduction, productionPackage, productionReport } from './production-dossier';

const n: TdGlyph = {
    char: 'n',
    advance: 500,
    source: 'construction',
    commands: [
        { command: 'moveTo', args: [40, 0] },
        { command: 'lineTo', args: [40, 500] },
        { command: 'lineTo', args: [100, 0] },
        { command: 'closePath', args: [] },
    ],
};
const project: PortableAtelierProject = {
    format: 'atelier-project-v1',
    sourceFaceId: 'garamond',
    familyName: 'Test Owned',
    glyphs: [n],
    bold: [],
    settings: {},
    revisions: [],
};
const metrics: OutlineMetrics = {
    unitsPerEm: 1000,
    ascent: 800,
    descent: -200,
    capHeight: 700,
    xHeight: 500,
    lineGap: 0,
    familyName: 'Reference family',
    capFromOs2: true,
    xFromOs2: true,
};

it('does not count an empty encoded outline as a completed character and separates both masters', () => {
    const inspected = inspectProduction(
        { ...project, glyphs: [n, { ...n, char: 'o', commands: [] }], bold: [{ ...n, char: 'o' }] },
        'discovery'
    );
    expect(inspected.regular.present).toEqual(['n', ' ']);
    expect(inspected.regular.missing).toEqual(['o']);
    expect(inspected.regular.empty).toEqual(['o']);
    expect(inspected.bold?.missing).toEqual(['n']);
    expect(inspected.masters.unpaired).toEqual(['n']);
    expect(inspected.masters.incompatible).toEqual(['o']);
    expect(inspected.binaryValidated).toBe(false);
});

it('retains unverified status without evidence and records exceptions as learner declarations', () => {
    const report = productionReport(
        {
            ...project,
            settings: {
                'production.binary.status': 'observed',
                'production.binary.evidence': '  ',
                'production.layout.status': 'exception',
                'production.layout.evidence': 'No liga glyphs in this discovery project.',
            },
        },
        'discovery'
    );
    expect(report.declarations.find(item => item.gate === 'binary')?.status).toBe('pending');
    expect(report.declarations.find(item => item.gate === 'layout')).toMatchObject({
        status: 'exception',
        declaredByLearner: true,
    });
});

it('packages only project outlines and preserves the editable backup without pretending to build binaries', () => {
    const files = productionPackage({
        project: { ...project, bold: [n] },
        profile: 'discovery',
        metrics,
        stem: 'Test-Owned',
        locale: 'fr',
        readme: 'Role and next step',
    });
    expect(files.some(item => item.name.endsWith('.designspace'))).toBe(true);
    expect(files.filter(item => item.name.endsWith('.glif'))).toHaveLength(6);
    expect(files.some(item => /\.(ttf|otf|woff2?)$/.test(item.name))).toBe(false);
    expect(files.find(item => item.name.endsWith('-atelier.json'))?.text).toContain('Test Owned');
    const sourceInfo = files.find(
        item => item.name === 'Test-Owned-Regular.ufo/fontinfo.plist'
    )?.text;
    expect(sourceInfo).toContain('Test Owned');
    expect(sourceInfo).not.toContain('Reference family');
    expect(
        productionPackage({
            project,
            profile: 'discovery',
            metrics: null,
            stem: 'Test-Owned',
            locale: 'fr',
            readme: '',
        }).every(item => !item.name.includes('.ufo'))
    ).toBe(true);
});
