import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { OutlineMetrics } from '../lib/font-outline';
import type { GlyphPair } from '../lib/glyph-factory';
import {
    compatibility,
    constructionN,
    constructionO,
    outlineFromCommands,
    type TdGlyph,
} from '../lib/td-outline';
import { GlyphCreator, MasterRepair, MasterSwitch } from './GlyphCreator';

const metrics: OutlineMetrics = {
    unitsPerEm: 1000,
    ascent: 800,
    descent: -200,
    capHeight: 700,
    xHeight: 500,
    lineGap: 0,
    familyName: 'Fixture',
    capFromOs2: true,
    xFromOs2: true,
};

const n = (stem: number, advance: number): TdGlyph => ({
    char: 'n',
    advance,
    commands: constructionN({ stem, advance, xHeight: 500 }),
    source: 'construction',
});
const sources = { regular: [n(80, 560)], bold: [n(140, 600)] };
const reference = outlineFromCommands(
    'a',
    constructionO({ stem: 80, advance: 540, xHeight: 500 }),
    540
);

function setup(overrides: Partial<Parameters<typeof GlyphCreator>[0]> = {}) {
    const onCreate = vi.fn<(pair: GlyphPair) => void>();
    render(
        <GlyphCreator
            char="a"
            metrics={metrics}
            stem={80}
            reference={reference}
            faceName="Garamond"
            sources={sources}
            onCreate={onCreate}
            {...overrides}
        />
    );
    return { onCreate, panel: screen.getByRole('region', { name: /Nouveau glyphe/ }) };
}

const pressed = (group: HTMLElement) =>
    within(group)
        .getAllByRole('button')
        .filter(button => button.getAttribute('aria-pressed') === 'true')
        .map(button => button.textContent);

