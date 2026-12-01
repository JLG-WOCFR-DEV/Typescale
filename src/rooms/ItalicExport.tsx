import { useState } from 'react';
import { useTranslation } from 'react-i18next';

export function ItalicExport({ onDownload }: { onDownload: (angle: number) => Promise<void> }) {
    const { t } = useTranslation('rooms');
    const copy = t($ => $.drawingPractice.italic, { returnObjects: true });
    const [angle, setAngle] = useState('');
    const [pending, setPending] = useState(false);
    const [failed, setFailed] = useState(false);

    return (
        <details className="border-y border-(--color-rule)">
            <summary className="min-h-11 cursor-pointer py-3 text-ui-control">
                {copy.options}
            </summary>
            <form
                className="flex flex-wrap items-end gap-3 pb-3"
                onSubmit={async event => {
                    event.preventDefault();
                    if (pending) return;
                    setPending(true);
                    setFailed(false);
                    try {
                        await onDownload(Number(angle));
                    } catch {
                        setFailed(true);
                    } finally {
                        setPending(false);
                    }
                }}
            >
                <label className="text-ui-control">
                    {copy.angle}
                    <input
                        type="number"
                        min={0.1}
                        max={45}
                        step={0.1}
                        required
                        value={angle}
                        onChange={event => setAngle(event.currentTarget.value)}
                        className="block min-h-11 w-24 border border-(--color-rule) px-2 text-ui-input"
                    />
                </label>
                <button
                    type="submit"
                    disabled={pending}
                    className="min-h-11 border border-(--color-ink) px-4 text-ui-control"
                >
                    {copy.export}
                </button>
                {failed && (
                    <p
                        role="alert"
                        className="basis-full text-ui-control text-(--color-proof-text)"
                    >
                        {copy.error}
                    </p>
                )}
            </form>
        </details>
    );
}
