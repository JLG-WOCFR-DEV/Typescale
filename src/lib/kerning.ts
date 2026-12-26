export type KerningMaster = 'regular' | 'bold';

export type KerningPairEntry = {
    left: string;
    right: string;
    /** Signed adjustment in font units (unitsPerEm). Non-zero when stored. */
    value: number;
    /** Optional pedagogical justification for the pair adjustment. */
    note?: string;
    /** Course face from which an exercise trial value originated, if transferred. */
    sourceFaceId?: string;
    /** True when transferred from another face or exercise until re-verified on personal glyphs. */
    needsReview?: boolean;
};

export type ProjectKerning = {
    regular: KerningPairEntry[];
    bold: KerningPairEntry[];
};

export const MAX_KERNING_PAIRS_PER_MASTER = 512;
export const MAX_KERNING_VALUE = 2_000;
const MAX_KERNING_NOTE_LENGTH = 200;

export function emptyProjectKerning(): ProjectKerning {
    return { regular: [], bold: [] };
}

export function isSingleGlyphChar(value: unknown): value is string {
    return typeof value === 'string' && Array.from(value).length === 1;
}

export function isKerningPairEntry(value: unknown): value is KerningPairEntry {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
    const entry = value as Partial<KerningPairEntry>;
    return (
        isSingleGlyphChar(entry.left) &&
        isSingleGlyphChar(entry.right) &&
        typeof entry.value === 'number' &&
        Number.isFinite(entry.value) &&
        Number.isInteger(entry.value) &&
        entry.value !== 0 &&
        Math.abs(entry.value) <= MAX_KERNING_VALUE &&
        (entry.note === undefined ||
            (typeof entry.note === 'string' && entry.note.length <= MAX_KERNING_NOTE_LENGTH)) &&
        (entry.sourceFaceId === undefined ||
            (typeof entry.sourceFaceId === 'string' && entry.sourceFaceId.length <= 100)) &&
        (entry.needsReview === undefined || typeof entry.needsReview === 'boolean')
    );
}

export function isProjectKerning(value: unknown): value is ProjectKerning {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
    const k = value as Partial<ProjectKerning>;
    return (
        Array.isArray(k.regular) &&
        k.regular.length <= MAX_KERNING_PAIRS_PER_MASTER &&
        k.regular.every(isKerningPairEntry) &&
        Array.isArray(k.bold) &&
        k.bold.length <= MAX_KERNING_PAIRS_PER_MASTER &&
        k.bold.every(isKerningPairEntry)
    );
}

function cloneEntry(entry: KerningPairEntry): KerningPairEntry {
    return {
        left: entry.left,
        right: entry.right,
        value: entry.value,
        ...(entry.note ? { note: entry.note } : {}),
        ...(entry.sourceFaceId ? { sourceFaceId: entry.sourceFaceId } : {}),
        ...(entry.needsReview ? { needsReview: true } : {}),
    };
}

export function normalizeKerningList(entries: readonly KerningPairEntry[]): KerningPairEntry[] {
    const byPair = new Map<string, KerningPairEntry>();
    for (const raw of entries) {
        if (!isSingleGlyphChar(raw.left) || !isSingleGlyphChar(raw.right)) continue;
        if (typeof raw.value !== 'number' || !Number.isFinite(raw.value)) continue;
        const value = Math.max(
            -MAX_KERNING_VALUE,
            Math.min(MAX_KERNING_VALUE, Math.round(raw.value))
        );
        const key = `${raw.left}\u0000${raw.right}`;
        if (value === 0) {
            byPair.delete(key);
            continue;
        }
        const note = raw.note?.trim().slice(0, MAX_KERNING_NOTE_LENGTH);
        byPair.set(key, {
            left: raw.left,
            right: raw.right,
            value,
            ...(note ? { note } : {}),
            ...(raw.sourceFaceId ? { sourceFaceId: raw.sourceFaceId.slice(0, 100) } : {}),
            ...(raw.needsReview ? { needsReview: true } : {}),
        });
    }
    return [...byPair.values()]
        .sort((a, b) => a.left.localeCompare(b.left) || a.right.localeCompare(b.right))
        .slice(0, MAX_KERNING_PAIRS_PER_MASTER);
}

export function cloneProjectKerning(kerning?: ProjectKerning | null): ProjectKerning {
    if (!kerning) return emptyProjectKerning();
    return {
        regular: kerning.regular.map(cloneEntry),
        bold: kerning.bold.map(cloneEntry),
    };
}

export function normalizeProjectKerning(kerning?: ProjectKerning | null): ProjectKerning {
    if (!kerning) return emptyProjectKerning();
    return {
        regular: normalizeKerningList(kerning.regular),
        bold: normalizeKerningList(kerning.bold),
    };
}

/**
 * Convert an exercise adjustment in thousandths of an em (‰ em) into integer font units.
 */
export function practiceToFontUnits(milliEm: number, unitsPerEm: number): number {
    if (!Number.isFinite(milliEm) || !Number.isFinite(unitsPerEm) || unitsPerEm <= 0) return 0;
    const raw = Math.round((milliEm / 1000) * unitsPerEm);
    return Math.max(-MAX_KERNING_VALUE, Math.min(MAX_KERNING_VALUE, raw));
}

export function upsertKerningPair(
    kerning: ProjectKerning | undefined,
    master: KerningMaster,
    entry: KerningPairEntry
): ProjectKerning {
    const base = cloneProjectKerning(kerning);
    const rounded = Math.max(
        -MAX_KERNING_VALUE,
        Math.min(MAX_KERNING_VALUE, Math.round(entry.value))
    );
    const filtered = base[master].filter(
        item => !(item.left === entry.left && item.right === entry.right)
    );
    const nextList =
        rounded === 0
            ? filtered
            : normalizeKerningList([...filtered, { ...entry, value: rounded }]);
    return {
        ...base,
        [master]: nextList,
    };
}

export function removeKerningPair(
    kerning: ProjectKerning | undefined,
    master: KerningMaster,
    left: string,
    right: string
): ProjectKerning {
    const base = cloneProjectKerning(kerning);
    return {
        ...base,
        [master]: base[master].filter(item => !(item.left === left && item.right === right)),
    };
}

/**
 * Strict ordered lookup: (A, V) never matches (V, A).
 */
export function findKerningValue(
    pairs: readonly KerningPairEntry[],
    left: string,
    right: string
): number {
    return pairs.find(item => item.left === left && item.right === right)?.value ?? 0;
}

export function hasAnyKerningPairs(kerning?: ProjectKerning | null): boolean {
    return Boolean(kerning && (kerning.regular.length > 0 || kerning.bold.length > 0));
}
