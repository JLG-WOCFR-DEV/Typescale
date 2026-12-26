import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Effect } from 'effect';
import { useProjectSetting } from '../lib/td-draft';
import { downloadBlob } from '../lib/zip-store';
import { families, makeChoice, restoreChoices, type Choice } from './catalogue';
import { mountVariants } from './variants';
import { mountPicker } from './picker';
import { loadChoice } from './load';
import './specimen-google.css';

type Props = { faceId: string; sample: string; initialEnabled?: boolean };
type Loaded = Effect.Success<ReturnType<typeof loadChoice>>;

function VariantControls({
    choice,
    english,
    change,
}: {
    choice: Choice;
    english: boolean;
    change: (choice: Choice) => void;
}) {
    const host = useRef<HTMLDivElement>(null);
    const mounted = useRef<ReturnType<typeof mountVariants> | null>(null);
    const initial = useRef({ ...choice, english });
    const callback = useRef(change);
    useEffect(() => {
        if (!host.current) return;
        const editor = mountVariants(host.current, initial.current, choice =>
            callback.current(choice)
        );
        mounted.current = editor;
        return () => {
            editor.dispose();
            mounted.current = null;
        };
    }, []);
    useEffect(() => {
        callback.current = change;
        mounted.current?.update({ ...choice, english });
    }, [change, choice, english]);
    return <div ref={host} />;
}

function FontCard({
    choice,
    sample,
    size,
    english,
    change,
    remove,
    move,
    first,
}: {
    choice: Choice;
    sample: string;
    size: number;
    english: boolean;
    change: (c: Choice) => void;
    remove: () => void;
    move: () => void;
    first: boolean;
}) {
    const [attempt, retry] = useState(0);
    const [result, setResult] = useState<{ key: string; font?: Loaded; error?: string } | null>(
        null
    );
    const spec = families.get(choice.family)!;
    const key = JSON.stringify(choice);
    const characters = Array.from(new Set(Array.from(sample)))
        .sort()
        .join('');
    const request = JSON.stringify([key, characters, attempt]);
    useEffect(() => {
        const controller = new AbortController();
        let installed: FontFace[] = [];
        void Effect.runPromise(loadChoice(JSON.parse(key) as Choice, characters), {
            signal: controller.signal,
        }).then(
            font => {
                if (controller.signal.aborted) return;
                installed = font.faces;
                installed.forEach(face => document.fonts.add(face));
                setResult({ key: request, font });
            },
            () => {
                if (!controller.signal.aborted) setResult({ key: request, error: 'load' });
            }
        );
        return () => {
            controller.abort();
            installed.forEach(face => document.fonts.delete(face));
        };
    }, [key, characters, request]);
    const font = result?.key === request ? result.font : undefined;
    const failed = result?.key === request && result.error;
    const weight = choice.axes.wght ?? parseInt(choice.cut);
    const italic = choice.cut.endsWith('i');
    return (
        <article className="google-card">
            <header>
                <h3>{choice.family}</h3>
                <button
                    type="button"
                    onClick={remove}
                    aria-label={(english ? 'Remove ' : 'Retirer ') + choice.family}
                >
                    ×
                </button>
            </header>
            <VariantControls choice={choice} english={english} change={change} />
            {font ? (
                <>
                    <p
                        data-google-family={choice.family}
                        data-export-sample=""
                        style={{
                            fontFamily: '"' + font.family + '"',
                            fontSize: size,
                            fontWeight: weight,
                            fontStyle: italic ? 'italic' : 'normal',
                        }}
                    >
                        {sample}
                    </p>
                    {font.missing.length > 0 && (
                        <small>
                            {english ? 'Outside the declared coverage' : 'Hors couverture déclarée'}{' '}
                            · {font.missing.join(' ')}
                        </small>
                    )}
                </>
            ) : (
                <p role="status">
                    {failed
                        ? english
                            ? 'This family could not be loaded.'
                            : 'Cette famille n’a pas pu être chargée.'
                        : english
                          ? 'Loading the font…'
                          : 'Chargement de la fonte…'}{' '}
                    {failed && (
                        <button onClick={() => retry(n => n + 1)}>
                            {english ? 'Retry' : 'Réessayer'}
                        </button>
                    )}
                </p>
            )}
            <footer>
                <small>{spec[2].split(',').slice(0, 4).join(' · ')}</small>
                {!first && (
                    <button onClick={move}>{english ? 'Move left' : 'Déplacer à gauche'}</button>
                )}
            </footer>
        </article>
    );
}

