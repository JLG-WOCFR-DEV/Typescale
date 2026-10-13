import { UiIcon } from '../components/UiIcon';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Face } from '../data/library';
import { placeHash } from '../data/place';
import {
    PRODUCTION_GATES,
    PRODUCTION_PROFILES,
    PRODUCTION_PROOFS,
    PRODUCTION_SOURCES,
    PRODUCTION_STATUSES,
    productionProfile,
    productionRepertoire,
    productionStatus,
    type ProductionGate,
} from '../data/production';
import { useFaceOutline } from '../lib/font-outline';
import { inspectProduction, productionPackage } from '../lib/production-dossier';
import { projectFileStem, useProjectSetting, useTdDraft } from '../lib/td-draft';
import { downloadBlob, zipStore } from '../lib/zip-store';

function charList(chars: string[]): string {
    return chars
        .map(
            char =>
                `${/^\s$/u.test(char) ? '' : char} U+${char.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')}`
        )
        .join(' · ');
}

export function ProductionDossier({ face }: { face: Face }) {
    const { t, i18n } = useTranslation('rooms');
    const copy = t($ => $.production, { returnObjects: true });
    const { projectBackup } = useTdDraft(face.id);
    const outline = useFaceOutline(face.id);
    const [storedProfile, setProfile] = useProjectSetting(
        face.id,
        'production.profile',
        'discovery'
    );
    const [provenance, setProvenance] = useProjectSetting(face.id, 'production.provenance', '');
    const [exportState, setExportState] = useState<'idle' | 'success' | 'error'>('idle');
    const profile = productionProfile(storedProfile);
    const report = inspectProduction(projectBackup, profile);
    const id = useId();
    const hasSources = outline.status === 'ready' && projectBackup.glyphs.length > 0;

    function exportDossier() {
        try {
            const stem = projectFileStem(projectBackup.familyName);
            const files = productionPackage({
                project: projectBackup,
                profile,
                metrics: outline.status === 'ready' ? outline.face.metrics : null,
                stem,
                locale: i18n.resolvedLanguage?.startsWith('en') ? 'en' : 'fr',
                readme: copy.readme,
            });
            downloadBlob(zipStore(files), `${stem}-production.zip`);
            setExportState('success');
        } catch {
            setExportState('error');
        }
    }

    return (
        <section
            aria-labelledby={`${id}-title`}
            className="border-t border-(--color-rule) px-4 py-8 sm:px-8"
        >
            <h2 id={`${id}-title`} className="text-ui-section">
                {copy.title}
            </h2>
            <p className="mt-3 max-w-[65ch] text-ui-lead leading-relaxed">{copy.intro}</p>
            <label htmlFor={`${id}-profile`} className="mt-6 block text-ui-control">
                {copy.profile}
            </label>
            <select
                id={`${id}-profile`}
                value={profile}
                onChange={event => setProfile(event.target.value)}
                className="mt-2 min-h-11 w-full max-w-lg border border-(--color-rule) bg-transparent p-2 text-ui-input"
            >
                {PRODUCTION_PROFILES.map(item => (
                    <option key={item} value={item}>
                        {copy.profiles[item]}
                    </option>
                ))}
            </select>
            <details className="mt-4 border-y border-(--color-rule) py-2">
                <summary className="min-h-11 cursor-pointer py-2 text-ui-control">
                    {copy.repertoire}
                </summary>
                <p className="mt-3 max-w-[65ch] text-ui-lead leading-relaxed">
                    {copy.repertoireNote}
                </p>
                <p className="mt-3 max-w-[65ch] text-ui-control leading-relaxed wrap-anywhere">
                    {charList(productionRepertoire(profile))}
                </p>
                {profile === 'editorial' && (
                    <p className="my-4 max-w-[65ch] text-ui-lead leading-relaxed">
                        {copy.combining}
                    </p>
                )}
            </details>
            <h3 className="mt-7 text-ui-body font-medium">{copy.sourcesTitle}</h3>
            {(['regular', 'bold'] as const).map(master => {
                const item = report[master];
                return (
                    <div key={master} className="mt-4 border-b border-(--color-rule) pb-4">
                        <p className="text-ui-body">
                            {item
                                ? t($ => $.production.coverage, {
                                      style: master === 'regular' ? 'Regular' : 'Bold',
                                      present: item.present.length,
                                      required: item.required,
                                  })
                                : copy.noBold}
                        </p>
                        {item && (
                            <p className="mt-2 text-ui-control leading-relaxed wrap-anywhere">
                                {item.missing.length
                                    ? t($ => $.production.missing, {
                                          chars: charList(item.missing),
                                      })
                                    : copy.complete}
                            </p>
                        )}
                        {!!item?.empty.length && (
                            <p className="mt-2 text-ui-control text-(--color-proof-text)">
                                {t($ => $.production.empty, { chars: charList(item.empty) })}
                            </p>
                        )}
                    </div>
                );
            })}
            {report.bold && (
                <div className="mt-4 text-ui-control leading-relaxed wrap-anywhere">
                    {!!report.masters.unpaired.length && (
                        <p>
                            {t($ => $.production.unpaired, {
                                chars: charList(report.masters.unpaired),
                            })}
                        </p>
                    )}
                    <p>
                        {report.masters.incompatible.length
                            ? t($ => $.production.incompatible, {
                                  chars: charList(report.masters.incompatible),
                              })
                            : copy.compatible}
                    </p>
                </div>
            )}
            <p className="mt-3 max-w-[65ch] text-ui-control leading-relaxed text-(--color-ink-soft)">
                {copy.inspectionLimit}
            </p>
            <h3 className="mt-8 text-ui-body font-medium">{copy.gatesTitle}</h3>
            <p className="mt-3 max-w-[65ch] text-ui-lead leading-relaxed">{copy.gatesIntro}</p>
            <div className="mt-4 divide-y divide-(--color-rule)">
                {PRODUCTION_GATES.map(gate => (
                    <ProductionGateEditor key={gate} faceId={face.id} gate={gate} />
                ))}
            </div>
            <label htmlFor={`${id}-provenance`} className="mt-6 block text-ui-body font-medium">
                {copy.provenance}
            </label>
            <p
                id={`${id}-provenance-help`}
                className="mt-2 max-w-[65ch] text-ui-control text-(--color-ink-soft)"
            >
                {copy.provenanceHelp}
            </p>
            <textarea
                id={`${id}-provenance`}
                aria-describedby={`${id}-provenance-help`}
                rows={3}
                maxLength={10000}
                value={provenance}
                onChange={event => setProvenance(event.target.value)}
                className="mt-3 w-full border border-(--color-rule) bg-transparent p-3 text-ui-input"
            />
            <h3 className="mt-8 text-ui-body font-medium">{copy.proofs}</h3>
            <p className="mt-3 max-w-[65ch] text-ui-control text-(--color-ink-soft)">
                {copy.proofNote}
            </p>
            <ul className="mt-3 space-y-3 text-ui-lead leading-relaxed wrap-anywhere">
                {PRODUCTION_PROOFS[profile].map(text => (
                    <li key={text}>{text}</li>
                ))}
            </ul>
            <a
                href={placeHash('epreuve', face.id)}
                className="mt-3 inline-flex min-h-11 items-center text-ui-control underline underline-offset-4"
            >
                {copy.proofLink}
            </a>
            <div className="mt-8 border-t border-(--color-rule) pt-6">
                <button
                    type="button"
                    onClick={exportDossier}
                    className="min-h-11 border border-(--color-ink) px-4 py-2 text-ui-control"
                >
                    <span className="action-with-icon">
                        <UiIcon name="download" />
                        {copy.export}
                    </span>
                </button>
                <p className="mt-3 max-w-[65ch] text-ui-control leading-relaxed">
                    {hasSources ? copy.exportReady : copy.exportLimited}
                </p>
                <p className="mt-3 max-w-[65ch] text-ui-control leading-relaxed text-(--color-ink-soft)">
                    {copy.exportNext}
                </p>
                {exportState !== 'idle' && (
                    <p
                        role={exportState === 'error' ? 'alert' : 'status'}
                        className="mt-3 text-ui-control"
                    >
                        {exportState === 'error' ? copy.error : copy.exported}
                    </p>
                )}
            </div>
            <h3 className="mt-8 text-ui-body font-medium">{copy.references}</h3>
            <ul className="mt-2 text-ui-caption">
                {PRODUCTION_SOURCES.map(source => (
                    <li key={source.url}>
                        <a
                            href={source.url}
                            className="inline-flex min-h-11 items-center underline underline-offset-4"
                        >
                            {source.title}
                        </a>
                    </li>
                ))}
            </ul>
        </section>
    );
}

