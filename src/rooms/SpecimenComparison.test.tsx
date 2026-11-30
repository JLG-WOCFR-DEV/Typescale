import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { FACES } from '../data/library';
import type { ReferenceFont } from '../lib/reference-fonts';
import { createProject, getActiveProject, setProjectSetting } from '../lib/project-workspace';
import {
    getSpecimenComparison,
    initializeSpecimenComparison,
    resetSpecimenComparisonForTests,
} from '../lib/specimen-comparison';
import { i18n } from '../i18n/config';
import { SpecimenComparison } from './SpecimenComparison';
import { createComparisonPng } from '../lib/specimen-comparison-png';
import { createComparisonPdf } from '../lib/specimen-comparison-pdf';
import { downloadBlob } from '../lib/zip-store';

vi.mock('../lib/specimen-comparison-png', () => ({ createComparisonPng: vi.fn() }));
vi.mock('../lib/specimen-comparison-pdf', () => ({ createComparisonPdf: vi.fn() }));
vi.mock('../lib/zip-store', () => ({ downloadBlob: vi.fn() }));

let references: ReferenceFont[] = [];
const loadFont = vi.fn();
let savedComparison: unknown;
vi.mock('../lib/specimen-comparison-storage', () => ({
    readSpecimenComparison: async () => savedComparison,
    writeSpecimenComparison: async (value: unknown) => {
        savedComparison = structuredClone(value);
    },
}));
vi.mock('../lib/course-fonts', () => ({ useCourseFonts: vi.fn() }));
vi.mock('../lib/reference-fonts', async importOriginal => ({
    ...(await importOriginal<typeof import('../lib/reference-fonts')>()),
    useReferenceFonts: () => ({
        fonts: references,
        loading: false,
        restoreError: false,
        revision: 0,
    }),
}));
vi.mock('../components/FitHeadline', () => ({
    FitHeadline: ({ text }: { text: string }) => <h1>{text}</h1>,
}));
vi.mock('./registry', async importOriginal => {
    const original = await importOriginal<typeof import('./registry')>();
    const rooms = original.ROOMS.map(room =>
        room.id === 'specimen'
            ? room
            : {
                  ...room,
                  load: async () => () => <p>Atelier {room.id}</p>,
              }
    );
    return {
        ...original,
        ROOMS: rooms,
        ROOM_BY_ID: Object.fromEntries(rooms.map(room => [room.id, room])),
    };
});

class TestFontFace {
    constructor(
        readonly family: string,
        readonly source: string | ArrayBuffer
    ) {}
    async load() {
        await loadFont(this);
        return this;
    }
}
const installed = new Set<TestFontFace>();
beforeEach(async () => {
    vi.mocked(createComparisonPng).mockReset();
    vi.mocked(createComparisonPdf).mockReset();
    vi.mocked(downloadBlob).mockReset();
    references = [];
    loadFont.mockReset().mockResolvedValue(undefined);
    installed.clear();
    vi.stubGlobal('FontFace', TestFontFace);
    Object.defineProperty(document, 'fonts', { configurable: true, value: installed });
    savedComparison = undefined;
    resetSpecimenComparisonForTests();
    await initializeSpecimenComparison();
});
afterEach(() => {
    cleanup();
    resetSpecimenComparisonForTests();
    vi.unstubAllGlobals();
});

const columnA = () => screen.getByRole('region', { name: /^A ·/ });
const columnB = () => screen.getByRole('region', { name: /^B ·/ });