describe('GlyphCreator', () => {
    it('composes an acute on each drawn base and retains the two advances', () => {
        const regular = { ...sources.regular[0], char: 'e' };
        const bold = { ...sources.bold[0], char: 'e' };
        const { onCreate } = setup({
            char: 'é',
            reference: null,
            sources: { regular: [regular], bold: [bold] },
        });

        expect(screen.getByRole('button', { name: 'Composer avec e' })).toHaveAttribute(
            'aria-pressed',
            'true'
        );
        fireEvent.click(screen.getByRole('button', { name: 'Créer « é » dans les deux masters' }));

        const pair = onCreate.mock.calls[0][0];
        for (const [result, base] of [
            [pair.regular, regular],
            [pair.bold, bold],
        ]) {
            expect(result.char).toBe('é');
            expect(result.advance).toBe(base.advance);
            expect(result.commands.slice(0, base.commands.length)).toEqual(base.commands);
            const baseBox = outlineFromCommands(base.char, base.commands, base.advance).bbox;
            const markBox = outlineFromCommands(
                result.char,
                result.commands.slice(base.commands.length),
                result.advance
            ).bbox;
            expect(markBox.minY).toBe(Math.round(baseBox.maxY + 45));
            expect((markBox.minX + markBox.maxX) / 2).toBeCloseTo(
                (baseBox.minX + baseBox.maxX) / 2,
                -1
            );
        }
        expect(compatibility(pair.regular.commands, pair.bold.commands).ok).toBe(true);
    });

    it('traces the course typeface by default and previews both masters', () => {
        const { onCreate, panel } = setup();
        expect(within(panel).getByRole('heading')).toHaveTextContent('Nouveau glyphe « a »');
        expect(pressed(within(panel).getByRole('group', { name: 'Point de départ' }))).toEqual([
            'Tracé de Garamond',
        ]);
        expect(pressed(within(panel).getByRole('group', { name: 'Master Bold' }))).toEqual([
            'Graissé automatiquement',
        ]);
        const preview = within(panel).getByRole('group', { name: 'Aperçu des deux masters' });
        expect(
            within(preview).getByRole('img', { name: /Regular 400 · chasse 540/ })
        ).toBeVisible();
        expect(within(preview).getByRole('img', { name: /Bold 700 · chasse 596/ })).toBeVisible();

        fireEvent.click(
            within(panel).getByRole('button', { name: 'Créer « a » dans les deux masters' })
        );
        const pair = onCreate.mock.calls[0][0];
        expect(pair.regular).toMatchObject({ char: 'a', advance: 540 });
        expect(pair.regular.commands).toEqual(reference.commands);
        expect(pair.bold).toMatchObject({ char: 'a', advance: 596 });
        expect(compatibility(pair.regular.commands, pair.bold.commands).ok).toBe(true);
    });

    it('creates a space with advance only, even when drawn source letters are available', () => {
        const { onCreate, panel } = setup({
            char: ' ',
            reference: outlineFromCommands(' ', [], 327),
        });
        expect(within(panel).queryByRole('group', { name: 'Point de départ' })).toBeNull();
        fireEvent.click(within(panel).getByRole('button', { name: /Créer « espace »/ }));
        expect(onCreate.mock.calls[0][0].regular).toMatchObject({
            char: ' ',
            advance: 327,
            commands: [],
        });
        expect(onCreate.mock.calls[0][0].bold).toMatchObject({
            char: ' ',
            advance: 327,
            commands: [],
        });
    });

    it('derives a u from the n, Bold included', () => {
        const { onCreate, panel } = setup({ char: 'u', reference: null });
        // Without a course outline, deriving from a drawn glyph comes first.
        const start = within(panel).getByRole('group', { name: 'Point de départ' });
        expect(pressed(start)).toEqual(['Dériver d’un glyphe']);
        expect(within(start).queryByRole('button', { name: /Tracé de/ })).toBeNull();
        expect(pressed(within(panel).getByRole('group', { name: 'Master Bold' }))).toEqual([
            'Dérivé du Bold de « n »',
        ]);

        fireEvent.click(within(panel).getByRole('button', { name: 'Demi-tour' }));
        fireEvent.click(within(panel).getByRole('button', { name: /Créer « u »/ }));
        const pair = onCreate.mock.calls[0][0];
        expect(pair.regular.char).toBe('u');
        expect(pair.regular.commands[0].args).toEqual([
            560 - sources.regular[0].commands[0].args[0],
            500,
        ]);
        expect(pair.bold.advance).toBe(600);
        expect(compatibility(pair.regular.commands, pair.bold.commands).ok).toBe(true);
    });

    it('starts from a base shape with a copied Bold when asked', () => {
        const { onCreate, panel } = setup({ char: 'l' });
        fireEvent.click(within(panel).getByRole('button', { name: 'Un fût' }));
        fireEvent.click(within(panel).getByRole('button', { name: 'Copie du Regular' }));
        expect(within(panel).getByText(/ne bougera pas le long de l’axe/)).toBeVisible();
        fireEvent.click(within(panel).getByRole('button', { name: /Créer « l »/ }));
        const pair = onCreate.mock.calls[0][0];
        expect(pair.regular.commands).toHaveLength(5);
        expect(pair.bold.commands).toEqual(pair.regular.commands);
    });

    it('asks for a character and refuses one that is already drawn', () => {
        const onChar = vi.fn();
        const { panel } = setup({ char: '', onChar, taken: ['n'] });
        expect(within(panel).getByRole('heading')).toHaveTextContent('Nouveau glyphe');
        expect(within(panel).getByText('Tapez le caractère à dessiner.')).toBeVisible();
        const create = within(panel).getByRole('button', { name: 'Nouveau glyphe' });
        expect(create).toBeDisabled();
        // The field keeps the last character typed, whatever was there before.
        fireEvent.change(within(panel).getByLabelText('Caractère'), { target: { value: 'né' } });
        expect(onChar).toHaveBeenLastCalledWith('é');
    });

    it('blocks creation while the character is taken', () => {
        const { onCreate, panel } = setup({ char: 'n', onChar: vi.fn(), taken: ['n'] });
        expect(within(panel).getByRole('alert')).toHaveTextContent('« n » est déjà dessiné');
        const create = within(panel).getByRole('button', { name: /Créer « n »/ });
        expect(create).toBeDisabled();
        fireEvent.click(create);
        expect(onCreate).not.toHaveBeenCalled();
    });
});

describe('MasterRepair and MasterSwitch', () => {
    it('offers to build the missing master from the other one', () => {
        const onRebuild = vi.fn();
        render(<MasterRepair char="a" state="missing" target="bold" onRebuild={onRebuild} />);
        expect(screen.getByText(/« a » n’existe pas en Bold/)).toBeVisible();
        fireEvent.click(screen.getByRole('button', { name: 'Générer le Bold depuis le Regular' }));
        fireEvent.click(screen.getByRole('button', { name: 'Copier le Regular dans le Bold' }));
        expect(onRebuild.mock.calls).toEqual([['auto'], ['copy']]);
    });

    it('warns that an incompatible master will be replaced', () => {
        render(<MasterRepair char="a" state="incompatible" target="regular" onRebuild={vi.fn()} />);
        expect(screen.getByText(/n’ont plus la même structure/)).toBeVisible();
        expect(screen.getByText(/Le Regular actuel sera remplacé/)).toBeVisible();
        expect(
            screen.getByRole('button', { name: 'Générer le Regular depuis le Bold' })
        ).toBeVisible();
    });

    it('switches the master being drawn', () => {
        const onSlot = vi.fn();
        render(<MasterSwitch slot="regular" onSlot={onSlot} />);
        expect(screen.getByRole('button', { name: 'Regular 400' })).toHaveAttribute(
            'aria-pressed',
            'true'
        );
        fireEvent.click(screen.getByRole('button', { name: 'Bold 700' }));
        expect(onSlot).toHaveBeenCalledWith('bold');
    });
});
