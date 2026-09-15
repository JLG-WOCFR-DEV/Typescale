export type FontDisplayStrategy = 'block' | 'swap' | 'fallback' | 'optional';
export type WebfontRecipeId = 'static-regular' | 'static-family' | 'variable';
export type WebfontKind = 'static' | 'variable';

export type WebfontAsset = {
    id: string;
    kind: WebfontKind;
    bytes: number;
    /** Chemin node_modules, pour le contrôle de non-dérive des octets. */
    file: string;
};

/** Sous-ensembles latins OFL Fraunces réellement livrés. */
export const FRAUNCES_LATIN = {
    regular: {
        id: 'fraunces-400',
        kind: 'static',
        bytes: 17_968,
        file: '@fontsource/fraunces/files/fraunces-latin-400-normal.woff2',
    },
    bold: {
        id: 'fraunces-700',
        kind: 'static',
        bytes: 18_212,
        file: '@fontsource/fraunces/files/fraunces-latin-700-normal.woff2',
    },
    italic: {
        id: 'fraunces-400-italic',
        kind: 'static',
        bytes: 22_852,
        file: '@fontsource/fraunces/files/fraunces-latin-400-italic.woff2',
    },
    variable: {
        id: 'fraunces-var',
        kind: 'variable',
        bytes: 121_016,
        file: '@fontsource-variable/fraunces/files/fraunces-latin-full-normal.woff2',
    },
} as const satisfies Record<string, WebfontAsset>;

export const WEBFONT_RECIPES: Record<
    WebfontRecipeId,
    { id: WebfontRecipeId; assets: readonly WebfontAsset[] }
> = {
    'static-regular': { id: 'static-regular', assets: [FRAUNCES_LATIN.regular] },
    'static-family': {
        id: 'static-family',
        assets: [FRAUNCES_LATIN.regular, FRAUNCES_LATIN.bold, FRAUNCES_LATIN.italic],
    },
    variable: { id: 'variable', assets: [FRAUNCES_LATIN.variable] },
};

export type WebfontRecipeMetrics = {
    id: WebfontRecipeId;
    bytes: number;
    requests: number;
    kind: WebfontKind;
};

export function recipeMetrics(id: WebfontRecipeId): WebfontRecipeMetrics {
    const assets = WEBFONT_RECIPES[id].assets;
    return {
        id,
        bytes: assets.reduce((total, asset) => total + asset.bytes, 0),
        requests: assets.length,
        kind: assets.every(asset => asset.kind === 'variable') ? 'variable' : 'static',
    };
}

export type DisplayTimeline = {
    strategy: FontDisplayStrategy;
    blockMs: number;
    swapMs: number | null;
    foit: boolean;
    fout: boolean;
};

/** Périodes CSS Fonts 4, en millisecondes. `swapMs: null` = période de swap illimitée. */
export function displayTimeline(strategy: FontDisplayStrategy): DisplayTimeline {
    switch (strategy) {
        case 'block':
            return { strategy, blockMs: 3000, swapMs: null, foit: true, fout: true };
        case 'swap':
            return { strategy, blockMs: 0, swapMs: null, foit: false, fout: true };
        case 'fallback':
            return { strategy, blockMs: 100, swapMs: 3000, foit: true, fout: true };
        case 'optional':
            return { strategy, blockMs: 100, swapMs: 0, foit: true, fout: false };
    }
}

/** Proxy de CLS : écart de chasse d’une même chaîne, pas un score Lighthouse. */
export function layoutShiftRatio(fallbackWidth: number, loadedWidth: number): number {
    if (!Number.isFinite(fallbackWidth) || !Number.isFinite(loadedWidth) || loadedWidth <= 0) {
        return 0;
    }
    return Math.abs(fallbackWidth - loadedWidth) / loadedWidth;
}
