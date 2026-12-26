import { useTranslation } from 'react-i18next';
import type { ProjectKerning } from '../lib/kerning';
import { summarizeKerningExport } from '../lib/kerning-export-summary';
import type { TdGlyph } from '../lib/td-outline';

export function KerningExportNotice({
    kerning,
    regularGlyphs,
    boldGlyphs,
    context,
    wght,
}: {
    kerning: ProjectKerning;
    regularGlyphs: readonly TdGlyph[];
    boldGlyphs: readonly TdGlyph[];
    context: 'ufo' | 'compile' | 'variable';
    wght?: number;
}) {
    const { i18n } = useTranslation('common');
    const en = i18n.resolvedLanguage?.startsWith('en') ?? false;
    if (!kerning.regular.length && !kerning.bold.length) return null;

    const summary = summarizeKerningExport(kerning, regularGlyphs, boldGlyphs);
    const omittedTotal = summary.regularOmitted + summary.boldOmitted;

    return (
        <div
            role="status"
            className="mt-3 w-full border border-(--color-rule) bg-(--color-surface) px-3.5 py-2.5 text-ui-caption text-(--color-ink-soft)"
        >
            <p className="font-medium text-(--color-ink)">
                {en
                    ? `Project kerning included before download: ${summary.regularIncluded} Regular pair(s), ${summary.boldIncluded} Bold pair(s).`
                    : `Crénage du projet avant téléchargement : ${summary.regularIncluded} paire(s) Regular, ${summary.boldIncluded} paire(s) Bold.`}
            </p>
            <p className="mt-1">
                {context === 'ufo'
                    ? en
                        ? 'UFO package: writes kerning.plist in each master (Regular and Bold).'
                        : 'Paquet UFO : écrit kerning.plist dans chaque master (Regular et Bold).'
                    : context === 'compile'
                      ? en
                          ? 'Static OTF (Regular / Italic): embeds Regular pairs in OpenType GPOS (kern). Bold-specific pairs stay in UFO and Variable TTF.'
                          : 'OTF statique (Regular / Italic) : inclut les paires Regular dans OpenType GPOS (kern). Les paires propres au Bold restent dans UFO et TTF variable.'
                      : summary.variesAcrossWeight
                        ? en
                            ? `Variable TTF: embeds GPOS (kern) + GDEF ItemVariationStore (interpolates along wght). Static OTF (${wght ?? 400}): freezes interpolated GPOS pairs at wght ${wght ?? 400}. UFO: writes kerning.plist per master.`
                            : `TTF variable : inclut GPOS (kern) + GDEF ItemVariationStore (interpolation sur wght). OTF statique (${wght ?? 400}) : fige les paires GPOS interpolées à wght ${wght ?? 400}. UFO : écrit kerning.plist par master.`
                        : en
                          ? `Variable TTF & static OTF (${wght ?? 400}): embed constant GPOS (kern) pairs. UFO: writes kerning.plist per master.`
                          : `TTF variable et OTF statique (${wght ?? 400}) : incluent des paires GPOS (kern) constantes. UFO : écrit kerning.plist par master.`}
            </p>
            {omittedTotal > 0 && (
                <p className="mt-1 text-(--color-ink)">
                    {en
                        ? `Omitted: ${omittedTotal} pair(s) referencing glyphs not yet drawn in the exported master.`
                        : `Omises : ${omittedTotal} paire(s) visant des glyphes non encore dessinés dans le master exporté.`}
                </p>
            )}
        </div>
    );
}
