import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { LoadedFace } from '../lib/font-outline';
import { FileCapabilities } from './FileCapabilities';

const outline = vi.hoisted(() => ({
    state: {} as unknown,
    states: new Map<string, unknown>(),
    calls: [] as string[],
}));
vi.mock('../lib/font-outline', async importOriginal => {
    const actual = await importOriginal<typeof import('../lib/font-outline')>();
    return {
        ...actual,
        useFaceOutline: (fileId: string) => {
            outline.calls.push(fileId);
            return outline.states.get(fileId) ?? outline.state;
        },
    };
});

const face = {
    metrics: {
        unitsPerEm: 1000,
        ascent: 800,
        descent: -200,
        capHeight: 700,
        xHeight: 500,
        lineGap: 0,
        familyName: 'Evidence Sans',
        capFromOs2: true,
        xFromOs2: true,
    },
    sheet: {
        type: 'TTF',
        familyName: 'Evidence Sans',
        postscriptName: 'EvidenceSans-Regular',
        unitsPerEm: 1000,
        numGlyphs: 4,
        features: ['kern', 'liga'],
        axes: [{ tag: 'wght', name: 'Weight', min: 100, default: 400, max: 900 }],
        outline: 'quadratic',
        nameRecords: {
            family: 'Evidence Sans',
            subfamily: 'Regular',
            version: 'Version 1.2',
            license: 'Example license declaration',
        },
        italicAngle: 0,
        codePoints: [32, 65, 66, 67],
    },
    glyph: vi.fn(),
    hasGlyph: vi.fn(),
    advance: vi.fn(),
    layout: vi.fn(),
} as unknown as LoadedFace;

describe('FileCapabilities', () => {
    it('shows file declarations and queries nominal cmap coverage', () => {
        outline.calls = [];
        outline.states.clear();
        outline.state = { status: 'ready', face };
        render(<FileCapabilities faceId="garamond" slot="regular" />);

        expect(screen.getByText('Version 1.2')).toBeInTheDocument();
        expect(screen.getByText('kern · liga')).toBeInTheDocument();
        expect(screen.getByText(/4 points de code · U\+0020/)).toBeInTheDocument();
        expect(screen.getByText(/ne prouve pas une substitution/)).toBeInTheDocument();

        fireEvent.change(screen.getByRole('textbox'), { target: { value: 'AB🙂' } });
        expect(screen.getByText('U+0041 · U+0042')).toBeInTheDocument();
        expect(screen.getByText('U+1F642')).toBeInTheDocument();
    });

    it('keeps optional metadata unknown for older snapshots', () => {
        outline.states.clear();
        outline.state = {
            status: 'ready',
            face: {
                ...face,
                sheet: { ...face.sheet, nameRecords: undefined, codePoints: undefined },
            },
        };
        render(<FileCapabilities faceId="garamond" slot="regular" />);
        expect(screen.getAllByText('Non déclaré').length).toBeGreaterThan(1);
    });

    it('switches to the exact selected cut and never reuses Regular', () => {
        const italic = {
            ...face,
            sheet: {
                ...face.sheet,
                postscriptName: 'EvidenceSans-Italic',
                nameRecords: { ...face.sheet.nameRecords, subfamily: 'Italic' },
            },
        } as LoadedFace;
        outline.calls = [];
        outline.states = new Map([
            ['garamond', { status: 'ready', face }],
            ['garamond-italic', { status: 'ready', face: italic }],
        ]);

        const { rerender } = render(<FileCapabilities faceId="garamond" slot="regular" />);
        expect(screen.getByText('Regular')).toBeInTheDocument();
        rerender(<FileCapabilities faceId="garamond" slot="italic" />);
        expect(screen.getByText('Italic')).toBeInTheDocument();
        expect(outline.calls).toContain('garamond-italic');
    });

    it('explains an absent exact cut without offering a misleading retry', () => {
        outline.states = new Map([
            [
                'garamond-bold-italic',
                {
                    status: 'error',
                    reason: 'missing-file',
                    message: 'missing',
                    retry: vi.fn(),
                },
            ],
        ]);
        render(<FileCapabilities faceId="garamond" slot="boldItalic" />);
        expect(screen.getByRole('alert')).toHaveTextContent(/ne remplace pas cette coupe/);
        expect(screen.queryByRole('button', { name: 'Réessayer' })).not.toBeInTheDocument();
    });
});