function ProductionGateEditor({ faceId, gate }: { faceId: string; gate: ProductionGate }) {
    const { t } = useTranslation('rooms');
    const copy = t($ => $.production, { returnObjects: true });
    const [storedStatus, setStatus] = useProjectSetting(
        faceId,
        `production.${gate}.status`,
        'pending'
    );
    const [evidence, setEvidence] = useProjectSetting(faceId, `production.${gate}.evidence`, '');
    const id = useId();
    return (
        <fieldset className="py-5">
            <legend className="pt-5 text-ui-body font-medium">{copy.gates[gate].title}</legend>
            <p className="max-w-[65ch] text-ui-lead leading-relaxed">{copy.gates[gate].action}</p>
            <label htmlFor={`${id}-status`} className="mt-4 block text-ui-control">
                {copy.status}
            </label>
            <select
                id={`${id}-status`}
                value={productionStatus(storedStatus)}
                onChange={event => setStatus(event.target.value)}
                className="mt-2 min-h-11 w-full max-w-sm border border-(--color-rule) bg-transparent p-2 text-ui-input"
            >
                {PRODUCTION_STATUSES.map(item => (
                    <option key={item} value={item}>
                        {copy.statuses[item]}
                    </option>
                ))}
            </select>
            <label htmlFor={`${id}-evidence`} className="mt-4 block text-ui-control">
                {copy.evidence}
            </label>
            <textarea
                id={`${id}-evidence`}
                rows={3}
                maxLength={10000}
                value={evidence}
                onChange={event => setEvidence(event.target.value)}
                className="mt-2 w-full border border-(--color-rule) bg-transparent p-3 text-ui-input"
            />
        </fieldset>
    );
}
