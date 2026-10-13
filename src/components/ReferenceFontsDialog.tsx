import { IconButton } from './IconButton';
import { useEffect, useRef, useState, type DragEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { containDialogTab } from '../lib/dialog-focus';
import { FACES, type FaceId } from '../data/library';
import { fontCatalogueEntry } from '../data/font-catalogue';
import { FileCapabilities } from './FileCapabilities';
// Cancel stray file drops inside the modal so they cannot navigate away.
/* oxlint-disable jsx-a11y/no-noninteractive-element-interactions */
import {
    importReferenceFont,
    removeReferenceFont,
    REFERENCE_SLOTS,
    useReferenceFonts,
    type ReferenceSlot,
} from '../lib/reference-fonts';

export function ReferenceFontsDialog({
    initialFaceId,
    onClose,
}: {
    initialFaceId: FaceId;
    onClose: () => void;
}) {
    const { t } = useTranslation(['common', 'course']);
    const state = useReferenceFonts();
    const [faceId, setFaceId] = useState(initialFaceId);
    const [slot, setSlot] = useState<ReferenceSlot>('regular');
    const [busy, setBusy] = useState(false);
    const [dragging, setDragging] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const dialogRef = useRef<HTMLDialogElement>(null);
    const fileRef = useRef<HTMLInputElement>(null);
    const busyRef = useRef(false);
    const returnFocusRef = useRef<HTMLElement | null>(null);

    useEffect(() => {
        const dialog = dialogRef.current;
        let cancelled = false;
        returnFocusRef.current ??= document.activeElement as HTMLElement | null;

        function openWhenIdle() {
            if (cancelled || !dialog || dialog.open) return;
            if (document.querySelector('dialog[open]')) {
                queueMicrotask(openWhenIdle);
                return;
            }
            if (dialog.showModal) dialog.showModal();
            else dialog.setAttribute('open', '');
        }

        openWhenIdle();
        return () => {
            cancelled = true;
            // Unmount removes the dialog. Calling close() here queues a close
            // event during StrictMode's effect replay and dismisses the new modal.
            returnFocusRef.current?.focus();
        };
    }, []);

    async function receive(files: FileList | null) {
        if (busyRef.current || !files?.length) return;
        setError('');
        setMessage('');
        if (files.length !== 1) {
            setError(t($ => $.referenceFonts.oneFile));
            return;
        }
        busyRef.current = true;
        setBusy(true);
        try {
            const result = await importReferenceFont(faceId, slot, files[0]);
            setMessage(
                t($ => $.referenceFonts.imported, { name: result.familyName }) +
                    ' ' +
                    t($ => $.referenceFonts[result.storage])
            );
        } catch (cause) {
            setError(
                t(
                    $ =>
                        $.referenceFonts.errors[
                            cause instanceof Error && cause.message === 'size' ? 'size' : 'invalid'
                        ]
                )
            );
        } finally {
            busyRef.current = false;
            setBusy(false);
        }
    }
    async function remove(key: string) {
        if (busyRef.current) return;
        busyRef.current = true;
        setBusy(true);
        setError('');
        setMessage('');
        try {
            await removeReferenceFont(key);
            setMessage(t($ => $.referenceFonts.removed));
        } catch {
            setError(t($ => $.referenceFonts.errors.storage));
        } finally {
            busyRef.current = false;
            setBusy(false);
        }
    }
    function drop(event: DragEvent) {
        event.preventDefault();
        setDragging(false);
        void receive(event.dataTransfer.files);
    }
    const current = state.fonts.filter(font => font.faceId === faceId);
    const catalogue = fontCatalogueEntry(
        FACES.find(face => face.id === faceId)!,
        state.fonts
    );
    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="reference-fonts-title"
            onKeyDown={containDialogTab}
            onCancel={onClose}
            onClose={onClose}
            data-keyboard-scope="local"
            className="m-auto max-h-[90dvh] w-[min(42rem,calc(100vw-2rem))] max-w-none overflow-y-auto border border-(--color-ink) bg-(--color-paper) p-5 text-(--color-ink) backdrop:bg-black/45"
            onDragOver={event => event.preventDefault()}
            onDrop={event => event.preventDefault()}
        >
            <div className="flex items-start justify-between gap-4">
                <h2 id="reference-fonts-title" className="text-ui-section">
                    {t($ => $.referenceFonts.title)}
                </h2>
                <IconButton
                    type="button"
                    onClick={onClose}
                    icon="close"
                    label={t($ => $.navigation.close)}
                />
            </div>
            <p className="mt-4 text-ui-control leading-relaxed text-(--color-ink-soft)">
                {t($ => $.referenceFonts.intro)}
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <label className="text-ui-control">
                    {t($ => $.referenceFonts.target)}
                    <select
                        value={faceId}
                        disabled={busy}
                        onChange={event => {
                            setFaceId(event.target.value as FaceId);
                            setMessage('');
                            setError('');
                        }}
                        className="mt-2 min-h-11 w-full border border-(--color-rule) bg-transparent px-2 text-ui-input"
                    >
                        {FACES.map(face => (
                            <option key={face.id} value={face.id}>
                                {fontCatalogueEntry(face, state.fonts).renderedFamily}
                                {' · '}
                                {t($ => $.faces[face.id].name, { ns: 'course' })}
                            </option>
                        ))}
                    </select>
                </label>
                <label className="text-ui-control">
                    {t($ => $.referenceFonts.style)}
                    <select
                        value={slot}
                        disabled={busy}
                        onChange={event => setSlot(event.target.value as ReferenceSlot)}
                        className="mt-2 min-h-11 w-full border border-(--color-rule) bg-transparent px-2 text-ui-input"
                    >
                        {REFERENCE_SLOTS.map(id => (
                            <option key={id} value={id}>
                                {t($ => $.referenceFonts.slots[id])}
                            </option>
                        ))}
                    </select>
                </label>
            </div>
            <button
                type="button"
                disabled={busy || state.loading}
                onClick={() => fileRef.current?.click()}
                onDragOver={event => {
                    event.preventDefault();
                    setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={drop}
                className={`mt-5 flex min-h-36 w-full flex-col items-center justify-center gap-2 border-2 border-dashed px-5 py-6 text-center disabled:cursor-not-allowed disabled:text-(--color-ink-muted) ${dragging ? 'border-(--color-proof) bg-(--color-paper-2)' : 'border-(--color-rule)'}`}
            >
                <span className="text-ui-heading">{t($ => $.referenceFonts.drop)}</span>
                <span className="text-ui-meta text-(--color-ink-soft)">
                    {t($ => $.referenceFonts.formats)}
                </span>
            </button>
            <input
                ref={fileRef}
                type="file"
                accept=".otf,.ttf,.woff,.woff2"
                className="hidden"
                aria-label={t($ => $.referenceFonts.drop)}
                onChange={event => {
                    void receive(event.target.files);
                    event.target.value = '';
                }}
            />
            <p role="status" className="mt-3 text-ui-control">
                {busy || state.loading ? t($ => $.referenceFonts.loading) : message}
            </p>
            {error && (
                <p role="alert" className="mt-2 text-ui-control text-(--color-proof-text)">
                    {error}
                </p>
            )}
            {state.restoreError && (
                <p role="alert" className="mt-2 text-ui-control text-(--color-proof-text)">
                    {t($ => $.referenceFonts.errors.restore)}
                </p>
            )}
            <h3 className="mt-6 text-ui-body font-medium">{t($ => $.referenceFonts.assigned)}</h3>
            <ul className="mt-2 divide-y divide-(--color-rule)">
                {REFERENCE_SLOTS.map(id => {
                    const font = current.find(item => item.slot === id);
                    const bundled = catalogue.cuts.some(
                        cut => cut.slot === id && cut.provenance.kind === 'bundled'
                    );
                    return (
                        <li
                            key={id}
                            className="flex items-center justify-between gap-3 py-3 text-ui-control"
                        >
                            <div className="min-w-0">
                                <p className="font-medium">{t($ => $.referenceFonts.slots[id])}</p>
                                <p className="mt-1 break-words text-ui-meta text-(--color-ink-soft)">
                                    {font
                                        ? `${font.familyName} · ${font.name}`
                                        : bundled
                                          ? t($ => $.referenceFonts.bundled)
                                          : t($ => $.fileCapabilities.missingAssigned)}
                                </p>
                                {font && (
                                    <p className="text-ui-meta text-(--color-ink-soft)">
                                        {t($ => $.referenceFonts[font.storage])}
                                    </p>
                                )}
                            </div>
                            {font && font.storage !== 'project' && (
                                <button
                                    type="button"
                                    disabled={busy}
                                    aria-label={t($ => $.referenceFonts.removeStyle, {
                                        style: t($ => $.referenceFonts.slots[id]),
                                    })}
                                    onClick={() => void remove(font.key)}
                                    className="min-h-11 shrink-0 border border-(--color-rule) px-3"
                                >
                                    {t($ => $.actions.remove)}
                                </button>
                            )}
                        </li>
                    );
                })}
            </ul>
            <FileCapabilities faceId={faceId} slot={slot} />
            <p className="mt-4 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                {t($ => $.referenceFonts.scope)}
            </p>
        </dialog>
    );
}
