import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FACES } from '../data/library';
import { LANGUES } from '../data/composition';
import { i18n } from '../i18n/config';
import { CompositionRoom } from './CompositionRoom';
import { EspaceRoom } from './EspaceRoom';
import { FonteRoom } from './FonteRoom';
import { SpecimenRoom } from './SpecimenRoom';
import { WORKSPACE_KEY, type ProjectWorkspace } from '../lib/project-workspace';
import { MAX_TEXT_IMPORT_BYTES } from '../lib/import-limits';

vi.mock('../lib/font-outline', async importOriginal => {
    const actual = await importOriginal<typeof import('../lib/font-outline')>();
    return {
        ...actual,
        useFaceOutline: () => ({ status: 'loading' as const }),
    };
});

describe('FR/EN pilot rooms', () => {
    it('explains Hamburgevons in English and marks it as non-lexical', async () => {
        await i18n.changeLanguage('en');
        const { container } = render(<SpecimenRoom face={FACES[0]} />);

        expect(screen.getByText('Typographic test word · non-lexical')).toBeVisible();
        expect(screen.getByText(/combines straight, round and diagonal strokes/i)).toBeVisible();
        expect(
            [...container.querySelectorAll('[lang="zxx"]')].some(
                node => node.textContent === 'Hamburgevons'
            )
        ).toBe(true);
    });

    it('keeps each Composition example in its own content language', async () => {
        await i18n.changeLanguage('en');
        const { container } = render(<CompositionRoom face={FACES[0]} />);

        expect(screen.getByRole('heading', { name: 'Spaces that must not break' })).toBeVisible();
        fireEvent.click(screen.getByRole('button', { name: /Languages/ }));

        for (const language of LANGUES) {
            const candidates = [...container.querySelectorAll(`[lang="${language.id}"]`)];
            expect(
                candidates.some(node => node.textContent?.includes(language.line)),
                `${language.id} example`
            ).toBe(true);
        }
    });

    it('translates the Fonte workflow and its face-specific workshop order', async () => {
        await i18n.changeLanguage('en');
        render(<FonteRoom face={FACES[0]} />);

        expect(screen.getByRole('heading', { name: 'From SVG to font' })).toBeVisible();
        expect(screen.getByLabelText('Project / family name')).toBeVisible();
        expect(screen.getByRole('button', { name: 'Open SVG / atelier.json' })).toBeVisible();
        expect(screen.getByText('Stem and shoulder: the rhythm of the roman.')).toBeVisible();

        const navigation = screen.getByRole('navigation', { name: 'Font layers' });
        expect(within(navigation).getByRole('button', { name: /Compile/ })).toBeVisible();
    });

    it('creates projects and restores named milestones from accessible controls', async () => {
        await i18n.changeLanguage('en');
        render(<FonteRoom face={FACES[0]} />);

        const projectSelect = screen.getByLabelText('Active project');
        expect((projectSelect as HTMLSelectElement).value).toMatch(/^project-/);
        fireEvent.click(screen.getByRole('button', { name: 'New project' }));
        expect(within(projectSelect).getAllByRole('option')).toHaveLength(2);

        const familyInput = screen.getByLabelText('Project / family name');
        fireEvent.change(familyInput, { target: { value: 'Second family' } });
        fireEvent.change(screen.getByLabelText('Milestone name'), {
            target: { value: 'Before spacing' },
        });
        fireEvent.click(screen.getByRole('button', { name: 'Create milestone' }));

        fireEvent.change(familyInput, { target: { value: 'Changed family' } });
        fireEvent.click(screen.getByRole('button', { name: 'Restore' }));
        const dialog = await screen.findByRole('dialog');
        expect(within(dialog).getByRole('button', { name: 'Cancel' })).toHaveFocus();
        fireEvent.click(within(dialog).getByRole('button', { name: 'Restore' }));
        await waitFor(() => expect(familyInput).toHaveValue('Second family'));
        expect(screen.getByText('Before restore')).toBeVisible();
    });

    it('keeps a custom specimen text when the room is remounted', async () => {
        await i18n.changeLanguage('en');
        const first = render(<SpecimenRoom face={FACES[0]} />);
        const field = screen.getByLabelText('My specimen text');
        fireEvent.change(field, { target: { value: 'Caroline & friends' } });
        expect(screen.getAllByText('Caroline & friends').length).toBeGreaterThan(1);
        first.unmount();

        render(<SpecimenRoom face={FACES[0]} />);
        expect(screen.getByLabelText('My specimen text')).toHaveValue('Caroline & friends');
    });

    it('keeps custom spacing text in the active project', async () => {
        await i18n.changeLanguage('en');
        const first = render(<EspaceRoom face={FACES[0]} />);
        fireEvent.change(screen.getByLabelText('Custom text'), {
            target: { value: 'minimum rhythm' },
        });
        first.unmount();

        render(<EspaceRoom face={FACES[0]} />);
        expect(screen.getByLabelText('Custom text')).toHaveValue('minimum rhythm');
    });

    it('offers a portable project backup and confirms destructive clearing', async () => {
        await i18n.changeLanguage('en');
        const storageKey = 'atelier-td-font-v3:garamond';
        localStorage.setItem(
            storageKey,
            JSON.stringify({
                faceId: 'garamond',
                familyName: 'Caroline Sans',
                glyphs: [
                    {
                        char: 'n',
                        advance: 600,
                        commands: [{ command: 'moveTo', args: [0, 0] }],
                        source: 'figma',
                    },
                ],
                bold: [],
            })
        );
        render(<FonteRoom face={FACES[0]} />);

        expect(screen.getByLabelText('Project / family name')).toHaveAccessibleDescription(
            'Saved locally'
        );
        expect(screen.getByRole('button', { name: 'Export JSON' })).toBeVisible();

        fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
        let dialog = await screen.findByRole('dialog', {
            name: 'Clear this project’s Regular and Bold glyphs?',
        });
        fireEvent(dialog, new Event('cancel', { cancelable: true }));
        await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
        let workspace = JSON.parse(localStorage.getItem(WORKSPACE_KEY) ?? '{}') as ProjectWorkspace;
        expect(workspace.projects[0].glyphs).toHaveLength(1);

        fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
        dialog = await screen.findByRole('dialog');
        fireEvent.click(within(dialog).getByRole('button', { name: 'Clear' }));
        await waitFor(() => {
            workspace = JSON.parse(localStorage.getItem(WORKSPACE_KEY) ?? '{}') as ProjectWorkspace;
            expect(workspace.projects[0].glyphs).toEqual([]);
        });
    });

    it('announces a corrupt local draft instead of claiming it was saved', async () => {
        await i18n.changeLanguage('en');
        localStorage.setItem('atelier-td-font-v3:garamond', '{broken');

        render(<FonteRoom face={FACES[0]} />);

        expect(screen.getByRole('alert')).toHaveTextContent(/local draft was unreadable/i);
    });

    it('rejects an oversized SVG or JSON file before reading it', async () => {
        await i18n.changeLanguage('en');
        const file = new File([], 'oversized.svg', { type: 'image/svg+xml' });
        Object.defineProperty(file, 'size', { value: MAX_TEXT_IMPORT_BYTES + 1 });
        const read = vi.spyOn(file, 'text');
        const { container } = render(<FonteRoom face={FACES[0]} />);

        fireEvent.change(container.querySelector('input[type="file"]')!, {
            target: { files: [file] },
        });

        expect(await screen.findByRole('alert')).toHaveTextContent(
            /exceeds the 8 MiB import limit/i
        );
        expect(read).not.toHaveBeenCalled();
    });
});
