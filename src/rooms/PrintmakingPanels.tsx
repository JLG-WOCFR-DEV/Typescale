import { UiIcon } from '../components/UiIcon';
import { useTranslation } from 'react-i18next';
import type { FaceId } from '../data/library';
import { RoomAside, RoomStage } from '../components/RoomFrame';
import { SelectionGroup } from '../components/SelectionGroup';
import { placeHash } from '../data/place';
import {
    bookletSheets,
    PREPRESS_CHECKS,
    PRINT_MODES,
    PRINT_PASSES,
    PRINT_PROCESSES,
    PRINT_SOURCES,
    REPRINT_TEXT_LIMIT,
} from '../data/printmaking';
import { MAX_TEXT_SETTING_LENGTH } from '../lib/project-workspace';
import type { usePrintmaking } from '../lib/use-printmaking';
import { PrintHalftone } from './PrintInkProof';

type Workshop = ReturnType<typeof usePrintmaking>;

export function PrintmakingControls({ workshop }: { workshop: Workshop }) {
    const { copy, options, update, t } = workshop;
    const disabled = workshop.draft.unavailableReason !== null;
    return (
        <RoomAside className="printmaking-aside">
            <fieldset disabled={disabled} className="printmaking-section">
                <legend>{copy.mode}</legend>
                <SelectionGroup
                    label={copy.mode}
                    selectedId={options.mode}
                    onSelect={value => update('mode', value)}
                    options={PRINT_MODES.map(id => ({
                        id,
                        label: copy.modes[id],
                        disabled,
                    }))}
                    className="printmaking-choices"
                    buttonClassName="printmaking-choice"
                    buttonStyle={(_, selected) => ({
                        boxShadow: selected ? 'inset 0 -2px 0 var(--color-ink)' : undefined,
                    })}
                />
                <label className="printmaking-check">
                    <input
                        type="checkbox"
                        checked={options.overprint}
                        onChange={event => update('overprint', event.target.checked)}
                    />
                    {copy.overprint}
                </label>
                <label className="printmaking-field">
                    {copy.shift}
                    <span>
                        {options.shift.toFixed(1)} {copy.shiftUnit}
                    </span>
                    <input
                        type="range"
                        min="-2"
                        max="2"
                        step="0.1"
                        value={options.shift}
                        onChange={event => update('shift', Number(event.target.value))}
                    />
                </label>
                <p className="printmaking-note">{copy.shiftNote}</p>
                <label className="printmaking-field">
                    {copy.tone}
                    <span>{options.tone}%</span>
                    <input
                        type="range"
                        min="0"
                        max="100"
                        step="1"
                        value={options.tone}
                        onChange={event => update('tone', Number(event.target.value))}
                    />
                </label>
                <label className="printmaking-field">
                    {copy.pitch}
                    <span>
                        {options.pitch} {copy.pitchUnit}
                    </span>
                    <input
                        type="range"
                        min="4"
                        max="20"
                        step="1"
                        value={options.pitch}
                        onChange={event => update('pitch', Number(event.target.value))}
                    />
                </label>
                <label className="printmaking-field">
                    {copy.reprintText}
                    <input
                        type="text"
                        maxLength={REPRINT_TEXT_LIMIT}
                        value={options.reprintText}
                        onChange={event => update('reprintText', event.target.value)}
                    />
                    <span>
                        {t($ => $.printmaking.count, {
                            count: options.reprintText.length,
                            max: REPRINT_TEXT_LIMIT,
                        })}
                    </span>
                </label>
            </fieldset>
        </RoomAside>
    );
}

