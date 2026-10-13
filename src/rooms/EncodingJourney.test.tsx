import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import { FACES } from '../data/library';
import { i18n } from '../i18n/config';
import { EncodingJourney } from './EncodingJourney';

const fixture = vi.hoisted(() => {
    const retry = vi.fn();
    const face = {
        metrics: {
            unitsPerEm: 1000,
            ascent: 800,
            descent: -200,
            capHeight: 700,
            xHeight: 500,
            lineGap: 0,
            familyName: 'Test Family',
            capFromOs2: true,
            xFromOs2: true,
        },
        sheet: {
            type: 'WOFF2' as const,
            familyName: 'Test Family',
            postscriptName: 'TestFamily-Regular',
            unitsPerEm: 1000,
            numGlyphs: 321,
            features: ['liga', 'kern'],
            axes: [],
            nominalGlyphs: { A: { id: 42, name: 'A' }, V: { id: 67 } },
            outline: 'quadratic' as const,
        },
        glyph: vi.fn(),
        hasGlyph: vi.fn((char: string) => char !== '🧪'),
        advance: vi.fn(),
        layout: vi.fn((_text: string, options?: { kern?: boolean }) => ({
            glyphs: [],
            width: options?.kern ? 1170 : 1200,
            kern: options?.kern ?? true,
        })),
    };
    return { face, retry, state: { kind: 'ready' as 'ready' | 'error' } };
});

vi.mock('../lib/font-outline', () => ({
    useFaceOutline: () =>
        fixture.state.kind === 'error'
            ? { status: 'error' as const, message: 'broken', retry: fixture.retry }
            : { status: 'ready' as const, face: fixture.face },
}));

beforeEach(async () => {
    fixture.state.kind = 'ready';
    fixture.retry.mockClear();
    await i18n.changeLanguage('fr');
});

it('shows astral encoding and distinguishes a missing nominal glyph from browser rendering', () => {
    render(<EncodingJourney face={FACES[0]} />);

    fireEvent.click(screen.getByRole('button', { name: 'Glyphe absent' }));

    expect(screen.getAllByText(/U\+1F9EA/).length).toBeGreaterThan(0);
    expect(screen.getByText(/D83E DDEA/)).toBeVisible();
    expect(screen.getByText(/F0 9F A7 AA/)).toBeVisible();
    expect(screen.getByText('absent du mapping nominal')).toBeVisible();
    expect(screen.getByText(/fonte de repli/)).toBeVisible();
    expect(screen.getByText(/Aucune trace HarfBuzz figée/)).toBeVisible();
});

it('persists the selected case in the active project and reports current-file kerning honestly', () => {
    const { unmount } = render(<EncodingJourney face={FACES[0]} />);
    fireEvent.click(screen.getByRole('button', { name: 'Crénage AV' }));

    expect(screen.getByText(/écart -30 unités/)).toBeVisible();
    expect(screen.getByText('GID 42 · nom de glyphe : A')).toBeVisible();
    expect(screen.getByText('GID 67 · nom de glyphe : non exposé')).toBeVisible();
    unmount();

    render(<EncodingJourney face={FACES[0]} />);
    expect(screen.getByRole('button', { name: 'Crénage AV' })).toHaveAttribute(
        'aria-pressed',
        'true'
    );
});

it('offers a retry when the current file cannot be inspected', () => {
    fixture.state.kind = 'error';
    render(<EncodingJourney face={FACES[0]} />);

    fireEvent.click(screen.getByRole('button', { name: 'Réessayer la lecture' }));
    expect(fixture.retry).toHaveBeenCalledOnce();
});
