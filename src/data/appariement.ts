import { DEFAULT_FACE, FACES, type Face, type FaceId } from './library';
import { FACE_FILES } from './font-files';
import { referenceBuffer, referenceFace } from '../lib/reference-fonts';
import {
    sameRenderedRegularFile,
    type CatalogueReferenceFont,
    type FontCatalogueEntry,
} from './font-catalogue';

export type PairLayerId = 'recettes' | 'voix' | 'xheight' | 'pieges';

export const PAIR_LAYERS: { id: PairLayerId; title: string; termEn: string }[] = [
    { id: 'recettes', title: 'Recettes', termEn: 'Recipes' },
    { id: 'voix', title: 'Voix', termEn: 'Voices' },
    { id: 'xheight', title: 'Hauteur d’x', termEn: 'x-height' },
    { id: 'pieges', title: 'Limites', termEn: 'Limits' },
];

export type PairingBrief = 'long-read' | 'table' | 'display';
export type PairingRecipeKind = 'candidate' | 'single-family' | 'two-serif';
export type PairingRole = 'title' | 'body';

export type PairingRoleRecipe = {
    role: PairingRole;
    faceId: FaceId;
    sizePx: number;
    weight: 400 | 700;
    lineHeight: number;
};

export type PairingRecipe = {
    id: string;
    kind: PairingRecipeKind;
    briefs: readonly PairingBrief[];
    title: PairingRoleRecipe;
    body: PairingRoleRecipe;
    source: { label: string; url: string; note: string };
};

const role = (
    roleName: PairingRole,
    faceId: FaceId,
    sizePx: number,
    weight: 400 | 700,
    lineHeight: number
): PairingRoleRecipe => ({ role: roleName, faceId, sizePx, weight, lineHeight });
const source = {
    label: 'Ellen Lupton · Thinking with Type, 3e édition',
    url: 'https://papress.com/products/thinking-with-type-3-edition',
    note: 'Conseil éditorial de l’atelier, à vérifier avec le contenu, le support et les fichiers rendus.',
} as const;

/** Curated starting points, not universal rankings. Copy lives in the pairing-workshop namespace. */
export const PAIRING_RECIPES: readonly PairingRecipe[] = [
    {
        id: 'source-duo',
        kind: 'candidate',
        briefs: ['long-read'],
        title: role('title', 'gill', 42, 700, 1.08),
        body: role('body', 'times', 18, 400, 1.55),
        source,
    },
    {
        id: 'franklin-garamond',
        kind: 'candidate',
        briefs: ['long-read', 'display'],
        title: role('title', 'franklin', 46, 700, 1.05),
        body: role('body', 'garamond', 18, 400, 1.55),
        source,
    },
    {
        id: 'fraunces-inter',
        kind: 'candidate',
        briefs: ['display'],
        title: role('title', 'fraunces', 48, 700, 1.02),
        body: role('body', 'helvetica', 17, 400, 1.5),
        source,
    },
    {
        id: 'bodoni-source',
        kind: 'candidate',
        briefs: ['display'],
        title: role('title', 'didot', 52, 700, 0.98),
        body: role('body', 'gill', 17, 400, 1.5),
        source,
    },
    {
        id: 'inter-baskerville',
        kind: 'candidate',
        briefs: ['table', 'long-read'],
        title: role('title', 'helvetica', 38, 700, 1.08),
        body: role('body', 'baskerville', 17, 400, 1.55),
        source,
    },
    {
        id: 'jost-source-serif',
        kind: 'candidate',
        briefs: ['display', 'long-read'],
        title: role('title', 'futura', 44, 700, 1.04),
        body: role('body', 'times', 18, 400, 1.55),
        source,
    },
    {
        id: 'slab-source',
        kind: 'candidate',
        briefs: ['table'],
        title: role('title', 'slab', 36, 700, 1.1),
        body: role('body', 'gill', 16, 400, 1.5),
        source,
    },
    {
        id: 'inter-courier',
        kind: 'candidate',
        briefs: ['table'],
        title: role('title', 'helvetica', 36, 700, 1.1),
        body: role('body', 'courier', 16, 400, 1.55),
        source,
    },
    {
        id: 'source-one-family',
        kind: 'single-family',
        briefs: ['table', 'long-read'],
        title: role('title', 'gill', 40, 700, 1.08),
        body: role('body', 'gill', 17, 400, 1.55),
        source,
    },
    {
        id: 'garamond-one-family',
        kind: 'single-family',
        briefs: ['long-read'],
        title: role('title', 'garamond', 44, 700, 1.05),
        body: role('body', 'garamond', 18, 400, 1.55),
        source,
    },
    {
        id: 'fraunces-source-serif',
        kind: 'two-serif',
        briefs: ['display', 'long-read'],
        title: role('title', 'fraunces', 48, 700, 1.02),
        body: role('body', 'times', 18, 400, 1.58),
        source,
    },
];

