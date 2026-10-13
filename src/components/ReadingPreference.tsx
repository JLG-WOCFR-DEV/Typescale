import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import {
    READING_PREFERENCES,
    setReadingPreference,
    useReadingPreference,
    type ReadingPreference as ReadingPreferenceValue,
} from '../lib/reading-preference';

export function ReadingPreference({ compact = false }: { compact?: boolean }) {
    const { t } = useTranslation('common');
    const state = useReadingPreference();
    const descriptionId = useId();

    return (
        <section
            className={compact ? 'px-4 py-3' : 'border-b border-(--color-rule) px-4 py-3 sm:px-8'}
        >
            <div className="flex flex-wrap items-end gap-x-4 gap-y-2">
                <label
                    className={`flex w-full min-w-0 flex-col text-ui-caption font-medium ${compact ? '' : 'sm:w-auto sm:min-w-40'}`}
                >
                    {t($ => $.readingPreference.label)}
                    <select
                        value={state.mode}
                        aria-describedby={descriptionId}
                        onChange={event =>
                            setReadingPreference(event.target.value as ReadingPreferenceValue)
                        }
                        className="mt-1 min-h-11 w-full max-w-full border border-(--color-rule) bg-transparent px-2 text-ui-input"
                    >
                        {READING_PREFERENCES.map(mode => (
                            <option key={mode} value={mode}>
                                {t($ => $.readingPreference.options[mode])}
                            </option>
                        ))}
                    </select>
                </label>
                <p
                    id={descriptionId}
                    className="min-w-0 flex-[1_1_18rem] text-ui-control leading-relaxed text-(--color-ink-soft)"
                >
                    {t($ => $.readingPreference.description)}
                </p>
            </div>
            {state.storageStatus === 'memory' && (
                <p role="status" className="mt-2 text-ui-meta text-(--color-proof-text)">
                    {t($ => $.readingPreference.storageMemory)}
                </p>
            )}
        </section>
    );
}
