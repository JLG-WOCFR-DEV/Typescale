import { fireEvent, render, screen, within } from '@testing-library/react';
import type { PathCommand } from 'fontkit';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { OutlineMetrics } from '../lib/font-outline';
import { sameStructure } from '../lib/bezier-studio';
import { constructionN } from '../lib/td-outline';
import { BezierGlyphEditor } from './BezierGlyphEditor';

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

const regular = () => constructionN({ stem: 80, advance: 560, xHeight: 500 });
const bold = () => constructionN({ stem: 150, advance: 600, xHeight: 500 });

function setup(overrides: Partial<Parameters<typeof BezierGlyphEditor>[0]> = {}) {
    const onChange = vi.fn();
    const onPreview = vi.fn();
    const view = render(
        <BezierGlyphEditor
            char="n"
            commands={regular()}
            advance={560}
            metrics={metrics}
            onChange={onChange}
            onPreview={onPreview}
            {...overrides}
        />
    );
    const editor = screen.getByRole('region', { name: 'Éditeur de glyphe pour « n »' });
    const canvas = within(editor).getByRole('img');
    return { ...view, onChange, onPreview, editor, canvas };
}

function handle(canvas: HTMLElement, id: string): Element {
    const node = canvas.querySelector(`[data-handle="${id}"]`);
    if (!node) throw new Error(`No handle ${id}`);
    return node;
}