export function PrintmakingLessons({ workshop }: { workshop: Workshop }) {
    const { copy, options, update } = workshop;
    const disabled = workshop.draft.unavailableReason !== null;
    return (
        <RoomStage className="printmaking-more">
            <section className="printmaking-section">
                <h2>{copy.reprintTitle}</h2>
                <p>{copy.reprintCopy}</p>
                <fieldset disabled={disabled}>
                    <SelectionGroup
                        label={copy.pass}
                        selectedId={options.pass}
                        onSelect={value => update('pass', value)}
                        options={PRINT_PASSES.map(id => ({
                            id,
                            label: copy.passes[id],
                            disabled,
                        }))}
                        className="printmaking-choices"
                        buttonClassName="printmaking-choice"
                        buttonStyle={(_, selected) => ({
                            boxShadow: selected ? 'inset 0 -2px 0 var(--color-ink)' : undefined,
                        })}
                    />
                </fieldset>
                {!options.reprintText.trim() && <p role="status">{copy.reprintEmpty}</p>}
            </section>
            <section className="printmaking-section">
                <h2>{copy.halftoneTitle}</h2>
                <p>{copy.halftoneCopy}</p>
                <PrintHalftone options={options} copy={copy} />
            </section>
            <section className="printmaking-section">
                <h2>{copy.foldTitle}</h2>
                <p>{copy.foldCopy}</p>
                <label className="printmaking-field">
                    {copy.sheets}
                    <select
                        value={options.sheets}
                        disabled={disabled}
                        onChange={event => update('sheets', Number(event.target.value))}
                    >
                        {[1, 2, 3].map(sheets => (
                            <option key={sheets} value={sheets}>
                                {sheets} · {sheets * 4} p.
                            </option>
                        ))}
                    </select>
                </label>
                <table className="printmaking-fold">
                    <thead>
                        <tr>
                            <th scope="col">{copy.sheet}</th>
                            <th scope="col">{copy.front}</th>
                            <th scope="col">{copy.back}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {bookletSheets(options.sheets).map(sheet => (
                            <tr key={sheet.sheet}>
                                <th scope="row">{sheet.sheet}</th>
                                <td>{sheet.front.join(' | ')}</td>
                                <td>{sheet.back.join(' | ')}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <p>{copy.foldNote}</p>
            </section>
        </RoomStage>
    );
}

export function PrintmakingProject({
    workshop,
    faceId,
    onExport,
    exported,
}: {
    workshop: Workshop;
    faceId: FaceId;
    onExport: () => void;
    exported: boolean;
}) {
    const { copy, update, draft, settings, t } = workshop;
    const { t: common } = useTranslation('common');
    const disabled = draft.unavailableReason !== null;
    const completed = PREPRESS_CHECKS.filter(
        check => settings[`printmaking.check.${check}`] === true
    );
    return (
        <RoomAside className="printmaking-aside">
            <section className="printmaking-section">
                <h2>{copy.exercise}</h2>
                <p>{copy.task}</p>
                <label className="printmaking-field">
                    {copy.observations}
                    <textarea
                        disabled={disabled}
                        rows={5}
                        maxLength={MAX_TEXT_SETTING_LENGTH}
                        value={workshop.observation}
                        onChange={event => update('observation', event.target.value)}
                    />
                    <span>
                        {t($ => $.printmaking.count, {
                            count: workshop.observation.length,
                            max: MAX_TEXT_SETTING_LENGTH,
                        })}
                    </span>
                </label>
                {workshop.error && <p role="alert">{copy.error}</p>}
                {!disabled && (
                    <p role="status">
                        {draft.storageStatus === 'recovered'
                            ? common($ => $.workspace.recoveryTitle)
                            : common($ =>
                                  draft.storageStatus === 'memory'
                                      ? $.storage.memory
                                      : $.storage.saved
                              )}
                    </p>
                )}
                <button
                    type="button"
                    className="printmaking-export"
                    disabled={disabled}
                    onClick={onExport}
                >
                    <span className="action-with-icon">
                        <UiIcon name="download" />
                        {copy.export}
                    </span>
                </button>
                <p className="printmaking-note">{copy.exportHint}</p>
                {exported && <p role="status">{copy.exported}</p>}
                <a className="printmaking-link" href={placeHash('edition', faceId)}>
                    {copy.editionLink}
                </a>
            </section>
            <section className="printmaking-section">
                <h2>{copy.processTitle}</h2>
                <p>{copy.processIntro}</p>
                {PRINT_PROCESSES.map(process => (
                    <details key={process}>
                        <summary>{copy.processes[process].title}</summary>
                        <p>{copy.processes[process].text}</p>
                    </details>
                ))}
            </section>
            <section className="printmaking-section">
                <h2>{copy.prepressTitle}</h2>
                <p>{copy.declared}</p>
                <fieldset disabled={disabled}>
                    {PREPRESS_CHECKS.map(check => (
                        <label className="printmaking-check" key={check}>
                            <input
                                type="checkbox"
                                checked={settings[`printmaking.check.${check}`] === true}
                                onChange={event => update(`check.${check}`, event.target.checked)}
                            />
                            {copy.checks[check]}
                        </label>
                    ))}
                </fieldset>
                <p>
                    {t($ => $.printmaking.checked, {
                        count: completed.length,
                        total: PREPRESS_CHECKS.length,
                    })}
                </p>
            </section>
            <section className="printmaking-section">
                <h2>{copy.sourcesTitle}</h2>
                <p>{copy.sourcesCopy}</p>
                <ul>
                    {Object.entries(PRINT_SOURCES).map(([id, source]) => (
                        <li key={id}>
                            <a
                                className="printmaking-link"
                                href={source.url}
                                target="_blank"
                                rel="noreferrer"
                            >
                                {source.label}
                            </a>
                        </li>
                    ))}
                </ul>
            </section>
        </RoomAside>
    );
}
