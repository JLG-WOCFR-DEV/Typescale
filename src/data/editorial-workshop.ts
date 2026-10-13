import type { ProjectSettings } from '../lib/project-workspace';

export type EditorialRoom = 'maquette' | 'livre' | 'edition';
export const EDITORIAL_ROOMS = ['maquette', 'livre', 'edition'] as const;
export function editorialProgress(settings: ProjectSettings): Record<EditorialRoom, boolean> {
    return {
        maquette: settings['editorial.guide.maquette.completed'] === true,
        livre: settings['editorial.guide.livre.completed'] === true,
        edition: settings['editorial.guide.edition.completed'] === true,
    };
}
export function editorialObservations(settings: ProjectSettings): Record<EditorialRoom, string> {
    const read = (room: EditorialRoom) => {
        const value = settings[`editorial.${room}.observation`];
        return typeof value === 'string' ? value : '';
    };
    return { maquette: read('maquette'), livre: read('livre'), edition: read('edition') };
}
export const EDITORIAL_LIMITS = {
    inner: [12, 40],
    outer: [12, 40],
    top: [12, 40],
    bottom: [12, 40],
    gutter: [4, 16],
    body: [10, 18],
    leading: [14, 28],
} as const;
export type EditorialNumber = keyof typeof EDITORIAL_LIMITS;
export type EditorialOptions = Record<EditorialNumber, number> & {
    format: 'a5' | 'a4';
    textLanguage: 'fr' | 'en';
    columns: 1 | 2;
    grid: boolean;
    justify: boolean;
    protection: boolean;
    chapterBreak: boolean;
    hierarchy: boolean;
    tabular: boolean;
};
export const EDITORIAL_DEFAULTS: EditorialOptions = {
    format: 'a5',
    textLanguage: 'fr',
    inner: 24,
    outer: 18,
    top: 22,
    bottom: 26,
    columns: 1,
    gutter: 8,
    body: 12,
    leading: 18,
    grid: true,
    justify: false,
    protection: true,
    chapterBreak: false,
    hierarchy: true,
    tabular: true,
};
export const MM_TO_PX = 96 / 25.4;
export const PT_TO_PX = 96 / 72;

export function editorialOptions(settings: ProjectSettings): EditorialOptions {
    const options = { ...EDITORIAL_DEFAULTS };
    for (const key of Object.keys(EDITORIAL_LIMITS) as EditorialNumber[]) {
        const value = settings[`editorial.${key}`];
        const [min, max] = EDITORIAL_LIMITS[key];
        if (typeof value === 'number' && Number.isFinite(value))
            options[key] = Math.max(min, Math.min(max, value));
    }
    options.leading = Math.max(options.body + 2, options.leading);
    if (settings['editorial.format'] === 'a4') options.format = 'a4';
    if (settings['editorial.textLanguage'] === 'en') options.textLanguage = 'en';
    if (settings['editorial.columns'] === 2) options.columns = 2;
    for (const key of [
        'grid',
        'justify',
        'protection',
        'chapterBreak',
        'hierarchy',
        'tabular',
    ] as const) {
        const value = settings[`editorial.${key}`];
        if (typeof value === 'boolean') options[key] = value;
    }
    return options;
}

export function editorialGeometry(options: EditorialOptions) {
    const [width, height] = options.format === 'a4' ? [210, 297] : [148, 210];
    const bodyWidth = width - options.inner - options.outer;
    const bodyHeight = height - options.top - options.bottom;
    const columnWidth = (bodyWidth - (options.columns - 1) * options.gutter) / options.columns;
    return {
        width,
        height,
        bodyWidth,
        bodyHeight,
        columnWidth,
        linesPerColumn: Math.floor((bodyHeight * MM_TO_PX) / (options.leading * PT_TO_PX)),
    };
}

// CSS columns supply the actual browser pagination, including widows/orphans.
// scrollWidth is rounded by the browser: tolerate at most one CSS pixel.
export function editorialPageCount(
    scrollWidth: number,
    columnWidth: number,
    gap: number,
    columns: number
) {
    if (!Number.isFinite(scrollWidth) || columnWidth <= 0 || columns < 1) return 1;
    const count = Math.max(1, Math.ceil((scrollWidth + gap - 1) / (columnWidth + gap)));
    return Math.ceil(count / columns);
}

export function editorialSpreads(pageCount: number) {
    const spreads: Array<Array<number | null>> = [[null, 1]];
    for (let page = 2; page <= pageCount; page += 2)
        spreads.push([page, page + 1 <= pageCount ? page + 1 : null]);
    return spreads;
}

export function editorialParagraphs(text: string) {
    return text
        .split(/\n\s*\n/)
        .map(paragraph => paragraph.trim())
        .filter(Boolean);
}

export function editorialPassages(text: string) {
    const occurrences = new Map<string, number>();
    return editorialParagraphs(text).map(paragraph => {
        let hash = 2_166_136_261;
        for (let offset = 0; offset < paragraph.length; offset++)
            hash = Math.imul(hash ^ paragraph.charCodeAt(offset), 16_777_619) >>> 0;
        const signature = `${hash.toString(16)}:${paragraph.length}`;
        const occurrence = occurrences.get(signature) ?? 0;
        occurrences.set(signature, occurrence + 1);
        return { id: `${signature}:${occurrence}`, text: paragraph };
    });
}

export function editorialProof(input: {
    room: EditorialRoom;
    faceId: string;
    renderedFamily: string;
    source: string;
    projectId: string;
    options: EditorialOptions;
    text: string;
    observation: string;
    pages: number | null;
    language: string;
    guide?: Record<EditorialRoom, boolean>;
    observations?: Record<EditorialRoom, string>;
}) {
    return {
        format: 'atelier-editorial-proof-v1',
        ...input,
        geometryMm: editorialGeometry(input.options),
        pagination: 'Browser CSS columns; no automatic hyphenation or print certification.',
        fontBinariesIncluded: false,
    } as const;
}