describe('BezierGlyphEditor', () => {
    beforeEach(() => {
        // jsdom has no layout: give the canvas the size the editor falls back to.
        vi.spyOn(SVGElement.prototype, 'getBoundingClientRect').mockReturnValue({
            left: 0,
            top: 0,
            right: 640,
            bottom: 440,
            width: 640,
            height: 440,
            x: 0,
            y: 0,
            toJSON: () => ({}),
        });
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('shows each node once and tells corners from handles', () => {
        const { canvas } = setup();
        expect(canvas).toHaveAccessibleName(/8 points/);
        expect(canvas.querySelectorAll('[data-kind="corner"]')).toHaveLength(8);
        expect(canvas.querySelectorAll('[data-kind="control"]')).toHaveLength(4);
    });

    it('commits a drag once, on release, and previews it meanwhile', () => {
        const { canvas, onChange, onPreview } = setup();
        fireEvent.pointerDown(handle(canvas, '1:0'), { button: 0, pointerId: 1 });
        fireEvent.pointerMove(canvas, { pointerId: 1, clientX: 200, clientY: 100 });
        fireEvent.pointerMove(canvas, { pointerId: 1, clientX: 220, clientY: 120 });
        expect(onChange).not.toHaveBeenCalled();
        expect(onPreview).toHaveBeenCalledTimes(2);

        fireEvent.pointerUp(canvas, { pointerId: 1 });
        expect(onChange).toHaveBeenCalledTimes(1);
        const committed = onChange.mock.calls[0][0] as { commands: PathCommand[] };
        expect(committed.commands[1].args).not.toEqual(regular()[1].args);
        expect(committed.commands[1].args.every(value => value % 10 === 0)).toBe(true);
        expect(sameStructure(committed.commands, regular())).toBe(true);
        expect(onPreview).toHaveBeenLastCalledWith(null);
    });

    it('drops a cancelled drag', () => {
        const { canvas, onChange } = setup();
        fireEvent.pointerDown(handle(canvas, '1:0'), { button: 0, pointerId: 1 });
        fireEvent.pointerMove(canvas, { pointerId: 1, clientX: 200, clientY: 100 });
        fireEvent.pointerCancel(canvas, { pointerId: 1 });
        expect(onChange).not.toHaveBeenCalled();
    });

    it('drags the advance bar without touching the outline', () => {
        const { canvas, onChange } = setup();
        fireEvent.pointerDown(handle(canvas, 'advance'), { button: 0, pointerId: 2 });
        fireEvent.pointerMove(canvas, { pointerId: 2, clientX: 600, clientY: 200 });
        fireEvent.pointerUp(canvas, { pointerId: 2 });
        const committed = onChange.mock.calls[0][0] as { commands: PathCommand[]; advance: number };
        expect(committed.commands).toEqual(regular());
        expect(committed.advance).not.toBe(560);
        expect(committed.advance % 10).toBe(0);
    });

    it('adds a point from the keyboard path and mirrors it on the other master', () => {
        const { onChange, editor } = setup({
            companion: { commands: bold(), label: 'le master Bold (700)' },
        });
        expect(within(editor).getByText(/répliqués sur le master Bold/)).toBeVisible();
        const add = within(editor).getByRole('button', { name: 'Ajouter un point' });
        expect(add).toBeDisabled();

        fireEvent.click(within(editor).getByRole('button', { name: 'Point suivant' }));
        fireEvent.click(within(editor).getByRole('button', { name: 'Point suivant' }));
        fireEvent.click(add);

        const edit = onChange.mock.calls[0][0] as {
            commands: PathCommand[];
            companion: PathCommand[];
        };
        expect(edit.commands).toHaveLength(regular().length + 1);
        expect(sameStructure(edit.commands, edit.companion)).toBe(true);
        expect(within(editor).getByRole('status')).toHaveTextContent('Point ajouté.');
    });

    it('stops mirroring, and says so, once the other master differs', () => {
        const { onChange, editor } = setup({
            companion: { commands: bold().slice(0, 4), label: 'le master Bold (700)' },
        });
        expect(within(editor).getByText(/n’a pas la même structure/)).toBeVisible();
        fireEvent.click(within(editor).getByRole('button', { name: 'Point suivant' }));
        fireEvent.click(within(editor).getByRole('button', { name: 'Point suivant' }));
        fireEvent.click(within(editor).getByRole('button', { name: 'Ajouter un point' }));
        expect(onChange.mock.calls[0][0]).not.toHaveProperty('companion');
    });

    it('refuses to delete below two nodes and explains why', () => {
        const lens: PathCommand[] = [
            { command: 'moveTo', args: [100, 0] },
            { command: 'bezierCurveTo', args: [130, 60, 370, 60, 400, 0] },
            { command: 'bezierCurveTo', args: [370, -60, 130, -60, 100, 0] },
            { command: 'closePath', args: [] },
        ];
        const { onChange, editor } = setup({ commands: lens });
        fireEvent.click(within(editor).getByRole('button', { name: 'Point suivant' }));
        fireEvent.click(within(editor).getByRole('button', { name: 'Supprimer' }));
        expect(onChange).not.toHaveBeenCalled();
        expect(within(editor).getByRole('status')).toHaveTextContent(/au moins deux points/);
    });

    it('nudges the selected point by one unit, ten with Shift, as one undo step', () => {
        const { onChange, editor, canvas } = setup();
        fireEvent.click(within(editor).getByRole('button', { name: 'Point suivant' }));
        fireEvent.keyDown(canvas, { key: 'ArrowRight' });
        fireEvent.keyDown(canvas, { key: 'ArrowUp', shiftKey: true });
        const [first, meta] = onChange.mock.calls[0] as [{ commands: PathCommand[] }, object];
        expect(first.commands[0].args).toEqual([Math.round(regular()[0].args[0] + 1), 0]);
        expect(meta).toEqual({ mergeKey: 'glyph-nudge:n:0:0' });
        const second = onChange.mock.calls[1][0] as { commands: PathCommand[] };
        expect(second.commands[0].args[1]).toBe(10);
    });

    it('routes undo and redo shortcuts to the project history', () => {
        const history = { canUndo: true, canRedo: false, undo: vi.fn(), redo: vi.fn() };
        const { canvas, editor } = setup({ history });
        fireEvent.keyDown(canvas, { key: 'z', metaKey: true });
        fireEvent.keyDown(canvas, { key: 'z', metaKey: true, shiftKey: true });
        expect(history.undo).toHaveBeenCalledTimes(1);
        expect(history.redo).toHaveBeenCalledTimes(1);
        expect(within(editor).getByRole('button', { name: 'Rétablir' })).toBeDisabled();
        fireEvent.click(within(editor).getByRole('button', { name: 'Annuler' }));
        expect(history.undo).toHaveBeenCalledTimes(2);
    });

    it('places a point where the pen clicks on the outline', () => {
        const { canvas, editor, onChange } = setup();
        fireEvent.click(within(editor).getByRole('button', { name: 'Plume' }));
        // Left stem of the n: x = 44.8 in font units, halfway up.
        const view = canvas.getAttribute('viewBox')!.split(' ').map(Number);
        const scale = Math.min(640 / view[2], 440 / view[3]);
        const clientX = (640 - view[2] * scale) / 2 + (44.8 - view[0]) * scale;
        const clientY = (440 - view[3] * scale) / 2 + (-250 - view[1]) * scale;
        fireEvent.pointerMove(canvas, { pointerId: 1, clientX, clientY });
        fireEvent.pointerDown(canvas, { button: 0, pointerId: 1, clientX, clientY });
        const edit = onChange.mock.calls[0][0] as { commands: PathCommand[] };
        expect(edit.commands).toHaveLength(regular().length + 1);
        expect(edit.commands[1].command).toBe('lineTo');
        expect(Math.abs(edit.commands[1].args[1] - 250)).toBeLessThan(3);
    });
});
