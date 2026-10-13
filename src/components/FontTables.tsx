import { useId } from 'react';
import { useTranslation } from 'react-i18next';

const GROUPS = {
    identity: ['head', 'maxp', 'name'],
    metrics: ['hhea', 'hmtx', 'OS/2'],
    mapping: ['cmap'],
    layout: ['GSUB', 'GPOS', 'GDEF', 'kern'],
    outlines: ['glyf', 'loca', 'CFF ', 'CFF2'],
    variations: ['fvar', 'gvar', 'avar', 'HVAR', 'MVAR', 'STAT'],
    hinting: ['fpgm', 'prep', 'cvt ', 'gasp'],
} as const;

export function FontTables({
    tables,
    headingLevel = 4,
}: {
    tables?: readonly string[];
    headingLevel?: 2 | 4;
}) {
    const { t } = useTranslation('common');
    const copy = t($ => $.fileCapabilities.directory, { returnObjects: true });
    const id = useId();
    const Heading = headingLevel === 2 ? 'h2' : 'h4';
    const known = tables !== undefined;
    return (
        <section aria-labelledby={id} className="mt-6 border-t border-(--color-rule) pt-5">
            <Heading id={id} className="text-ui-body font-medium">
                {copy.title}
            </Heading>
            <p className="mt-2 break-words font-mono text-ui-body">
                {known ? tables.join(' · ') || copy.empty : copy.unavailable}
            </p>
            <p className="mt-2 text-ui-body leading-relaxed text-(--color-ink-soft)">
                {copy.scope}
            </p>
            <details className="mt-4">
                <summary className="min-h-11 cursor-pointer py-2 text-ui-control">
                    {copy.explain}
                </summary>
                <dl className="divide-y divide-(--color-rule)">
                    {Object.entries(GROUPS).map(([group, tags]) => (
                        <div key={group} className="py-3">
                            <dt className="text-ui-body font-medium">
                                {copy.groups[group as keyof typeof GROUPS]}
                            </dt>
                            <dd className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-ui-caption">
                                {tags.map(tag => (
                                    <span key={tag}>
                                        <code>{tag.trim()}</code>
                                        {' · '}
                                        {known
                                            ? tables.includes(tag)
                                                ? copy.present
                                                : copy.absent
                                            : copy.unknown}
                                    </span>
                                ))}
                            </dd>
                        </div>
                    ))}
                </dl>
                <p className="mt-4 text-ui-body leading-relaxed text-(--color-ink-soft)">
                    {copy.kerningNote}{' '}
                    <a
                        className="underline underline-offset-4"
                        href="https://learn.microsoft.com/en-us/typography/opentype/spec/kern"
                    >
                        kern / GPOS
                    </a>
                </p>
                <p className="mt-3 text-ui-body leading-relaxed text-(--color-ink-soft)">
                    {copy.statNote}{' '}
                    <a
                        className="underline underline-offset-4"
                        href="https://learn.microsoft.com/en-us/typography/opentype/spec/stat"
                    >
                        STAT
                    </a>
                </p>
            </details>
            <p className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-ui-caption">
                <a
                    className="underline underline-offset-4"
                    href="https://learn.microsoft.com/en-us/typography/opentype/spec/otff"
                >
                    OpenType 1.9.1
                </a>
                <a
                    className="underline underline-offset-4"
                    href="https://www.w3.org/TR/2024/REC-WOFF2-20240808/"
                >
                    WOFF2 · W3C
                </a>
            </p>
        </section>
    );
}
