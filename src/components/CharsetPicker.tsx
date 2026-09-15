import {
    CHARSET_GROUPS,
    displayChar,
    type CharsetGroup,
    type CharsetGroupId,
} from '../data/charset-fr';
import { useTranslation } from 'react-i18next';
import { SelectionGroup } from './SelectionGroup';

export function CharsetPicker({
    cssFamily,
    group,
    char,
    onGroup,
    onChar,
    marks,
    groups = CHARSET_GROUPS,
    steps,
}: {
    cssFamily: string;
    group: CharsetGroupId;
    char: string;
    onGroup: (id: CharsetGroupId) => void;
    onChar: (char: string) => void;
    marks?: Set<string>;
    groups?: CharsetGroup[];
    /** Caractères de référence, dans l’ordre : badge 1, 2, 3… */
    steps?: string[];
}) {
    const { t, i18n } = useTranslation('common');
    const english = i18n.resolvedLanguage === 'en';
    const active = groups.find(g => g.id === group) ?? groups[0];
    const compact = active.glyphs.length > 8;

    return (
        <div>
            <SelectionGroup
                label={t($ => $.selectionGroups.charsetCategories)}
                selectedId={group}
                onSelect={id => {
                    const next = groups.find(candidate => candidate.id === id);
                    if (!next) return;
                    onGroup(next.id);
                    if (!next.glyphs.some(glyph => glyph.char === char)) {
                        onChar(next.glyphs[0].char);
                    }
                }}
                options={groups.map(charsetGroup => ({
                    id: charsetGroup.id,
                    label: english ? charsetGroup.termEn : charsetGroup.title,
                }))}
                className="flex flex-wrap gap-1"
                buttonClassName="min-h-11 px-3 text-ui-control"
                buttonStyle={(_, selected) => ({
                    color: selected ? 'var(--color-ink)' : 'var(--color-ink-soft)',
                    boxShadow: selected ? 'inset 0 -2px 0 var(--color-ink)' : undefined,
                })}
            />
            <SelectionGroup
                label={t($ => $.selectionGroups.charsetGlyphs)}
                selectedId={char}
                onSelect={onChar}
                options={active.glyphs.map(glyph => {
                    const has = marks?.has(glyph.char);
                    const step = steps?.indexOf(glyph.char) ?? -1;
                    return {
                        id: glyph.char,
                        title: glyph.name,
                        accessibleLabel: glyph.name,
                        label: (
                            <>
                                {step >= 0 && group === 'noyau' ? (
                                    <span
                                        className="mr-0.5 align-top text-ui-micro tracking-[0.08em] text-(--color-proof-text)"
                                        style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}
                                    >
                                        {step + 1}
                                    </span>
                                ) : null}
                                {displayChar(glyph)}
                                {has ? (
                                    <span className="ml-0.5 align-top text-ui-micro text-(--color-proof-text)">
                                        ●
                                    </span>
                                ) : null}
                            </>
                        ),
                    };
                })}
                className="mt-2 flex flex-wrap gap-0.5"
                buttonClassName={
                    compact
                        ? 'min-h-11 min-w-9 px-1.5 text-ui-section leading-none'
                        : 'min-h-11 min-w-11 px-2 text-ui-glyph-lg leading-none'
                }
                buttonStyle={(_, selected) => ({
                    fontFamily: cssFamily,
                    color: selected ? 'var(--color-ink)' : 'var(--color-ink-soft)',
                    boxShadow: selected ? 'inset 0 -2px 0 var(--color-ink)' : undefined,
                })}
            />
        </div>
    );
}