describe('Specimen A/B comparison', () => {
    it.each(['png', 'pdf'] as const)(
        'exports a captured comparison as %s once, includes both font names and retries a failed export',
        async format => {
            const create = vi.mocked(format === 'pdf' ? createComparisonPdf : createComparisonPng);
            const button = `Exporter en ${format.toUpperCase()}`;
            let finish!: (value: Blob) => void;
            create.mockImplementationOnce(
                () =>
                    new Promise(resolve => {
                        finish = resolve;
                    })
            );
            const view = render(<SpecimenComparison faceId="inter" text="Initial" />);
            expect(screen.queryByRole('button', { name: button })).not.toBeInTheDocument();
            fireEvent.click(screen.getByRole('button', { name: 'Épingler en A' }));
            view.rerender(<SpecimenComparison faceId="garamond" text="Autre projet" />);
            fireEvent.change(screen.getByLabelText('Texte commun à A et B'), {
                target: { value: 'Été\nAV 123' },
            });
            fireEvent.change(screen.getByRole('slider', { name: /Corps commun/ }), {
                target: { value: '48' },
            });
            fireEvent.click(screen.getByRole('button', { name: button }));
            const pending = screen.getByRole('button', {
                name: format === 'pdf' ? 'Création du PDF…' : 'Export en cours…',
            });
            expect(pending).toBeDisabled();
            fireEvent.click(pending);
            expect(create).toHaveBeenCalledOnce();
            const [value, labels] = create.mock.calls[0];
            expect(value).toMatchObject({
                pinned: { entry: { courseFaceId: 'inter' } },
                current: { entry: { courseFaceId: 'garamond' } },
                text: 'Été\nAV 123',
                size: 48,
            });
            expect(labels.settings).toContain('48 px');
            expect(labels.columns[0].details).toContain('Inter');
            expect(labels.columns[1].details).toContain('EB Garamond');
            fireEvent.change(screen.getByLabelText('Texte commun à A et B'), {
                target: { value: 'Nouvelle saisie' },
            });
            expect(value.text).toBe('Été\nAV 123');
            const blob = new Blob([format], {
                type: format === 'pdf' ? 'application/pdf' : 'image/png',
            });
            await act(async () => finish(blob));
            expect(downloadBlob).toHaveBeenCalledWith(
                blob,
                `atelier-specimen-inter-vs-garamond-48px.${format}`
            );
            expect(
                await screen.findByText(`Téléchargement du ${format.toUpperCase()} lancé.`)
            ).toBeVisible();
            create.mockRejectedValueOnce(new Error('Font unavailable'));
            fireEvent.click(screen.getByRole('button', { name: button }));
            expect(await screen.findByRole('alert')).toHaveTextContent(
                `Le ${format.toUpperCase()} n’a pas pu être créé`
            );
            expect(downloadBlob).toHaveBeenCalledOnce();
            create.mockResolvedValueOnce(blob);
            fireEvent.click(screen.getByRole('button', { name: button }));
            await waitFor(() => expect(downloadBlob).toHaveBeenCalledTimes(2));
        }
    );

    it('swaps from the keyboard, keeps the exact imported font in B and restores the swapped comparison', async () => {
        references = [
            {
                faceId: 'inter',
                slot: 'regular',
                familyName: 'Inter importé',
                name: 'Original.otf',
                buffer: new Uint8Array([1, 2, 3]).buffer,
                storage: 'memory',
                key: 'inter:regular',
            },
        ];
        history.replaceState(null, '', '?lang=fr#/specimen/inter');
        const first = render(<App />);
        const pin = await screen.findByRole('button', { name: 'Épingler en A' }, { timeout: 5000 });
        await waitFor(() => expect(pin).toBeEnabled());
        expect(screen.queryByRole('button', { name: 'Permuter A et B' })).not.toBeInTheDocument();
        fireEvent.click(pin);
        await userEvent.selectOptions(screen.getByLabelText('Police B'), 'garamond');
        fireEvent.change(screen.getByLabelText('Texte commun à A et B'), {
            target: { value: 'À conserver\nAV 123' },
        });
        fireEvent.change(screen.getByRole('slider', { name: /Corps commun/ }), {
            target: { value: '48' },
        });
        references = [];
        first.rerender(<App />);
        const swap = screen.getByRole('button', { name: 'Permuter A et B' });
        swap.focus();
        await userEvent.keyboard('{Enter}');
        expect(swap).toHaveFocus();
        expect(window.location.hash).toBe('#/specimen/inter');
        expect(window.location.search).toBe('?lang=fr');
        expect(within(columnA()).getByRole('heading')).toHaveTextContent('Garamond');
        expect(within(columnB()).getByText(/Fonte affichée : Inter importé/)).toBeVisible();
        await within(columnB()).findByText('À conserver AV 123');
        expect(screen.getByLabelText('Police B')).toHaveValue('inter');
        await userEvent.keyboard('{Enter}');
        expect(window.location.hash).toBe('#/specimen/garamond');
        expect(within(columnA()).getByText(/Fonte affichée : Inter importé/)).toBeVisible();
        expect(within(columnB()).getByRole('heading')).toHaveTextContent('Garamond');
        await userEvent.keyboard('{Enter}');
        expect(screen.getByLabelText('Texte commun à A et B')).toHaveValue('À conserver\nAV 123');
        expect(screen.getByRole('slider', { name: /Corps commun/ })).toHaveValue('48');
        await screen.findByText(/Comparaison enregistrée dans ce navigateur/);
        first.unmount();
        resetSpecimenComparisonForTests();
        history.replaceState(null, '', '?lang=fr#/specimen/garamond');
        render(<App />);
        await screen.findByLabelText('Texte commun à A et B');
        await waitFor(() => expect(window.location.hash).toBe('#/specimen/inter'));
        expect(within(columnA()).getByRole('heading')).toHaveTextContent('Garamond');
        expect(within(columnB()).getByText(/Fonte affichée : Inter importé/)).toBeVisible();
        expect(screen.getByLabelText('Texte commun à A et B')).toHaveValue('À conserver\nAV 123');
        expect(screen.getByRole('slider', { name: /Corps commun/ })).toHaveValue('48');
        await userEvent.selectOptions(screen.getByLabelText('Police B'), 'futura');
        expect(within(columnA()).getByRole('heading')).toHaveTextContent('Garamond');
        expect(within(columnB()).getByRole('heading')).toHaveTextContent('Futura');
    });

    it('pins A, changes the course face without losing focus, and keeps text and size shared across navigation', async () => {
        history.replaceState(null, '', '?lang=fr#/specimen/inter');
        createProject('inter', 'A');
        setProjectSetting('inter', 'specimen.text', 'Voix ambiguë — 0123');
        createProject('garamond', 'B');
        setProjectSetting('garamond', 'specimen.text', 'Texte du projet B');
        render(<App />);
        const pin = await screen.findByRole('button', { name: 'Épingler en A' }, { timeout: 5000 });
        await waitFor(() => expect(pin).toBeEnabled());
        fireEvent.click(pin);
        await within(columnA()).findByText('Voix ambiguë — 0123');
        expect(screen.getByText(/A et B utilisent le même fichier/)).toBeVisible();
        const selector = screen.getByLabelText('Police B');
        selector.focus();
        await userEvent.selectOptions(selector, 'garamond');
        expect(selector).toHaveFocus();
        expect(window.location.hash).toBe('#/specimen/garamond');
        expect(window.location.search).toBe('?lang=fr');
        expect(within(columnA()).getByRole('heading')).toHaveTextContent('Inter');
        expect(within(columnB()).getByRole('heading')).toHaveTextContent('Garamond');
        expect(screen.queryByText(/A et B utilisent le même fichier/)).not.toBeInTheDocument();
        await within(columnB()).findByText('Voix ambiguë — 0123');
        fireEvent.change(screen.getByLabelText('Texte commun à A et B'), {
            target: { value: 'Été\nAV 123' },
        });
        fireEvent.change(screen.getByRole('slider', { name: /Corps commun/ }), {
            target: { value: '52' },
        });
        for (const column of [columnA(), columnB()]) {
            const specimen = within(column).getByText('Été AV 123');
            expect(specimen.textContent).toBe('Été\nAV 123');
            expect(specimen).toHaveStyle({
                fontSize: '52px',
                lineHeight: '1.4',
                letterSpacing: '0',
            });
        }
        expect(getActiveProject('garamond')?.settings['specimen.text']).toBe('Texte du projet B');
        history.replaceState(null, '', '?lang=fr#/anatomie/garamond');
        fireEvent.popState(window);
        await screen.findByText('Atelier anatomie');
        await waitFor(() => expect(installed.size).toBe(0));
        history.replaceState(null, '', '?lang=fr#/specimen/garamond');
        fireEvent.popState(window);
        await screen.findByLabelText('Texte commun à A et B');
        expect(screen.getByLabelText('Texte commun à A et B')).toHaveValue('Été\nAV 123');
        expect(within(columnA()).getByRole('heading')).toHaveTextContent('Inter');
        fireEvent.click(screen.getByRole('button', { name: 'Remplacer A par B' }));
        expect(within(columnA()).getByRole('heading')).toHaveTextContent('Garamond');
        expect(screen.getByRole('slider', { name: /Corps commun/ })).toHaveValue('52');
        fireEvent.click(screen.getByRole('button', { name: 'Fermer la comparaison' }));
        expect(screen.getByRole('button', { name: 'Épingler en A' })).toHaveFocus();
        expect(screen.queryByLabelText('Texte commun à A et B')).not.toBeInTheDocument();
        expect(installed.size).toBe(0);
    });

    it('freezes imported bytes and metadata when the reference is replaced or removed', async () => {
        const buffer = new Uint8Array([1, 2, 3]).buffer;
        references = [
            {
                faceId: 'inter',
                slot: 'regular',
                familyName: 'Original',
                name: 'Original.otf',
                buffer,
                storage: 'memory',
                key: 'inter:regular',
            } as ReferenceFont,
        ];
        const view = render(<SpecimenComparison faceId="inter" text="AV" />);
        fireEvent.click(screen.getByRole('button', { name: 'Épingler en A' }));
        await within(columnA()).findByText('AV');
        const pinned = getSpecimenComparison()!.pinned;
        expect(pinned.source).not.toBe(buffer);
        expect(new Uint8Array(pinned.source as ArrayBuffer)).toEqual(new Uint8Array([1, 2, 3]));
        references = [
            {
                ...references[0],
                name: 'New.otf',
                familyName: 'New',
                buffer: new Uint8Array([4, 5]).buffer,
            },
        ];
        view.rerender(<SpecimenComparison faceId="inter" text="AV" />);
        await within(columnB()).findByText('AV');
        expect(within(columnA()).getByText(/Fonte affichée : Original/)).toBeVisible();
        expect(within(columnB()).getByText(/Fonte affichée : New/)).toBeVisible();
        expect(screen.queryByText(/A et B utilisent le même fichier/)).not.toBeInTheDocument();
        references = [];
        view.rerender(<SpecimenComparison faceId="inter" text="AV" />);
        await within(columnB()).findByText('AV');
        expect(within(columnA()).getByText(/Fonte affichée : Original/)).toBeVisible();
        expect(within(columnB()).getByText(/Fonte affichée : Inter/)).toBeVisible();
        expect(installed.size).toBe(2);
    });

    it('identifies a shared bundled substitute and leaves deliberately empty text empty', async () => {
        const view = render(<SpecimenComparison faceId="inter" text="Hamburgefontsiv" />);
        fireEvent.click(screen.getByRole('button', { name: 'Épingler en A' }));
        view.rerender(<SpecimenComparison faceId="helvetica" text="Autre texte" />);
        expect(screen.getByText(/A et B utilisent le même fichier/)).toBeVisible();
        expect(
            within(columnB()).getByText(/Fonte affichée : Inter · substitut du cours/)
        ).toBeVisible();
        await within(columnB()).findByText('Hamburgefontsiv');
        fireEvent.change(screen.getByLabelText('Texte commun à A et B'), { target: { value: '' } });
        expect(screen.getAllByText(/Saisissez un texte commun/)).toHaveLength(2);
        expect(screen.queryByText('Hamburgefontsiv')).not.toBeInTheDocument();
    });

    it('shows a recoverable error instead of a fallback specimen, and ignores late font loads after closing', async () => {
        loadFont.mockRejectedValueOnce(new Error('offline'));
        render(<SpecimenComparison faceId="inter" text="AV" />);
        fireEvent.click(screen.getByRole('button', { name: 'Épingler en A' }));
        await within(columnA()).findByRole('alert');
        expect(within(columnA()).queryByText('AV')).not.toBeInTheDocument();
        fireEvent.click(within(columnA()).getByRole('button', { name: 'Réessayer' }));
        await within(columnA()).findByText('AV');
        const resolveLoads: (() => void)[] = [];
        loadFont.mockImplementation(
            () =>
                new Promise<void>(resolve => {
                    resolveLoads.push(resolve);
                })
        );
        fireEvent.click(screen.getByRole('button', { name: 'Fermer la comparaison' }));
        fireEvent.click(screen.getByRole('button', { name: 'Épingler en A' }));
        fireEvent.click(screen.getByRole('button', { name: 'Fermer la comparaison' }));
        await act(async () => resolveLoads.forEach(resolve => resolve()));
        expect(installed.size).toBe(0);
    });

    it('provides the same workflow in English', async () => {
        await i18n.changeLanguage('en');
        render(<SpecimenComparison faceId={FACES[0].id} text="Handgloves" />);
        fireEvent.click(screen.getByRole('button', { name: 'Pin as A' }));
        expect(screen.getByLabelText('Shared text for A and B')).toHaveValue('Handgloves');
        expect(screen.getByRole('button', { name: 'Export as PNG' })).toBeEnabled();
        expect(screen.getByRole('button', { name: 'Export as PDF' })).toBeEnabled();
        await within(columnA()).findByText('Handgloves');
        expect(within(columnA()).getByText(/Rendered font: EB Garamond/)).toBeVisible();
        fireEvent.click(screen.getByRole('button', { name: 'Swap A and B' }));
        expect(screen.getByLabelText('Shared text for A and B')).toHaveValue('Handgloves');
    });

    it('restores the chosen B family, shared text and size on a fresh page, and remembers closing', async () => {
        references = [
            {
                faceId: 'garamond',
                slot: 'regular',
                familyName: 'Garamond importé',
                name: 'Original.otf',
                buffer: new Uint8Array([1, 2, 3]).buffer,
                storage: 'memory',
                key: 'garamond:regular',
            },
        ];
        history.replaceState(null, '', '?lang=fr#/specimen/inter');
        const first = render(<App />);
        const pin = await screen.findByRole('button', { name: 'Épingler en A' }, { timeout: 5000 });
        await waitFor(() => expect(pin).toBeEnabled());
        fireEvent.click(pin);
        await userEvent.selectOptions(screen.getByLabelText('Police B'), 'garamond');
        fireEvent.change(screen.getByLabelText('Texte commun à A et B'), {
            target: { value: 'Après rechargement' },
        });
        fireEvent.change(screen.getByRole('slider', { name: /Corps commun/ }), {
            target: { value: '48' },
        });
        await screen.findByText(/Comparaison enregistrée dans ce navigateur/);
        first.unmount();
        references = [];
        resetSpecimenComparisonForTests();
        history.replaceState(null, '', '?lang=fr#/specimen/inter');
        const second = render(<App />);
        await screen.findByLabelText('Texte commun à A et B');
        await waitFor(() => expect(window.location.hash).toBe('#/specimen/garamond'));
        expect(screen.getByLabelText('Police B')).toHaveValue('garamond');
        expect(within(columnB()).getByText(/Fonte affichée : Garamond importé/)).toBeVisible();
        expect(
            within(screen.getByLabelText('Police B')).getByRole('option', {
                name: 'Garamond · Garamond importé',
            })
        ).toBeInTheDocument();
        expect(within(columnA()).getByRole('heading')).toHaveTextContent('Inter');
        expect(screen.getByLabelText('Texte commun à A et B')).toHaveValue('Après rechargement');
        expect(screen.getByRole('slider', { name: /Corps commun/ })).toHaveValue('48');
        fireEvent.click(screen.getByRole('button', { name: 'Fermer la comparaison' }));
        await waitFor(() => expect(savedComparison).toBeNull());
        second.unmount();
        resetSpecimenComparisonForTests();
        render(<App />);
        await screen.findByRole('button', { name: 'Épingler en A' });
        expect(screen.queryByLabelText('Texte commun à A et B')).not.toBeInTheDocument();
    });
});
