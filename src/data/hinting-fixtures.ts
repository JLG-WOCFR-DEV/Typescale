import fixtureJson from './hinting-fixtures.json';

export type HintingFontId = 'eb-garamond' | 'inter' | 'ibm-plex-sans';
export type HintingGlyph = 'n' | 'o';
export type HintingMode = 'native' | 'unhinted' | 'autohint';
export type HintingPpem = 11 | 16 | 24;

export type HintingFontFixture = {
    id: HintingFontId;
    family: string;
    sourcePackage: string;
    sourcePath: string;
    sourceSha256: string;
    sfntSha256: string;
    licenseId: 'OFL-1.1';
    licensePath: string;
    licenseSha256: string;
    upstreamUrl: string;
    outlineFormat: string;
    instructionTables: string[];
    glyphHasInstructions: boolean;
    nativeHintingApplicable: boolean;
    glyphs: Record<
        HintingGlyph,
        {
            name: string;
            hasInstructions: boolean;
            instructionBytes: number;
            instructionSha256: string | null;
            bounds: {
                xMin: number;
                yMin: number;
                xMax: number;
                yMax: number;
            };
            verticalDeltaFromN: {
                topFontUnits: number;
                bottomFontUnits: number;
            };
        }
    >;
};

export type HintingSample = {
    fontId: HintingFontId;
    glyph: HintingGlyph;
    glyphIndex: number;
    ppem: HintingPpem;
    mode: HintingMode;
    loadFlags: number;
    renderMode: 'FT_RENDER_MODE_NORMAL';
    pixelMode: 'FT_PIXEL_MODE_GRAY';
    width: number;
    height: number;
    left: number;
    top: number;
    advanceX26d6: number;
    bearingX26d6: number;
    bearingY26d6: number;
    bitmapBase64: string;
};

export type HintingFixtures = {
    schemaVersion: 2;
    protocol: {
        glyph: 'n';
        defaultGlyph: 'n';
        glyphs: HintingGlyph[];
        ppem: HintingPpem[];
        dpi: 72;
        renderMode: 'FT_RENDER_MODE_NORMAL';
        antialiasing: string;
        modes: Record<HintingMode, string>;
    };
    engine: {
        name: 'FreeType';
        version: string;
        libraryPath: string;
        fontToolsVersion: string;
        generatorPython: string;
    };
    sources: string[];
    reproduce: string[];
    fonts: HintingFontFixture[];
    samples: HintingSample[];
};

export const HINTING_FIXTURES = fixtureJson as HintingFixtures;
/** IDs already wired to UI copy. Use HINTING_CORPUS_FONT_IDS when iterating fixture evidence. */
export const HINTING_FONT_IDS = ['eb-garamond', 'inter'] as const;
export const HINTING_CORPUS_FONT_IDS = ['eb-garamond', 'inter', 'ibm-plex-sans'] as const;
export const HINTING_GLYPHS = ['n', 'o'] as const;
export const HINTING_PPEMS = [11, 16, 24] as const;
export const HINTING_MODES = ['native', 'unhinted', 'autohint'] as const;

export function hintingFont(id: HintingFontId): HintingFontFixture {
    return HINTING_FIXTURES.fonts.find(font => font.id === id)!;
}

export function hintingSample(
    fontId: HintingFontId,
    ppem: HintingPpem,
    mode: HintingMode,
    glyph: HintingGlyph = 'n'
): HintingSample {
    return HINTING_FIXTURES.samples.find(
        sample =>
            sample.fontId === fontId &&
            sample.glyph === glyph &&
            sample.ppem === ppem &&
            sample.mode === mode
    )!;
}

export function decodeHintingBitmap(sample: HintingSample): Uint8Array {
    const binary = atob(sample.bitmapBase64);
    return Uint8Array.from(binary, char => char.charCodeAt(0));
}

export function differingPixels(a: HintingSample, b: HintingSample): number | null {
    if (a.width !== b.width || a.height !== b.height || a.left !== b.left || a.top !== b.top)
        return null;
    const left = decodeHintingBitmap(a);
    const right = decodeHintingBitmap(b);
    return left.reduce((count, value, index) => count + (value === right[index] ? 0 : 1), 0);
}
