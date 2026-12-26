import type { LEARNING_CONTRACTS } from '../data/learning';
import { i18n, registerFrenchPackEnsurer } from './config';

export type FrenchRoomPackId = keyof typeof LEARNING_CONTRACTS;
export type FrenchDialogPackId = 'historyAtlas' | 'creationGuide';

type PackKey =
    | 'specimen'
    | 'anatomy'
    | 'anatomyComparisons'
    | 'inline'
    | 'encodingJourney'
    | 'hinting'
    | 'pairingWorkshop'
    | 'exports'
    | 'drawingPractice'
    | 'glyphEditor'
    | 'glyphCreator'
    | 'production'
    | 'compositionExercises'
    | 'pageCourse'
    | 'paragraphCourse'
    | 'editorialWorkshop'
    | 'bookCourse'
    | 'printmaking'
    | 'historyAtlas'
    | 'creationGuide';

const ROOM_PACKS: Record<FrenchRoomPackId, readonly PackKey[]> = {
    specimen: ['specimen'],
    ductus: ['inline'],
    histoire: ['inline'],
    anatomie: ['anatomy', 'anatomyComparisons'],
    classification: ['inline'],
    machine: ['inline'],
    fichier: ['inline', 'encodingJourney'],
    raster: ['inline', 'hinting'],
    espace: ['inline'],
    echelle: ['inline'],
    appariement: ['pairingWorkshop'],
    figma: ['inline', 'exports'],
    fonte: ['inline', 'drawingPractice', 'glyphEditor', 'glyphCreator', 'production'],
    variable: ['inline', 'drawingPractice', 'glyphEditor', 'glyphCreator'],
    italique: ['inline', 'drawingPractice'],
    epreuve: ['inline'],
    composition: ['inline', 'compositionExercises'],
    approche: ['inline', 'drawingPractice'],
    optique: ['inline'],
    neural: ['inline'],
    shaping: ['inline'],
    interface: ['inline'],
    maquette: ['pageCourse', 'paragraphCourse', 'editorialWorkshop'],
    livre: ['bookCourse', 'pageCourse', 'paragraphCourse', 'editorialWorkshop'],
    edition: ['pageCourse', 'paragraphCourse', 'editorialWorkshop'],
    impression: ['printmaking'],
};

const DIALOG_PACKS: Record<FrenchDialogPackId, readonly PackKey[]> = {
    historyAtlas: ['historyAtlas', 'specimen'],
    creationGuide: ['creationGuide'],
};

