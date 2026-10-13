export type CodePointRange = {
    first: number;
    last: number;
};

export function codePointRanges(codePoints: readonly number[]): CodePointRange[] {
    const sorted = [...new Set(codePoints)].filter(Number.isInteger).sort((a, b) => a - b);
    const ranges: CodePointRange[] = [];
    for (const codePoint of sorted) {
        const current = ranges.at(-1);
        if (current && codePoint === current.last + 1) current.last = codePoint;
        else ranges.push({ first: codePoint, last: codePoint });
    }
    return ranges;
}

export function formatCodePoint(codePoint: number): string {
    return `U+${codePoint.toString(16).toUpperCase().padStart(4, '0')}`;
}

export function formatCodePointRange(range: CodePointRange): string {
    const first = formatCodePoint(range.first);
    return range.first === range.last ? first : `${first}–${formatCodePoint(range.last)}`;
}

export function nominalCoverage(text: string, codePoints: readonly number[]) {
    const available = new Set(codePoints);
    const requested = [...new Set([...text].map(char => char.codePointAt(0)!))];
    return {
        mapped: requested.filter(codePoint => available.has(codePoint)),
        missing: requested.filter(codePoint => !available.has(codePoint)),
    };
}
