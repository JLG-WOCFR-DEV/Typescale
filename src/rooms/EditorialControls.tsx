import { UiIcon } from '../components/UiIcon';
import { useId, type ReactNode } from 'react';
import {
    EDITORIAL_LIMITS,
    type EditorialNumber,
    type EditorialRoom,
} from '../data/editorial-workshop';
import { MAX_TEXT_SETTING_LENGTH } from '../lib/project-workspace';
import { useEditorialCopy, type useEditorialWorkshop } from '../lib/use-editorial-workshop';

type Workshop = ReturnType<typeof useEditorialWorkshop>;

export function EditorialControls({
    room,
    workshop,
    onExport,
    children,
}: {
    room: EditorialRoom;
    workshop: Workshop;
    onExport: () => void;
    children?: ReactNode;
}) {
    const { copy, t } = useEditorialCopy();
    const { options, update, draft } = workshop;
    const id = useId();
    const numbers: EditorialNumber[] = [
        'inner',
        'outer',
        'top',
        'bottom',
        'gutter',
        'body',
        'leading',
    ];
    const switches =
        room === 'edition'
            ? (['hierarchy', 'tabular'] as const)
            : room === 'livre'
              ? (['grid', 'justify', 'protection', 'chapterBreak'] as const)
              : (['grid', 'justify'] as const);
    return (
        <div className="editorial-controls">
            <fieldset disabled={draft.unavailableReason !== null}>
                <legend className="text-ui-section">{copy.labels.shared}</legend>
                <p className="mt-2 text-ui-body text-(--color-ink-soft)">
                    {copy.rooms[room].intro}
                </p>
                {room !== 'edition' && (
                    <>
                        <div className="editorial-fields">
                            <label>
                                {copy.controls.format}
                                <select
                                    value={options.format}
                                    onChange={event => update('format', event.target.value)}
                                >
                                    <option value="a5">A5 · 148 × 210 mm</option>
                                    <option value="a4">A4 · 210 × 297 mm</option>
                                </select>
                            </label>
                            <label>
                                {copy.controls.columns}
                                <select
                                    value={options.columns}
                                    onChange={event =>
                                        update('columns', Number(event.target.value))
                                    }
                                >
                                    <option value={1}>{copy.labels.one}</option>
                                    <option value={2}>{copy.labels.two}</option>
                                </select>
                            </label>
                        </div>
                        {numbers.map(key => (
                            <div className="editorial-range" key={key}>
                                <span>
                                    <label htmlFor={`${id}-${key}`}>{copy.controls[key]}</label>
                                    <output>
                                        {options[key]}{' '}
                                        {key === 'body' || key === 'leading'
                                            ? copy.labels.pt
                                            : copy.labels.mm}
                                    </output>
                                </span>
                                <input
                                    id={`${id}-${key}`}
                                    type="range"
                                    min={
                                        key === 'leading'
                                            ? Math.max(14, options.body + 2)
                                            : EDITORIAL_LIMITS[key][0]
                                    }
                                    max={EDITORIAL_LIMITS[key][1]}
                                    step={1}
                                    value={options[key]}
                                    disabled={key === 'gutter' && options.columns === 1}
                                    onChange={event => update(key, Number(event.target.value))}
                                />
                            </div>
                        ))}
                    </>
                )}
                <div className="editorial-switches">
                    {switches.map(key => (
                        <label key={key}>
                            <input
                                id={`${id}-${key}`}
                                type="checkbox"
                                checked={options[key]}
                                onChange={event => update(key, event.target.checked)}
                            />
                            {copy.controls[key]}
                        </label>
                    ))}
                </div>
                <label htmlFor={`${id}-observation`} className="block text-ui-heading">
                    {copy.controls.observation}
                </label>
                <textarea
                    id={`${id}-observation`}
                    rows={4}
                    maxLength={MAX_TEXT_SETTING_LENGTH}
                    aria-describedby={`${id}-count`}
                    value={workshop.observation}
                    onChange={event => update(`${room}.observation`, event.target.value)}
                />
                <p id={`${id}-count`} className="text-ui-caption text-(--color-ink-soft)">
                    {t($ => $.editorialWorkshop.labels.counter, {
                        count: workshop.observation.length,
                        max: MAX_TEXT_SETTING_LENGTH,
                    })}
                </p>
                <button type="button" className="editorial-export" onClick={onExport}>
                    <span className="action-with-icon">
                        <UiIcon name="download" />
                        {copy.controls.export}
                    </span>
                </button>
                <p className="mt-2 text-ui-caption text-(--color-ink-soft)">
                    {copy.labels.exportHint}
                </p>
                {children}
                <details className="editorial-source">
                    <summary>{copy.controls.source}</summary>
                    <label className="editorial-fields">
                        {copy.controls.textLanguage}
                        <select
                            value={options.textLanguage}
                            onChange={event => update('textLanguage', event.target.value)}
                        >
                            <option value="fr">{copy.controls.french}</option>
                            <option value="en">{copy.controls.english}</option>
                        </select>
                    </label>
                    <label htmlFor={`${id}-text`} className="mt-3 block">
                        {copy.controls.text}
                    </label>
                    <textarea
                        id={`${id}-text`}
                        rows={8}
                        maxLength={MAX_TEXT_SETTING_LENGTH}
                        aria-describedby={`${id}-text-count`}
                        value={workshop.text}
                        onChange={event => update('text', event.target.value)}
                    />
                    <p id={`${id}-text-count`} className="text-ui-caption">
                        {t($ => $.editorialWorkshop.labels.counter, {
                            count: workshop.text.length,
                            max: MAX_TEXT_SETTING_LENGTH,
                        })}
                    </p>
                </details>
            </fieldset>
            <p className="mt-4 text-ui-caption" role="status">
                {workshop.error ? copy.status.error : copy.status[draft.storageStatus]}
            </p>
        </div>
    );
}
