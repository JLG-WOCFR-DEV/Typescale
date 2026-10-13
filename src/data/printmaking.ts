import type { ProjectSettings, ProjectSetting } from '../lib/project-workspace';

export const PRINT_MODES = ['mono', 'spot', 'cmyk', 'rich'] as const;
export type PrintMode = (typeof PRINT_MODES)[number];
export const PRINT_PASSES = ['combined', 'base', 'reprint'] as const;
export const PREPRESS_CHECKS = ['paper', 'inks', 'overprint', 'fonts', 'fold', 'proof'] as const;
export const PRINT_PROCESSES = ['letterpress', 'offset', 'digital', 'screen', 'riso'] as const;
export const REPRINT_TEXT_LIMIT = 60;

export type PrintOptions = {
    mode: PrintMode;
    overprint: boolean;
    shift: number;
    tone: number;
    pitch: number;
    pass: (typeof PRINT_PASSES)[number];
    reprintText: string;
    sheets: number;
};

export function printOptions(settings: ProjectSettings, defaultReprint: string): PrintOptions {
    const stored = (key: string) => settings[`printmaking.${key}`];
    function number(key: string, fallback: number, min: number, max: number) {
        const value = stored(key);
        return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max
            ? value
            : fallback;
    }
    const mode = stored('mode');
    const pass = stored('pass');
    const text = stored('reprintText');
    const sheets = stored('sheets');
    return {
        mode: PRINT_MODES.find(value => value === mode) ?? 'spot',
        overprint: typeof stored('overprint') === 'boolean' ? stored('overprint') === true : true,
        shift: number('shift', 0, -2, 2),
        tone: number('tone', 50, 0, 100),
        pitch: number('pitch', 8, 4, 20),
        pass: PRINT_PASSES.find(value => value === pass) ?? 'combined',
        reprintText:
            typeof text === 'string' && text.length <= REPRINT_TEXT_LIMIT ? text : defaultReprint,
        sheets: sheets === 1 || sheets === 2 || sheets === 3 ? sheets : 2,
    };
}

export function validPrintSetting(key: string, value: ProjectSetting): boolean {
    if (key === 'mode') return PRINT_MODES.some(mode => mode === value);
    if (key === 'pass') return PRINT_PASSES.some(pass => pass === value);
    if (key === 'overprint' || PREPRESS_CHECKS.some(check => key === `check.${check}`))
        return typeof value === 'boolean';
    if (key === 'reprintText')
        return typeof value === 'string' && value.length <= REPRINT_TEXT_LIMIT;
    if (key === 'observation') return typeof value === 'string';
    if (key === 'sheets') return value === 1 || value === 2 || value === 3;
    const ranges: Record<string, [number, number]> = {
        shift: [-2, 2],
        tone: [0, 100],
        pitch: [4, 20],
    };
    const range = ranges[key];
    return (
        !!range &&
        typeof value === 'number' &&
        Number.isFinite(value) &&
        value >= range[0] &&
        value <= range[1]
    );
}

export type InkPlate = {
    id: 'k' | 'blue' | 'red' | 'c' | 'm' | 'y';
    color: string;
    title: number;
    background: number;
    figure: number;
    body: boolean;
};
export function inkPlates(mode: PrintMode): InkPlate[] {
    const plate = (
        id: InkPlate['id'],
        color: string,
        title = 0,
        background = 0,
        figure = 0,
        body = false
    ): InkPlate => ({ id, color, title, background, figure, body });
    if (mode === 'mono') return [plate('k', '#111111', 1, 1, 0, true)];
    if (mode === 'spot')
        return [plate('blue', '#176899', 0, 1, 0, true), plate('red', '#c94435', 1)];
    if (mode === 'rich')
        return [
            plate('c', '#00a6c8', 0.5),
            plate('m', '#c32678', 0.3),
            plate('y', '#f5d52a', 0.3),
            plate('k', '#111111', 1, 1, 0, true),
        ];
    return [
        plate('c', '#00a6c8', 0, 1),
        plate('m', '#c32678', 1),
        plate('y', '#f5d52a', 0, 0, 1),
        plate('k', '#111111', 0, 0, 0, true),
    ];
}

// Area of a circular AM dot clipped by its square cell. Above 78.5%, neighbouring
// dots overlap; a full tone must fill the cell rather than stop at pi/4 coverage.
export function halftoneRadius(tone: number, pitch: number): number {
    const target = Math.max(0, Math.min(1, tone / 100));
    let low = 0;
    let high = Math.SQRT1_2;
    for (let i = 0; i < 36; i++) {
        const r = (low + high) / 2;
        const area =
            r <= 0.5
                ? Math.PI * r * r
                : Math.PI * r * r -
                  4 * (r * r * Math.acos(0.5 / r) - 0.5 * Math.sqrt(r * r - 0.25));
        if (area < target) low = r;
        else high = r;
    }
    return ((low + high) / 2) * pitch;
}

export function bookletSheets(sheets: number) {
    const count = sheets === 1 || sheets === 2 || sheets === 3 ? sheets : 2;
    const pages = count * 4;
    return Array.from({ length: count }, (_, index) => ({
        sheet: index + 1,
        front: [pages - index * 2, index * 2 + 1],
        back: [index * 2 + 2, pages - index * 2 - 1],
    }));
}

export const PRINT_SOURCES = {
    processes: {
        label: 'V&A · What is print?',
        url: 'https://www.vam.ac.uk/articles/what-is-print',
    },
    offset: {
        label: 'IS&T · How a Printing Press Works',
        url: 'https://www.imaging.org/IST/IST/Resources/Tutorials/Printing_Press.aspx',
    },
    overprint: {
        label: 'Adobe · Surimpression',
        url: 'https://helpx.adobe.com/fr/indesign/desktop/print/color-output-and-separations/about-overprinting.html',
    },
    separations: {
        label: 'Adobe · Séparations et couverture d’encre',
        url: 'https://helpx.adobe.com/fr/indesign/desktop/print/color-output-and-separations/preview-color-separations-and-ink-coverage.html',
    },
    reprint: { label: 'CNRTL · Repiquage', url: 'https://www.cnrtl.fr/definition/repiquage' },
    riso: {
        label: 'RISO · Digital Duplicating Technology',
        url: 'https://www.riso.co.jp/english/tech_portal/dd.html',
    },
    bleed: {
        label: 'Adobe · Fond perdu',
        url: 'https://www.adobe.com/fr/learn/indesign/web/set-print-bleed',
    },
    fold: {
        label: 'Adobe · Booklet imposition',
        url: 'https://helpx.adobe.com/indesign/desktop/print/print-booklets/impose-documents-for-booklet-printing.html',
    },
} as const;
