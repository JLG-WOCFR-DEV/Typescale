import { compileOpenTypeAsync, otfBlob } from './compile-font';
import type { OutlineMetrics } from './font-outline';
import type { ProjectKerning } from './kerning';
import { interpolateKerningPairs } from './opentype-kerning';
import type { TdGlyph } from './td-outline';
import { designspaceXml, fontmakePython, fontmakeReadme, ufoFiles, withCoreGlyphs } from './ufo';
import { axisMix, type MasterSet } from './variable-masters';
import { downloadBlob, zipStore } from './zip-store';

export function fontmakeClipboardCommand(projectStem: string): string {
    return `fontmake -m ${projectStem}.designspace -o variable --output-path ${projectStem}-VF.ttf`;
}

export function variablePackageEntries({
    metrics,
    masters,
    kerning,
    projectFamily,
    projectStem,
    artifactLocale,
}: {
    metrics: OutlineMetrics;
    masters: MasterSet;
    kerning?: ProjectKerning;
    projectFamily: string;
    projectStem: string;
    artifactLocale: 'fr' | 'en';
}): { name: string; text: string }[] {
    return [
        ...ufoFiles(
            `${projectStem}-Regular.ufo`,
            metrics,
            { familyName: projectFamily, styleName: 'Regular', weightClass: 400 },
            withCoreGlyphs(metrics, masters.regular),
            kerning?.regular
        ),
        ...ufoFiles(
            `${projectStem}-Bold.ufo`,
            metrics,
            { familyName: projectFamily, styleName: 'Bold', weightClass: 700 },
            withCoreGlyphs(metrics, masters.bold),
            kerning?.bold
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
    kerning,
    projectFamily,
    projectStem,
    artifactLocale,
}: {
    metrics: OutlineMetrics;
    masters: MasterSet;
    kerning?: ProjectKerning;
    projectFamily: string;
    projectStem: string;
    artifactLocale: 'fr' | 'en';
}): void {
    downloadBlob(
        zipStore(
            variablePackageEntries({
                metrics,
                masters,
                kerning,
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
    kerning,
    projectFamily,
    projectStem,
    wght,
}: {
    metrics: OutlineMetrics;
    instance: TdGlyph[];
    kerning?: ProjectKerning;
    projectFamily: string;
    projectStem: string;
    wght: number;
}): Promise<void> {
    if (!instance.length) return;
    const interpolatedKerning = kerning
        ? interpolateKerningPairs(kerning.regular, kerning.bold, axisMix(wght))
        : undefined;
    const buf = await compileOpenTypeAsync(
        metrics,
        { familyName: projectFamily, styleName: `wght${wght}`, weightClass: wght },
        instance,
        { kerning: interpolatedKerning }
    );
    downloadBlob(otfBlob(buf), `${projectStem}-wght${wght}.otf`);
}
