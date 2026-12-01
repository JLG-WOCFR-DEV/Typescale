import { RoomReferences } from '../components/RoomLink';
import { useTranslation } from 'react-i18next';
import { RoomAside } from '../components/RoomFrame';
import { TdOrdreBlock } from '../components/TdOrdreBlock';
import type { Face } from '../data/library';
import { VARIABLE_LAYERS, type VariableLayerId } from '../data/variable-font';
import { ordreFor } from '../data/td-ordre';
import { compatibility } from '../lib/td-outline';
import { compatibilityHint } from '../lib/variable-masters';

export function VariableAside({
    layer,
    ordre,
    faceName,
    faceId,
    nCheck,
    oCheck,
    nCommandCount,
    fromFigma,
    wght,
    warnings,
}: {
    layer: VariableLayerId;
    ordre: ReturnType<typeof ordreFor>;
    faceName: string;
    faceId: Face['id'];
    nCheck: ReturnType<typeof compatibility> | null;
    oCheck: ReturnType<typeof compatibility> | null;
    nCommandCount: number | undefined;
    fromFigma: boolean;
    wght: number;
    warnings: string[];
}) {
    const { t, i18n } = useTranslation('rooms');
    const meta = VARIABLE_LAYERS.find(item => item.id === layer)!;
    const metaCopy = t($ => $.variableRoom.layers[meta.id], {
        returnObjects: true,
    });
    const orderCopy = t($ => $.fonte.orders[faceId], { returnObjects: true });
    const glossLang = i18n.resolvedLanguage === 'en' ? 'fr' : 'en';
    return (
        <RoomAside>
            <div className="border-b border-(--color-rule) px-8 py-8">
                <p className="text-ui-section leading-tight tracking-[-0.02em]">
                    {metaCopy.title}
                    {metaCopy.gloss !== metaCopy.title && (
                        <span
                            lang={glossLang}
                            className="ml-2 text-ui-control tracking-normal text-(--color-gloss)"
                        >
                            ({metaCopy.gloss})
                        </span>
                    )}
                </p>
                <p className="mt-4 text-ui-body leading-relaxed text-(--color-ink-soft)">
                    {metaCopy.copy}
                </p>
                <TdOrdreBlock
                    ordre={ordre}
                    char={ordre.start[0]?.char ?? 'n'}
                    faceName={faceName}
                    copy={orderCopy}
                />
                {nCheck && !nCheck.ok && (
                    <p className="mt-4 text-ui-control leading-relaxed text-(--color-proof-text)">
                        {localizeCompatibility(nCheck.reason, t)}
                    </p>
                )}
                {nCheck?.ok && (
                    <p className="mt-4 text-ui-control leading-relaxed">
                        {t($ => $.variableRoom.details.compatible, {
                            count: nCommandCount ?? 0,
                            o: oCheck?.ok ? t($ => $.variableRoom.details.yes) : '—',
                            source: fromFigma ? t($ => $.variableRoom.details.figmaSource) : '',
                        })}
                    </p>
                )}
                {layer === 'axe' && (
                    <p className="mt-4 text-ui-control leading-relaxed">
                        {t($ => $.variableRoom.details.frozen, { weight: wght })}
                    </p>
                )}
                {warnings.map(warning => (
                    <p
                        key={warning}
                        role="alert"
                        className="mt-3 text-ui-control leading-relaxed text-(--color-proof-text)"
                    >
                        {warning}
                    </p>
                ))}
                <details className="mt-4 border-t border-(--color-rule)">
                    <summary className="min-h-11 cursor-pointer py-3 text-ui-control font-medium">
                        {t($ => $.drawingPractice.bold.title)}
                    </summary>
                    <p className="text-ui-control leading-relaxed">
                        {t($ => $.drawingPractice.bold.copy)}
                    </p>
                </details>
                <p className="mt-4 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                    {t($ => $.variableRoom.details.honesty)}
                </p>
            </div>
            <p className="px-8 py-8 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                <RoomReferences faceId={faceId}>
                    {t($ => $.variableRoom.details.next)}
                </RoomReferences>
            </p>
        </RoomAside>
    );
}

function localizeCompatibility(
    reason: string,
    t: ReturnType<typeof useTranslation<'rooms'>>['t']
): string {
    const hint = compatibilityHint(reason);
    if (hint.kind === 'count') {
        return t($ => $.variableRoom.status.incompatibleCount, {
            regular: hint.regular,
            bold: hint.bold,
        });
    }
    return t($ => $.variableRoom.status.incompatibleTypes);
}
