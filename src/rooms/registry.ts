import type { ComponentType } from 'react';
import type { Face } from '../data/library';
import { LEARNING_CONTRACTS, LEARNING_GROUPS } from '../data/learning';

export type RoomComponent = ComponentType<{ face: Face }>;

export type RoomDefinition = {
    id: string;
    num: string;
    title: string;
    blurb: string;
    contract: (typeof LEARNING_CONTRACTS)[keyof typeof LEARNING_CONTRACTS];
    load: () => Promise<RoomComponent>;
};

export { LEARNING_GROUPS };

export const ROOMS = [
    {
        id: 'specimen',
        num: '00',
        title: 'Spécimen',
        blurb: 'Juger une face.',
        contract: LEARNING_CONTRACTS.specimen,
        load: () => import('./SpecimenRoom').then(module => module.SpecimenRoom),
    },
    {
        id: 'ductus',
        num: '01',
        title: 'Ductus',
        blurb: 'La main avant le plomb.',
        contract: LEARNING_CONTRACTS.ductus,
        load: () => import('./DuctusRoom').then(module => module.DuctusRoom),
    },
    {
        id: 'histoire',
        num: '02',
        title: 'Écriture',
        blurb: 'De la pierre au romain.',
        contract: LEARNING_CONTRACTS.histoire,
        load: () => import('./WritingRoom').then(module => module.WritingRoom),
    },
    {
        id: 'anatomie',
        num: '03',
        title: 'Anatomie',
        blurb: 'Nommer les parties.',
        contract: LEARNING_CONTRACTS.anatomie,
        load: () => import('./AnatomyRoom').then(module => module.AnatomyRoom),
    },
    {
        id: 'classification',
        num: '04',
        title: 'Classification',
        blurb: 'Vox, sans naïveté.',
        contract: LEARNING_CONTRACTS.classification,
        load: () => import('./ClassificationRoom').then(module => module.ClassificationRoom),
    },
    {
        id: 'machine',
        num: '05',
        title: 'Machine',
        blurb: 'Chasse fixe, Selectric.',
        contract: LEARNING_CONTRACTS.machine,
        load: () => import('./MachineRoom').then(module => module.MachineRoom),
    },
    {
        id: 'fichier',
        num: '06',
        title: 'Fichier',
        blurb: 'Bézier, tables, variable.',
        contract: LEARNING_CONTRACTS.fichier,
        load: () => import('./FileRoom').then(module => module.FileRoom),
    },
    {
        id: 'raster',
        num: '07',
        title: 'Raster',
        blurb: 'Aliasing, hinting, opsz.',
        contract: LEARNING_CONTRACTS.raster,
        load: () => import('./RasterRoom').then(module => module.RasterRoom),
    },
    {
        id: 'espace',
        num: '08',
        title: 'Espacement',
        blurb: 'Approche, crénage, interlignage.',
        contract: LEARNING_CONTRACTS.espace,
        load: () => import('./EspaceRoom').then(module => module.EspaceRoom),
    },
    {
        id: 'echelle',
        num: '09',
        title: 'Échelle',
        blurb: 'Hiérarchie, rythme.',
        contract: LEARNING_CONTRACTS.echelle,
        load: () => import('./EchelleRoom').then(module => module.EchelleRoom),
    },
    {
        id: 'appariement',
        num: '10',
        title: 'Font pairing',
        blurb: 'Faire cohabiter.',
        contract: LEARNING_CONTRACTS.appariement,
        load: () => import('./AppariementRoom').then(module => module.AppariementRoom),
    },
    {
        id: 'figma',
        num: '11',
        title: 'Vers Figma',
        blurb: 'Construire un glyphe.',
        contract: LEARNING_CONTRACTS.figma,
        load: () => import('./FigmaRoom').then(module => module.FigmaRoom),
    },
    {
        id: 'fonte',
        num: '12',
        title: 'Fonte',
        blurb: 'Du SVG à la fonte.',
        contract: LEARNING_CONTRACTS.fonte,
        load: () => import('./FonteRoom').then(module => module.FonteRoom),
    },
    {
        id: 'variable',
        num: '13',
        title: 'Variable',
        blurb: 'Deux masters, un axe.',
        contract: LEARNING_CONTRACTS.variable,
        load: () => import('./VariableFontRoom').then(module => module.VariableFontRoom),
    },
    {
        id: 'italique',
        num: '14',
        title: 'Italique',
        blurb: 'Une autre écriture.',
        contract: LEARNING_CONTRACTS.italique,
        load: () => import('./ItaliqueRoom').then(module => module.ItaliqueRoom),
    },
    {
        id: 'epreuve',
        num: '15',
        title: 'Épreuve',
        blurb: 'Composer une page.',
        contract: LEARNING_CONTRACTS.epreuve,
        load: () => import('./EpreuveRoom').then(module => module.EpreuveRoom),
    },
    {
        id: 'composition',
        num: '16',
        title: 'Composition',
        blurb: 'Espaces, langues.',
        contract: LEARNING_CONTRACTS.composition,
        load: () => import('./CompositionRoom').then(module => module.CompositionRoom),
    },
    {
        id: 'approche',
        num: '17',
        title: 'Approche',
        blurb: 'nnnn, nonon.',
        contract: LEARNING_CONTRACTS.approche,
        load: () => import('./ApprocheRoom').then(module => module.ApprocheRoom),
    },
    {
        id: 'optique',
        num: '18',
        title: 'Optique',
        blurb: 'Labeur n’est pas titrage.',
        contract: LEARNING_CONTRACTS.optique,
        load: () => import('./OptiqueRoom').then(module => module.OptiqueRoom),
    },
    {
        id: 'neural',
        num: '19',
        title: 'Neural',
        blurb: 'Rêve, NIV, script.',
        contract: LEARNING_CONTRACTS.neural,
        load: () => import('./NeuralRoom').then(module => module.NeuralRoom),
    },
    {
        id: 'shaping',
        num: '20',
        title: 'Shaping',
        blurb: 'Du texte aux glyphes.',
        contract: LEARNING_CONTRACTS.shaping,
        load: () => import('./ShapingRoom').then(module => module.ShapingRoom),
    },
    {
        id: 'interface',
        num: '21',
        title: 'Interface',
        blurb: 'Tester la typo en produit.',
        contract: LEARNING_CONTRACTS.interface,
        load: () => import('./InterfaceRoom').then(module => module.InterfaceRoom),
    },
] as const satisfies readonly RoomDefinition[];

export type RoomId = (typeof ROOMS)[number]['id'];

export const ROOM_BY_ID = Object.fromEntries(ROOMS.map(room => [room.id, room])) as {
    [Id in RoomId]: Extract<(typeof ROOMS)[number], { id: Id }>;
};
