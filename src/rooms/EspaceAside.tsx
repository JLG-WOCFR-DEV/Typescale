import { RoomReferences } from '../components/RoomLink';
import type { FaceId } from '../data/library';
import { useTranslation } from 'react-i18next';
import { RoomAside } from '../components/RoomFrame';
import { ESPACE_LAYERS, ESPACE_PAIRS, type EspaceLayerId } from '../data/espace';
import { formatEm, formatUnits, leadingCollides } from '../lib/espace-metrics';
import type { OutlineMetrics, ShapedGlyph } from '../lib/font-outline';

export function EspaceAside({
    faceId,
    layer,
    selected,
    metrics,
    tracking,
    hasKern,
    pair,
    pairDelta,
    gapRaw,
    gapKern,
    metric,
    leading,
}: {
    faceId: FaceId;
    layer: EspaceLayerId;
    selected: ShapedGlyph | null;
    metrics: OutlineMetrics | null;
    tracking: number;
    hasKern: boolean;
    pair: (typeof ESPACE_PAIRS)[number];
    pairDelta: number;
    gapRaw: number | null;
    gapKern: number | null;
    metric: number;
    leading: number;
}) {
    const { t, i18n } = useTranslation('rooms');
    const meta = ESPACE_LAYERS.find(item => item.id === layer)!;
    const metaCopy = t($ => $.spacing.layers[meta.id], { returnObjects: true });
    const glossLang = i18n.resolvedLanguage === 'en' ? 'fr' : 'en';
    const collision = metrics ? leadingCollides(leading, metrics) : false;
    return (
        <RoomAside>
            <div className="border-b border-(--color-rule) px-8 py-8">
                <p className="text-ui-section leading-tight tracking-[-0.02em]">
                    {metaCopy.title}
                    <span
                        lang={glossLang}
                        className="ml-2 text-ui-control tracking-normal text-(--color-gloss)"
                    >
                        ({metaCopy.gloss})
                    </span>
                </p>
                <p className="mt-4 text-ui-body leading-relaxed text-(--color-ink-soft)">
                    {metaCopy.copy}
                </p>
                {layer === 'approche' && selected?.outline && metrics && (
                    <p className="mt-4 text-ui-control leading-relaxed text-(--color-ink)">
                        {t($ => $.spacing.details.glyph, {
                            char: selected.char,
                            left: formatEm(selected.outline.leftBearing / metrics.unitsPerEm),
                            right: formatEm(selected.outline.rightBearing / metrics.unitsPerEm),
                            advance: formatEm(selected.advance / metrics.unitsPerEm),
                        })}
                    </p>
                )}
                {layer === 'approche' && tracking !== 0 && (
                    <p className="mt-4 text-ui-control text-(--color-ink)">
                        {t($ => $.spacing.details.tracking, { value: formatEm(tracking) })}
                    </p>
                )}
                {layer === 'crenage' && metrics && (
                    <p className="mt-4 text-ui-control leading-relaxed text-(--color-ink)">
                        {hasKern
                            ? t($ => $.spacing.details.pair, {
                                  pair,
                                  delta: formatUnits(pairDelta, metrics.unitsPerEm),
                                  raw:
                                      gapRaw !== null ? formatEm(gapRaw / metrics.unitsPerEm) : '—',
                                  kerned:
                                      gapKern !== null
                                          ? t($ => $.spacing.details.pairKerned, {
                                                gap: formatEm(gapKern / metrics.unitsPerEm),
                                            })
                                          : '.',
                              })
                            : t($ => $.spacing.details.pairNoKern, { pair })}
                    </p>
                )}
                {layer === 'interligne' && metrics && (
                    <p className="mt-4 text-ui-control leading-relaxed text-(--color-ink)">
                        {t($ => $.spacing.details.leading, {
                            metric: metric.toFixed(3),
                            ascent: metrics.ascent,
                            descent: metrics.descent,
                            lineGap: metrics.lineGap,
                            units: metrics.unitsPerEm,
                            collision: collision ? t($ => $.spacing.details.collision) : '',
                        })}
                    </p>
                )}
                <p className="mt-4 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                    {t($ => $.spacing.details.honesty)}
                </p>
            </div>
            <p className="px-8 py-8 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                <RoomReferences faceId={faceId}>{t($ => $.spacing.details.next)}</RoomReferences>
            </p>
        </RoomAside>
    );
}
