import type { TdOrdre } from '../data/td-ordre';
import { useTranslation } from 'react-i18next';

export type TdOrdreCopy = {
    why: readonly string[];
    derive: string;
    wordNote: string;
};

export function TdOrdreBlock({
    ordre,
    char,
    faceName,
    copy,
}: {
    ordre: TdOrdre;
    char: string;
    faceName: string;
    copy?: TdOrdreCopy;
}) {
    const { t } = useTranslation('common');
    return (
        <div className="mt-4">
            <p className="text-ui-control leading-relaxed">
                {t($ => $.tdOrder.intro, { face: faceName })}
            </p>
            <ol className="mt-3 space-y-2">
                {ordre.start.map((step, i) => {
                    const on = step.char === char;
                    return (
                        <li
                            key={step.char}
                            className="grid grid-cols-[1.5rem_1.5rem_1fr] gap-x-2 text-ui-control leading-snug"
                            style={{
                                color: on ? 'var(--color-ink)' : 'var(--color-ink-muted)',
                            }}
                        >
                            <span className="tabular text-(--color-proof-text)">{i + 1}</span>
                            <span>{step.char}</span>
                            <span className="text-(--color-ink-soft)">
                                {copy?.why[i] ?? step.why}
                            </span>
                        </li>
                    );
                })}
            </ol>
            <p className="mt-3 text-ui-control leading-relaxed text-(--color-ink-soft)">
                {copy?.derive ?? ordre.derive}
            </p>
        </div>
    );
}

export function TdWord({
    word,
    cssFamily,
    note,
    italic,
}: {
    word: string;
    cssFamily: string;
    note: string;
    italic?: boolean;
}) {
    return (
        <div className="px-2 pt-2">
            <p
                className="text-[clamp(2.4rem,7vw,4.5rem)] leading-none tracking-[-0.03em]"
                style={{ fontFamily: cssFamily, fontStyle: italic ? 'italic' : undefined }}
            >
                {word}
            </p>
            <p className="mt-2 text-ui-meta leading-relaxed text-(--color-ink-soft)">{note}</p>
        </div>
    );
}
