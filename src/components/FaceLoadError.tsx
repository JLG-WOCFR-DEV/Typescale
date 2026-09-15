import { useTranslation } from 'react-i18next';

export function FaceLoadError({
    message,
    onRetry,
    className,
}: {
    message: string;
    onRetry: () => void;
    className?: string;
}) {
    const { t } = useTranslation('common');
    return (
        <div className={className}>
            <p className="text-ui-control text-(--color-ink-soft)" role="alert">
                {message}
            </p>
            <button
                type="button"
                onClick={onRetry}
                className="mt-2 min-h-11 border border-(--color-ink) px-4 text-ui-control"
            >
                {t($ => $.app.retryFont)}
            </button>
        </div>
    );
}