export default function GoogleSpecimen({ faceId, sample, initialEnabled = false }: Props) {
    const { i18n } = useTranslation();
    const en = i18n.resolvedLanguage?.startsWith('en') ?? false;
    const [raw, setRaw] = useProjectSetting(faceId, 'specimen.google.choices', '[]');
    const [size, setSize] = useProjectSetting(faceId, 'specimen.google.size', 32);
    const [enabled, setEnabled] = useState(initialEnabled);
    const [notice, setNotice] = useState('');
    const [busy, setBusy] = useState(false);
    const host = useRef<HTMLDivElement>(null);
    const stage = useRef<HTMLDivElement>(null);
    const choices = restoreChoices(raw);
    const add = useRef<(name: string) => void>(() => {});
    useEffect(() => {
        add.current = name => {
            const current = restoreChoices(raw);
            if (current.some(c => c.family === name)) {
                setNotice(en ? 'Already selected.' : 'Famille déjà sélectionnée.');
                return;
            }
            if (current.length === 4) {
                setNotice(
                    en
                        ? 'Remove one family to add another.'
                        : 'Retirez une famille pour en ajouter une autre.'
                );
                return;
            }
            setRaw(JSON.stringify([...current, makeChoice(name)]));
            setNotice('');
        };
    }, [raw, setRaw, en]);
    useEffect(() => {
        if (enabled && host.current) return mountPicker(host.current, en, n => add.current(n));
    }, [enabled, en]);
    async function exportSheet(format: 'png' | 'pdf') {
        if (!stage.current || !choices.length) return;
        const nodes = Array.from(
            stage.current.querySelectorAll<HTMLElement>('[data-export-sample]')
        );
        if (nodes.length !== choices.length) {
            setNotice(
                en
                    ? 'Wait for all selected fonts to load.'
                    : 'Attendez le chargement de toutes les familles.'
            );
            return;
        }
        setBusy(true);
        try {
            const { exportGoogleSheet } = await import('./sheet');
            downloadBlob(await exportGoogleSheet(nodes, format), 'atelier-google-fonts.' + format);
            setNotice('');
        } catch {
            setNotice(en ? 'Export failed.' : 'L’export a échoué.');
        } finally {
            setBusy(false);
        }
    }
    const desktop = '__TAURI_INTERNALS__' in window;
    return (
        <section className="google-specimen" aria-label="Google Fonts">
            <header>
                <div>
                    <h2>Google Fonts</h2>
                    <p>
                        {en
                            ? 'Compare up to four families using your specimen text.'
                            : 'Comparez jusqu’à quatre familles sur le texte de votre spécimen.'}
                    </p>
                </div>
            </header>
            {!enabled && (
                <>
                    <button type="button" disabled={desktop} onClick={() => setEnabled(true)}>
                        {en ? 'Open online catalogue' : 'Ouvrir le catalogue en ligne'}
                    </button>
                    <small>
                        {desktop
                            ? en
                                ? 'Online catalogue available on the website.'
                                : 'Catalogue en ligne disponible sur le site web.'
                            : en
                              ? 'Selected fonts load from Google.'
                              : 'Le navigateur contacte Google pour charger les fontes choisies.'}
                    </small>
                </>
            )}
            {enabled && (
                <>
                    <div ref={host} />
                    <label>
                        {en ? 'Size' : 'Corps'} · {size} px{' '}
                        <input
                            type="range"
                            min="14"
                            max="72"
                            value={size}
                            onChange={e => setSize(Number(e.target.value))}
                        />
                    </label>
                    <div className="google-sheet" ref={stage}>
                        {choices.map((choice, i) => (
                            <FontCard
                                key={choice.family}
                                choice={choice}
                                first={i === 0}
                                sample={sample}
                                size={size}
                                english={en}
                                change={c =>
                                    setRaw(
                                        JSON.stringify(
                                            choices.map(item =>
                                                item.family === c.family ? c : item
                                            )
                                        )
                                    )
                                }
                                remove={() =>
                                    setRaw(
                                        JSON.stringify(
                                            choices.filter(item => item.family !== choice.family)
                                        )
                                    )
                                }
                                move={() => {
                                    const next = [...choices];
                                    [next[i - 1], next[i]] = [next[i], next[i - 1]];
                                    setRaw(JSON.stringify(next));
                                }}
                            />
                        ))}
                    </div>
                    {choices.length > 0 && (
                        <div className="google-results">
                            {(['png', 'pdf'] as const).map(format => (
                                <button
                                    disabled={busy}
                                    key={format}
                                    onClick={() => void exportSheet(format)}
                                >
                                    {format.toUpperCase()}
                                </button>
                            ))}
                        </div>
                    )}
                </>
            )}
            <p role="status">{notice}</p>
        </section>
    );
}
