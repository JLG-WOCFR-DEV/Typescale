export type EncodingCodePoint = {
    char: string;
    value: number;
    hex: string;
};

export type EncodingSnapshot = {
    text: string;
    utf8: number[];
    utf16: number[];
    codePoints: EncodingCodePoint[];
};

const hex = (value: number, width: number) => value.toString(16).toUpperCase().padStart(width, '0');

export function inspectEncoding(text: string): EncodingSnapshot {
    const utf16 = Array.from({ length: text.length }, (_, index) => text.charCodeAt(index));
    const codePoints = Array.from(text, char => {
        const value = char.codePointAt(0)!;
        return {
            char,
            value,
            hex: `U+${hex(value, 4)}`,
        };
    });
    return {
        text,
        utf8: [...new TextEncoder().encode(text)],
        utf16,
        codePoints,
    };
}

export function formatUtf8(bytes: readonly number[]) {
    return bytes.map(value => hex(value, 2)).join(' ');
}

export function formatUtf16(units: readonly number[]) {
    return units.map(value => hex(value, 4)).join(' ');
}
