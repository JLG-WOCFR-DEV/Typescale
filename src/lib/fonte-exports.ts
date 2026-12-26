import { compileOpenTypeAsync, otfBlob } from './compile-font';
import type { OutlineMetrics } from './font-outline';
import type { ProjectKerning } from './kerning';
import type { PortableAtelierProject } from './project-workspace';
import type { TdGlyph } from './td-outline';
import { designspaceXml, fontmakePython, fontmakeReadme, ufoFiles, withCoreGlyphs } from './ufo';
import { downloadBlob, zipStore } from './zip-store';

export function createProjectDownloads({
    metrics,
    glyphs,
    bold,
    kerning,
    projectFamily,
    projectStem,
    artifactLocale,
    projectBackup,
}: {
    metrics: OutlineMetrics | null;
    glyphs: TdGlyph[];
    bold: TdGlyph[];
    kerning?: ProjectKerning;
    projectFamily: string;
    projectStem: string;
    artifactLocale: 'fr' | 'en';
    projectBackup: PortableAtelierProject;
}) {
    async function downloadOtf(styleName: 'Regular' | 'Italic', italicAngle?: number) {
        if (!metrics || !glyphs.length) {
            if (styleName === 'Italic') throw new Error('Missing metrics or glyphs');
            return;
        }
        const buffer = await compileOpenTypeAsync(
            metrics,
            { familyName: projectFamily, styleName, weightClass: 400, italicAngle },
            glyphs,
            { kerning: kerning?.regular }
        );
        downloadBlob(otfBlob(buffer), `${projectStem}-${styleName}.otf`);
    }

    return {
        ufo() {
            if (!metrics) return;
            const files = [
                ...ufoFiles(
                    `${projectStem}-Regular.ufo`,
                    metrics,
                    { familyName: projectFamily, styleName: 'Regular', weightClass: 400 },
                    withCoreGlyphs(metrics, glyphs),
                    kerning?.regular
                ),
            ];
            if (bold.length) {
                files.push(
                    ...ufoFiles(
                        `${projectStem}-Bold.ufo`,
                        metrics,
                        { familyName: projectFamily, styleName: 'Bold', weightClass: 700 },
                        withCoreGlyphs(metrics, bold),
                        kerning?.bold
                    ),
                    {
                        name: `${projectStem}.designspace`,
                        text: designspaceXml(projectFamily, projectStem),
                    }
                );
            }
            files.push(
                {
                    name: artifactLocale === 'en' ? 'READ-ME.txt' : 'LIRE.txt',
                    text: fontmakeReadme(artifactLocale, projectStem),
                },
                { name: 'make_font.py', text: fontmakePython(artifactLocale, projectStem) }
            );
            downloadBlob(
                zipStore(files),
                bold.length ? `${projectStem}-fontra.zip` : `${projectStem}-ufo.zip`
            );
        },
        ttf: () => downloadOtf('Regular'),
        italic: (angle: number) => downloadOtf('Italic', -angle),
        project() {
            downloadBlob(
                new Blob([`${JSON.stringify(projectBackup, null, 2)}\n`], {
                    type: 'application/json',
                }),
                `${projectStem}-atelier.json`
            );
        },
    };
}
