import { compileOpenTypeAsync, otfBlob } from './compile-font';
import type { OutlineMetrics } from './font-outline';
import type { TdGlyph } from './td-outline';
import { designspaceXml, fontmakePython, fontmakeReadme, ufoFiles, withCoreGlyphs } from './ufo';
import type { MasterSet } from './variable-masters';
import { downloadBlob, zipStore } from './zip-store';

export function fontmakeClipboardCommand(projectStem: string): string {
    return `fontmake -m ${projectStem}.designspace -o variable --output-path ${projectStem}-VF.ttf`;
}

export function variablePackageEntries({
    metrics,
    masters,
    projectFamily,
    projectStem,
    artifactLocale,
}: {
    metrics: OutlineMetrics;
    masters: MasterSet;
    projectFamily: string;
    projectStem: string;
    artifactLocale: 'fr' | 'en';
}): { name: string; text: string }[] {
    return [
        ...ufoFiles(
            `${projectStem}-Regular.ufo`,
            metrics,
            { familyName: projectFamily, styleName: 'Regular', weightClass: 400 },
            withCoreGlyphs(metrics, masters.regular)
        ),
        ...ufoFiles(
            `${projectStem}-Bold.ufo`,
            metrics,
            { familyName: projectFamily, styleName: 'Bold', weightClass: 700 },
            withCoreGlyphs(metrics, masters.bold)
        ),
        {
            name: `${projectStem}.designspace`,
            text: designspaceXml(projectFamily, projectStem),
        },
        {
            name: artifactLocale === 'en' ? 'READ-ME.txt' : 'LIRE.txt',
            text: fontmakeReadme(artifactLocale, projectStem),
        },
        { name: 'make_font.py', text: fontmakePython(artifactLocale, projectStem) },
    ];
}

export function downloadVariablePackage({
    metrics,
    masters,
    projectFamily,
    projectStem,
    artifactLocale,
}: {
    metrics: OutlineMetrics;
    masters: MasterSet;
    projectFamily: string;
    projectStem: string;
    artifactLocale: 'fr' | 'en';
}): void {
    downloadBlob(
        zipStore(
            variablePackageEntries({
                metrics,
                masters,
                projectFamily,
                projectStem,
                artifactLocale,
            })
        ),
        `${projectStem}-variable.zip`
    );
}

export async function downloadVariableInstance({
    metrics,
    instance,
    projectFamily,
    projectStem,
    wght,
}: {
    metrics: OutlineMetrics;
    instance: TdGlyph[];
    projectFamily: string;
    projectStem: string;
    wght: number;
}): Promise<void> {
    if (!instance.length) return;
    const buf = await compileOpenTypeAsync(
        metrics,
        { familyName: projectFamily, styleName: `wght${wght}`, weightClass: wght },
        instance
    );
    downloadBlob(otfBlob(buf), `${projectStem}-wght${wght}.otf`);
}
