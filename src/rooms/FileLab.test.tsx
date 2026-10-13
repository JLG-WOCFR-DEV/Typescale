import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { i18n } from '../i18n/config';
import { BezierEditor } from './BezierEditor';
import { FileVariableComparison } from './FileVariableComparison';
import type { GlyphOutline, OutlineMetrics } from '../lib/font-outline';

const metrics: OutlineMetrics = {
    unitsPerEm: 1000,
    ascent: 800,
    descent: -200,
    capHeight: 700,
    xHeight: 500,
    lineGap: 0,
    familyName: 'Test',
    capFromOs2: true,
    xFromOs2: true,
};
const glyph: GlyphOutline = {
    char: 'n',
    d: 'M0 0Q50 100 100 0Z',
    commands: [
        { command: 'moveTo', args: [0, 0] },
        { command: 'quadraticCurveTo', args: [50, 100, 100, 0] },
        { command: 'closePath', args: [] },
    ],
    contours: [],
    advanceWidth: 150,
    leftBearing: 0,
    rightBearing: 50,
    bbox: { minX: 0, minY: 0, maxX: 100, maxY: 100 },
};

const fontsDescriptor = Object.getOwnPropertyDescriptor(document, 'fonts');
function mockFonts(load: ReturnType<typeof vi.fn>) {
    Object.defineProperty(document, 'fonts', { configurable: true, value: { load } });
}
afterEach(() => {
    vi.restoreAllMocks();
    if (fontsDescriptor) Object.defineProperty(document, 'fonts', fontsDescriptor);
    else Reflect.deleteProperty(document, 'fonts');
});

describe('File interactive labs', () => {
    it('changes a real curve from numeric and keyboard input, then restores it', async () => {
        await i18n.changeLanguage('en');
        render(<BezierEditor glyph={glyph} metrics={metrics} />);
        fireEvent.change(screen.getByLabelText('Selected point'), { target: { value: '1' } });
        fireEvent.change(screen.getByLabelText('Point X coordinate'), { target: { value: '80' } });
        const outline = screen.getByTestId('editable-outline');
        expect(outline).toHaveAttribute('d', 'M0 0Q80 100 100 0Z');
        fireEvent.keyDown(screen.getByRole('group', { name: 'Editable outline of glyph n' }), {
            key: 'ArrowUp',
            shiftKey: true,
        });
        expect(outline).toHaveAttribute('d', 'M0 0Q80 110 100 0Z');
        expect(glyph.commands[1].args).toEqual([50, 100, 100, 0]);
        fireEvent.click(screen.getByRole('button', { name: 'Reset drawing' }));
        expect(outline).toHaveAttribute('d', glyph.d);
        expect(screen.getByRole('button', { name: 'Reset drawing' })).toBeDisabled();
    });

    it('varies only the right instance and shares text and size across both proofs', async () => {
        await i18n.changeLanguage('en');
        mockFonts(vi.fn().mockResolvedValue([{}]));
        render(<FileVariableComparison faceId="inter" char="n" />);
        await waitFor(() => expect(screen.getByLabelText('Weight')).toBeEnabled());
        fireEvent.change(screen.getByLabelText('Weight'), { target: { value: '725' } });
        fireEvent.change(screen.getByLabelText('Optical size'), { target: { value: '9' } });
        fireEvent.change(screen.getByLabelText('Text to compare'), { target: { value: 'Agon' } });
        fireEvent.change(screen.getByLabelText('Shared display size'), { target: { value: '64' } });
        const [fixed, variable] = screen.getAllByRole('figure');
        expect(within(fixed).getByText('Agon')).toHaveStyle({
            fontVariationSettings: '"wght" 400, "opsz" 72, "SOFT" 0, "WONK" 1',
            fontSize: '64px',
        });
        expect(within(variable).getByText('Agon')).toHaveStyle({
            fontVariationSettings: '"wght" 725, "opsz" 9, "SOFT" 0, "WONK" 1',
            fontSize: '64px',
        });
        fireEvent.click(screen.getByRole('button', { name: 'Reset axes' }));
        expect(within(variable).getByText('Agon')).toHaveStyle({
            fontVariationSettings: '"wght" 400, "opsz" 72, "SOFT" 0, "WONK" 1',
        });
    });

    it('disables the comparison on a font failure and offers a working retry', async () => {
        await i18n.changeLanguage('en');
        const load = vi
            .fn()
            .mockRejectedValueOnce(new Error('offline'))
            .mockResolvedValueOnce([{}]);
        mockFonts(load);
        render(<FileVariableComparison faceId="inter" char="n" />);
        expect(await screen.findByText('Fraunces Variable could not be loaded.')).toBeVisible();
        expect(screen.getByLabelText('Weight')).toBeDisabled();
        expect(screen.queryByRole('figure')).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: /Retry/ }));
        await waitFor(() => expect(screen.getByLabelText('Weight')).toBeEnabled());
    });
});