const LOADERS: Record<PackKey, () => Promise<void>> = {
    specimen: async () => {
        const { specimenRoomFr } = await import('./resources/fr/specimen-room');
        i18n.addResourceBundle('fr', 'rooms', { specimen: specimenRoomFr }, true, true);
    },
    anatomy: async () => {
        const { anatomyRoomFr } = await import('./resources/fr/anatomy-room');
        i18n.addResourceBundle('fr', 'rooms', { anatomy: anatomyRoomFr }, true, true);
    },
    anatomyComparisons: async () => {
        const { anatomyComparisonsFr } = await import('./resources/fr/anatomy-comparisons');
        i18n.addResourceBundle(
            'fr',
            'rooms',
            { anatomyComparisons: anatomyComparisonsFr },
            true,
            true
        );
    },
    inline: async () => {
        const { roomsInlineFr } = await import('./resources/fr/rooms-inline');
        i18n.addResourceBundle('fr', 'rooms', roomsInlineFr, true, true);
    },
    encodingJourney: async () => {
        const { encodingJourneyFr } = await import('./resources/fr/encoding-journey');
        i18n.addResourceBundle('fr', 'rooms', { encodingJourney: encodingJourneyFr }, true, true);
    },
    hinting: async () => {
        const { hintingFr } = await import('./resources/fr/hinting');
        i18n.addResourceBundle('fr', 'rooms', { hinting: hintingFr }, true, true);
    },
    pairingWorkshop: async () => {
        const { pairingWorkshopFr } = await import('./resources/fr/pairing-workshop');
        i18n.addResourceBundle('fr', 'rooms', { pairingWorkshop: pairingWorkshopFr }, true, true);
    },
    exports: async () => {
        const { exportsFr } = await import('./resources/fr/exports');
        i18n.addResourceBundle('fr', 'exports', exportsFr, true, true);
    },
    drawingPractice: async () => {
        const { drawingPracticeFr } = await import('./resources/fr/drawing-practice');
        i18n.addResourceBundle('fr', 'rooms', { drawingPractice: drawingPracticeFr }, true, true);
    },
    glyphEditor: async () => {
        const { glyphEditorFr } = await import('./resources/fr/glyph-editor');
        i18n.addResourceBundle('fr', 'rooms', { glyphEditor: glyphEditorFr }, true, true);
    },
    glyphCreator: async () => {
        const { glyphCreatorFr } = await import('./resources/fr/glyph-creator');
        i18n.addResourceBundle('fr', 'rooms', { glyphCreator: glyphCreatorFr }, true, true);
    },
    production: async () => {
        const { productionFr } = await import('./resources/fr/production');
        i18n.addResourceBundle('fr', 'rooms', { production: productionFr }, true, true);
    },
    compositionExercises: async () => {
        const { compositionExercisesFr } = await import('./resources/fr/composition-exercises');
        i18n.addResourceBundle(
            'fr',
            'rooms',
            { compositionExercises: compositionExercisesFr },
            true,
            true
        );
    },
    pageCourse: async () => {
        const { pageCourseFr } = await import('./resources/fr/page-course');
        i18n.addResourceBundle('fr', 'rooms', { pageCourse: pageCourseFr }, true, true);
    },
    paragraphCourse: async () => {
        const { paragraphCourseFr } = await import('./resources/fr/paragraph-course');
        i18n.addResourceBundle('fr', 'rooms', { paragraphCourse: paragraphCourseFr }, true, true);
    },
    editorialWorkshop: async () => {
        const { editorialWorkshopFr } = await import('./resources/fr/editorial-workshop');
        i18n.addResourceBundle(
            'fr',
            'rooms',
            { editorialWorkshop: editorialWorkshopFr },
            true,
            true
        );
    },
    bookCourse: async () => {
        const { bookCourseFr } = await import('./resources/fr/book-course');
        i18n.addResourceBundle('fr', 'rooms', { bookCourse: bookCourseFr }, true, true);
    },
    printmaking: async () => {
        const { printmakingFr } = await import('./resources/fr/printmaking');
        i18n.addResourceBundle('fr', 'rooms', { printmaking: printmakingFr }, true, true);
    },
    historyAtlas: async () => {
        const { historyAtlasFr } = await import('./resources/fr/history-atlas');
        i18n.addResourceBundle('fr', 'rooms', { historyAtlas: historyAtlasFr }, true, true);
    },
    creationGuide: async () => {
        const { creationGuideFr } = await import('./resources/fr/creation-guide');
        i18n.addResourceBundle('fr', 'rooms', { creationGuide: creationGuideFr }, true, true);
    },
};

const loadedPacks = new Map<PackKey, Promise<void>>();
const requestedPacks = new Set<PackKey>();

function loadPack(key: PackKey): Promise<void> {
    const cached = loadedPacks.get(key);
    if (cached) return cached;
    const promise = LOADERS[key]().catch(error => {
        loadedPacks.delete(key);
        throw error;
    });
    loadedPacks.set(key, promise);
    return promise;
}

async function ensurePacks(keys: readonly PackKey[]): Promise<void> {
    for (const key of keys) requestedPacks.add(key);
    const active = i18n.resolvedLanguage ?? i18n.language;
    if (active && active !== 'fr') return;
    await Promise.all(keys.map(loadPack));
}

export function ensureFrenchRoomResources(room: FrenchRoomPackId): Promise<void> {
    return ensurePacks(ROOM_PACKS[room]);
}

export function ensureFrenchDialogResources(dialog: FrenchDialogPackId): Promise<void> {
    return ensurePacks(DIALOG_PACKS[dialog]);
}

export function ensureRequestedFrenchPacks(): Promise<void> {
    return Promise.all([...requestedPacks].map(loadPack)).then(() => undefined);
}

registerFrenchPackEnsurer(ensureRequestedFrenchPacks);

export function resetFrenchRoomPackCacheForTests() {
    loadedPacks.clear();
    requestedPacks.clear();
}
