import { render, screen } from '@testing-library/react';
import { useEffect, useRef, useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { FACES } from '../data/library';
import { roomsFr } from '../i18n/resources/fr/rooms';
import type { GlyphOutline, OutlineMetrics } from '../lib/font-outline';
import { VariableFontRoom } from './VariableFontRoom';

const fixture = vi.hoisted(() => {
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
    const glyph: GlyphOutline = {
        char: 'n',
        d: 'M 80 0 L 80 500 L 160 500 L 160 0 Z',
        commands: [
            { command: 'moveTo', args: [80, 0] },
            { command: 'lineTo', args: [80, 500] },
            { command: 'lineTo', args: [160, 500] },
            { command: 'lineTo', args: [160, 0] },
            { command: 'closePath', args: [] },
        ],
        contours: [],
        advanceWidth: 520,
        bbox: { minX: 80, minY: 0, maxX: 460, maxY: 500 },
        leftBearing: 80,
        rightBearing: 60,
    };
    return {
        draftGlyph: {
            char: 'n',
            advance: glyph.advanceWidth,
            commands: glyph.commands,
            source: 'construction' as const,
        },
        face: {
            metrics,
            glyph: () => ({ ...glyph }),
        },
    };
});

vi.mock('../lib/font-outline', async importOriginal => {
    const actual = await importOriginal<typeof import('../lib/font-outline')>();
    return {
        ...actual,
        useFaceOutline: () => ({ status: 'ready' as const, face: fixture.face }),
    };
});

vi.mock('../lib/compile-font', async importOriginal => {
    const actual = await importOriginal<typeof import('../lib/compile-font')>();
    return {
        ...actual,
        useCompiledFace: (_metrics: unknown, _style: unknown, glyphs: unknown[]) => {
            const [url, setUrl] = useState<string | null>(null);
            const renderCount = useRef(0);
            renderCount.current += 1;
            if (renderCount.current > 5) {
                throw new Error('compiled glyph inputs changed on every render');
            }
            useEffect(() => {
                setUrl(current => (current === 'fixture:a' ? 'fixture:b' : 'fixture:a'));
            }, [glyphs]);
            return url;
        },
    };
});

describe('VariableFontRoom', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('keeps compiled glyph inputs stable after the font outline loads', async () => {
        render(<VariableFontRoom face={FACES[0]} />);
        expect(screen.getByRole('heading', { name: roomsFr.variableRoom.title })).toBeVisible();

        await new Promise(resolve => window.setTimeout(resolve, 20));
    });

    it('keeps compiled glyph inputs stable when Figma masters are restored', async () => {
        localStorage.setItem(
            'atelier-td-font-v3:garamond',
            JSON.stringify({
                faceId: 'garamond',
                familyName: 'Atelier TD',
                glyphs: [fixture.draftGlyph],
                bold: [{ ...fixture.draftGlyph, advance: 540 }],
            })
        );

        render(<VariableFontRoom face={FACES[0]} />);
        expect(screen.getByText(/masters Figma/)).toBeVisible();

        await new Promise(resolve => window.setTimeout(resolve, 20));
    });
});
