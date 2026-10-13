import {
    PRODUCTION_GATES,
    PRODUCTION_PROOFS,
    PRODUCTION_SOURCES,
    productionRepertoire,
    productionStatus,
    type ProductionProfile,
} from '../data/production';
import type { OutlineMetrics } from './font-outline';
import type { PortableAtelierProject } from './project-workspace';
import { compatibility, type TdGlyph } from './td-outline';
import { designspaceXml, fontmakePython, fontmakeReadme, ufoFiles, withCoreGlyphs } from './ufo';
import type { ZipFile } from './zip-store';

function usable(glyph: TdGlyph): boolean {
    if (!Number.isFinite(glyph.advance) || glyph.advance < 0) return false;
    return (
        /^\s$/u.test(glyph.char) ||
        glyph.commands.some(
            command =>
                command.command === 'lineTo' ||
                command.command === 'bezierCurveTo' ||
                command.command === 'quadraticCurveTo'
        )
    );
}

export function inspectProduction(project: PortableAtelierProject, profile: ProductionProfile) {
    const required = productionRepertoire(profile);
    function inspectMaster(glyphs: TdGlyph[]) {
        const present = new Set(glyphs.filter(usable).map(glyph => glyph.char));
        // The current source exporter adds U+0020 when absent; other spaces are not automatic.
        present.add(' ');
        return {
            required: required.length,
            present: required.filter(char => present.has(char)),
            missing: required.filter(char => !present.has(char)),
            empty: glyphs.filter(glyph => !usable(glyph)).map(glyph => glyph.char),
        };
    }
    const regularByChar = new Map(project.glyphs.map(glyph => [glyph.char, glyph]));
    const boldByChar = new Map(project.bold.map(glyph => [glyph.char, glyph]));
    const unpaired = [...new Set([...regularByChar.keys(), ...boldByChar.keys()])].filter(
        char => !regularByChar.has(char) || !boldByChar.has(char)
    );
    const incompatible = project.glyphs
        .filter(glyph => {
            const other = boldByChar.get(glyph.char);
            return other && !compatibility(glyph.commands, other.commands).ok;
        })
        .map(glyph => glyph.char);
    return {
        scope: 'project-source-outline-coverage-and-command-topology' as const,
        profile,
        repertoire: required,
        regular: inspectMaster(project.glyphs),
        bold: project.bold.length ? inspectMaster(project.bold) : null,
        masters: { unpaired, incompatible },
        generatedCore: ['.notdef', ' '],
        binaryValidated: false,
        visualValidated: false,
    };
}

export function productionReport(project: PortableAtelierProject, profile: ProductionProfile) {
    return {
        format: 'atelier-production-dossier-v1',
        family: project.familyName,
        inspection: inspectProduction(project, profile),
        declarations: PRODUCTION_GATES.map(gate => {
            const raw = project.settings[`production.${gate}.evidence`];
            const evidence = typeof raw === 'string' ? raw.trim() : '';
            const requestedStatus = productionStatus(project.settings[`production.${gate}.status`]);
            return {
                gate,
                status: evidence ? requestedStatus : 'pending',
                evidence,
                declaredByLearner: true,
            };
        }),
        provenance:
            typeof project.settings['production.provenance'] === 'string'
                ? project.settings['production.provenance']
                : '',
        proofStrings: PRODUCTION_PROOFS[profile],
        sources: PRODUCTION_SOURCES,
        includesReferenceFontFiles: false,
        nativeToolsRunInBrowser: false,
    };
}

export function productionPackage({
    project,
    profile,
    metrics,
    stem,
    locale,
    readme,
}: {
    project: PortableAtelierProject;
    profile: ProductionProfile;
    metrics: OutlineMetrics | null;
    stem: string;
    locale: 'fr' | 'en';
    readme: string;
}): ZipFile[] {
    const report = {
        ...productionReport(project, profile),
        sourceExport: {
            included: Boolean(metrics && project.glyphs.length),
            metrics: metrics ? { ...metrics, familyName: project.familyName } : null,
            metricsSourceFaceId: project.sourceFaceId,
            includesAnchorsComponentsOrLayoutRules: false,
        },
    };
    const json = (value: unknown) => `${JSON.stringify(value, null, 2)}\n`;
    const files: ZipFile[] = [
        { name: 'README.txt', text: readme },
        { name: 'dossier.json', text: json(report) },
        { name: `${stem}-atelier.json`, text: json(project) },
        { name: 'proofs.txt', text: `${PRODUCTION_PROOFS[profile].join('\n\n')}\n` },
    ];
    if (!metrics || !project.glyphs.length) return files;
    const exportedMetrics = { ...metrics, familyName: project.familyName };
    files.push(
        ...ufoFiles(
            `${stem}-Regular.ufo`,
            exportedMetrics,
            { familyName: project.familyName, styleName: 'Regular', weightClass: 400 },
            withCoreGlyphs(exportedMetrics, project.glyphs)
        )
    );
    if (project.bold.length)
        files.push(
            ...ufoFiles(
                `${stem}-Bold.ufo`,
                exportedMetrics,
                { familyName: project.familyName, styleName: 'Bold', weightClass: 700 },
                withCoreGlyphs(exportedMetrics, project.bold)
            ),
            { name: `${stem}.designspace`, text: designspaceXml(project.familyName, stem) }
        );
    files.push(
        { name: 'make_font.py', text: fontmakePython(locale, stem) },
        { name: 'BUILD.txt', text: fontmakeReadme(locale, stem) }
    );
    return files;
}
