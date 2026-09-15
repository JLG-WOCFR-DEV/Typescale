import { useTranslation } from 'react-i18next';

// A scrollable region needs a tab stop so keyboard users can pan overflowing code.
/* oxlint-disable jsx-a11y/no-noninteractive-tabindex */

export function ScrollableCode({
    children,
    className,
    style,
}: {
    children: React.ReactNode;
    className?: string;
    style?: React.CSSProperties;
}) {
    const { t } = useTranslation('common');
    return (
        <pre
            tabIndex={0}
            role="region"
            aria-label={t($ => $.accessibility.scrollableCode)}
            data-keyboard-scope="local"
            className={className}
            style={style}
        >
            {children}
        </pre>
    );
}
