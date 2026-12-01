import type { RoomId } from '../rooms/registry';

export const CREATION_GUIDE_STAGE_IDS = [
    'brief',
    'charset',
    'proportions',
    'controlGlyphs',
    'spacing',
    'remainingGlyphs',
    'proof',
    'exportInstall',
] as const;

export type CreationGuideStageId = (typeof CREATION_GUIDE_STAGE_IDS)[number];
export type CreationGuideMode = 'discovery' | 'editorial';

export type CreationGuideStage = {
    id: CreationGuideStageId;
    room: RoomId;
    sourceIds: readonly CreationGuideSourceId[];
};

export const CREATION_GUIDE_SOURCES = {
    fontra: {
        label: 'Fontra · README officiel',
        url: 'https://github.com/fontra/fontra/blob/main/README.md',
    },
    ufo: {
        label: 'Unified Font Object · spécification UFO 3',
        url: 'https://unifiedfontobject.org/versions/ufo3/',
    },
    glyphsSpacing: {
        label: 'Glyphs · Spacing',
        url: 'https://glyphsapp.com/learn/spacing',
    },
    glyphsExport: {
        label: 'Glyphs Handbook · Exporting Font Files',
        url: 'https://handbook.glyphsapp.com/export/',
    },
} as const;

export type CreationGuideSourceId = keyof typeof CREATION_GUIDE_SOURCES;

export const CREATION_GUIDE_STAGES: readonly CreationGuideStage[] = [
    { id: 'brief', room: 'specimen', sourceIds: [] },
    { id: 'charset', room: 'fonte', sourceIds: ['ufo'] },
    { id: 'proportions', room: 'anatomie', sourceIds: [] },
    { id: 'controlGlyphs', room: 'fonte', sourceIds: ['fontra'] },
    { id: 'spacing', room: 'approche', sourceIds: ['glyphsSpacing'] },
    { id: 'remainingGlyphs', room: 'fonte', sourceIds: ['fontra', 'ufo'] },
    { id: 'proof', room: 'epreuve', sourceIds: [] },
    { id: 'exportInstall', room: 'fonte', sourceIds: ['glyphsExport', 'ufo'] },
];

export const CREATION_GUIDE_ALL_COMPLETE_MASK = (1 << CREATION_GUIDE_STAGES.length) - 1;

export function resolveCreationGuideMode(value: unknown): CreationGuideMode {
    return value === 'editorial' ? 'editorial' : 'discovery';
}

export function resolveCreationGuideStage(value: unknown): CreationGuideStageId {
    return CREATION_GUIDE_STAGE_IDS.includes(value as CreationGuideStageId)
        ? (value as CreationGuideStageId)
        : 'brief';
}

export function resolveCreationGuideCompletionMask(value: unknown): number {
    if (typeof value !== 'number' || !Number.isInteger(value)) return 0;
    return Math.min(CREATION_GUIDE_ALL_COMPLETE_MASK, Math.max(0, value));
}

export function isCreationGuideStageComplete(mask: number, stageId: CreationGuideStageId) {
    const index = CREATION_GUIDE_STAGE_IDS.indexOf(stageId);
    return (resolveCreationGuideCompletionMask(mask) & (1 << index)) !== 0;
}

export function setCreationGuideStageComplete(
    mask: number,
    stageId: CreationGuideStageId,
    complete: boolean
) {
    const index = CREATION_GUIDE_STAGE_IDS.indexOf(stageId);
    const normalized = resolveCreationGuideCompletionMask(mask);
    return complete ? normalized | (1 << index) : normalized & ~(1 << index);
}

export type CreationGuideExport = {
    format: 'atelier-creation-guide-v1';
    createdAt: string;
    faceId: string;
    mode: CreationGuideMode;
    currentStage: CreationGuideStageId;
    stages: Array<{
        id: CreationGuideStageId;
        completed: boolean;
        observation: string;
        room: RoomId;
    }>;
    sources: Array<{ id: CreationGuideSourceId; url: string }>;
    completionIsSelfDeclared: true;
    includesFontFiles: false;
};

export function buildCreationGuideExport(input: {
    faceId: string;
    mode: CreationGuideMode;
    currentStage: CreationGuideStageId;
    completionMask: number;
    observations: Record<CreationGuideStageId, string>;
    createdAt?: string;
}): CreationGuideExport {
    return {
        format: 'atelier-creation-guide-v1',
        createdAt: input.createdAt ?? new Date().toISOString(),
        faceId: input.faceId,
        mode: input.mode,
        currentStage: input.currentStage,
        stages: CREATION_GUIDE_STAGES.map(stage => ({
            id: stage.id,
            completed: isCreationGuideStageComplete(input.completionMask, stage.id),
            observation: input.observations[stage.id],
            room: stage.room,
        })),
        sources: Object.entries(CREATION_GUIDE_SOURCES).map(([id, source]) => ({
            id: id as CreationGuideSourceId,
            url: source.url,
        })),
        completionIsSelfDeclared: true,
        includesFontFiles: false,
    };
}
