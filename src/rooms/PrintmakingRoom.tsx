import { useRef, useState } from 'react';
import { RoomFrame, RoomHeader, RoomStage } from '../components/RoomFrame';
import type { Face } from '../data/library';
import { inkPlates, PREPRESS_CHECKS, PRINT_SOURCES } from '../data/printmaking';
import { usePrintmaking } from '../lib/use-printmaking';
import { downloadBlob } from '../lib/zip-store';
import { PrintInkProof } from './PrintInkProof';
import { PrintmakingControls, PrintmakingLessons, PrintmakingProject } from './PrintmakingPanels';
import { PantoneLesson } from './PantoneLesson';
import './PrintmakingRoom.css';

export function PrintmakingRoom({ face }: { face: Face }) {
    const workshop = usePrintmaking(face.id);
    const { copy, options, draft, settings } = workshop;
    const [view, setView] = useState('all');
    const [exported, setExported] = useState<string | null>(null);
    const pantoneTitle = useRef<HTMLHeadingElement>(null);
    const plates = inkPlates(options.mode);
    const separation = view === 'reprint' || plates.some(plate => plate.id === view) ? view : 'all';
    const disabled = draft.unavailableReason !== null;
    const completed = PREPRESS_CHECKS.filter(
        check => settings[`printmaking.check.${check}`] === true
    );
    function exportComparison() {
        if (disabled) return;
        downloadBlob(
            new Blob(
                [
                    JSON.stringify(
                        {
                            version: 1,
                            kind: 'atelier-printmaking-comparison',
                            projectId: draft.projectId,
                            projectName: draft.familyName,
                            faceId: face.id,
                            renderedFamily: face.cssFamily,
                            source:
                                face.reference?.map(font => font.name).join(', ') ?? face.cssFamily,
                            substitution: face.substitute ?? null,
                            language: workshop.i18n.resolvedLanguage ?? 'fr',
                            options,
                            observation: workshop.observation,
                            editorialText:
                                typeof settings['editorial.text'] === 'string'
                                    ? settings['editorial.text']
                                    : null,
                            declaredChecks: completed,
                            sources: PRINT_SOURCES,
                            limitations: {
                                rgbSimulation: true,
                                iccProfile: false,
                                printableSeparations: false,
                                printApproval: false,
                            },
                        },
                        null,
                        2
                    ),
                ],
                { type: 'application/json' }
            ),
            `atelier-impression-${face.id}.json`
        );
        setExported(draft.projectId);
    }
    return (
        <RoomFrame face={face}>
            <div className="printmaking-layout">
                <RoomStage className="printmaking-stage">
                    <RoomHeader title={copy.title} label={copy.label} />
                    <div className="printmaking-intro">
                        <p>{copy.intro}</p>
                        <button
                            type="button"
                            className="pantone-jump"
                            onClick={() => {
                                pantoneTitle.current?.focus({ preventScroll: true });
                                pantoneTitle.current?.scrollIntoView({ block: 'start' });
                            }}
                        >
                            {copy.pantone.jump}
                        </button>
                    </div>
                    <div className="printmaking-canvas">
                        <label className="printmaking-field">
                            {copy.view}
                            <select
                                value={separation}
                                onChange={event => setView(event.target.value)}
                            >
                                <option value="all">{copy.all}</option>
                                {plates.map(plate => (
                                    <option key={plate.id} value={plate.id}>
                                        {copy.inks[plate.id]}
                                    </option>
                                ))}
                                <option value="reprint">{copy.inks.reprint}</option>
                            </select>
                        </label>
                        <PrintInkProof
                            face={face}
                            options={options}
                            separation={separation}
                            copy={copy}
                        />
                        <p className="printmaking-note">{copy.modeNotes[options.mode]}</p>
                        <p className="printmaking-note">
                            {options.overprint ? copy.overlap : copy.knockout}
                        </p>
                        <p className="printmaking-note">{copy.limits}</p>
                    </div>
                </RoomStage>
                <PrintmakingControls workshop={workshop} />
                <PantoneLesson face={face} titleRef={pantoneTitle} />
                <PrintmakingLessons workshop={workshop} />
                <PrintmakingProject
                    workshop={workshop}
                    faceId={face.id}
                    onExport={exportComparison}
                    exported={exported === draft.projectId}
                />
            </div>
        </RoomFrame>
    );
}