export const DEFAULT_PAIRING_RECIPE_ID = PAIRING_RECIPES[0].id;

export function pairingRecipe(id: unknown): PairingRecipe {
    return PAIRING_RECIPES.find(recipe => recipe.id === id) ?? PAIRING_RECIPES[0];
}

/** One option per rendered regular file, while retaining a legacy selected course id as its representative. */
export function pairingCatalogueOptions(
    entries: readonly FontCatalogueEntry[],
    selectedId: FaceId,
    references: readonly CatalogueReferenceFont[] = []
): FontCatalogueEntry[] {
    const options: FontCatalogueEntry[] = [];
    for (const entry of entries) {
        const duplicateIndex = options.findIndex(option =>
            sameRenderedRegularFile(option, entry, references, references)
        );
        if (duplicateIndex < 0) {
            options.push(entry);
        } else if (entry.courseFaceId === selectedId) {
            options[duplicateIndex] = entry;
        }
    }
    return options;
}

export type PairingAdjustments = {
    titleSize: number;
    bodySize: number;
    bodyLeading: number;
    titleWeight: 400 | 700;
    bodyWeight: 400 | 700;
    comparison: 'same-size' | 'x-height';
};

export function defaultPairingAdjustments(recipe: PairingRecipe): PairingAdjustments {
    return {
        titleSize: recipe.title.sizePx,
        bodySize: recipe.body.sizePx,
        bodyLeading: recipe.body.lineHeight,
        titleWeight: recipe.title.weight,
        bodyWeight: recipe.body.weight,
        comparison: 'same-size',
    };
}

export function availableWeights(_faceId: FaceId): readonly (400 | 700)[] {
    return [400, 700] as const;
}

export type PairingChoiceReport = {
    format: 'atelier-pairing-choice-v1';
    recipeId: string;
    title: {
        family: string;
        courseFaceId: FaceId;
        sizePx: number;
        weight: 400 | 700;
        lineHeight: number;
    };
    body: {
        family: string;
        courseFaceId: FaceId;
        sizePx: number;
        weight: 400 | 700;
        lineHeight: number;
    };
    comparison: PairingAdjustments['comparison'];
    rationale: string;
    limits: string;
    alternative: string;
    source: PairingRecipe['source'];
};

export function pairingChoiceCss(report: PairingChoiceReport): string {
    return `:root {\n  --pair-title-family: ${JSON.stringify(report.title.family)};\n  --pair-body-family: ${JSON.stringify(report.body.family)};\n}\n\n.pair-title {\n  font-family: var(--pair-title-family), sans-serif;\n  font-size: ${report.title.sizePx}px;\n  font-weight: ${report.title.weight};\n  line-height: ${report.title.lineHeight};\n}\n\n.pair-body {\n  font-family: var(--pair-body-family), serif;\n  font-size: ${report.body.sizePx}px;\n  font-weight: ${report.body.weight};\n  line-height: ${report.body.lineHeight};\n}\n`;
}

export function defaultPartnerId(_face: Face): string {
    return PAIRING_RECIPES[0].body.faceId;
}

export function sameFontFile(a: string, b: string): boolean {
    return (referenceBuffer(a) ?? FACE_FILES[a]) === (referenceBuffer(b) ?? FACE_FILES[b]);
}

export function faceById(id: string): Face {
    return referenceFace(FACES.find(face => face.id === id) ?? DEFAULT_FACE);
}
