export type TextCodePoint = {
    char: string;
    label: string;
    hex: string;
};

export type TextGrapheme = {
    segment: string;
    codePoints: TextCodePoint[];
};

export type TextRun = {
    text: string;
    script: TextScript;
    direction: 'ltr' | 'rtl';
};

export type TextScript =
    | 'latin'
    | 'arabic'
    | 'hebrew'
    | 'devanagari'
    | 'han'
    | 'hiragana'
    | 'katakana'
    | 'common';

export type TextPipeline = {
    input: string;
    nfc: string;
    nfd: string;
    codePoints: TextCodePoint[];
    graphemes: TextGrapheme[];
    runs: TextRun[];
    segmentation: 'intl-segmenter' | 'code-point-fallback';
};

const SCRIPT_MATCHERS: readonly [TextScript, RegExp][] = [
    ['latin', /\p{Script=Latin}/u],
    ['arabic', /\p{Script=Arabic}/u],
    ['hebrew', /\p{Script=Hebrew}/u],
    ['devanagari', /\p{Script=Devanagari}/u],
    ['han', /\p{Script=Han}/u],
    ['hiragana', /\p{Script=Hiragana}/u],
    ['katakana', /\p{Script=Katakana}/u],
];

export function codePointsOf(text: string): TextCodePoint[] {
    return Array.from(text, char => {
        const value = char.codePointAt(0)!;
        return {
            char,
            label: visibleCharacter(char),
            hex: `U+${value.toString(16).toUpperCase().padStart(4, '0')}`,
        };
    });
}

export function analyzeText(text: string, locale = 'fr'): TextPipeline {
    const input = Array.from(text).slice(0, 120).join('');
    const nfc = input.normalize('NFC');
    const nfd = input.normalize('NFD');
    const { segments, method } = segmentGraphemes(input, locale);

    return {
        input,
        nfc,
        nfd,
        codePoints: codePointsOf(input),
        graphemes: segments.map(segment => ({
            segment,
            codePoints: codePointsOf(segment),
        })),
        runs: scriptRuns(input),
        segmentation: method,
    };
}

function segmentGraphemes(
    text: string,
    locale: string
): { segments: string[]; method: TextPipeline['segmentation'] } {
    if (typeof Intl.Segmenter === 'undefined') {
        return { segments: Array.from(text), method: 'code-point-fallback' };
    }
    const segmenter = new Intl.Segmenter(locale, { granularity: 'grapheme' });
    return {
        segments: Array.from(segmenter.segment(text), part => part.segment),
        method: 'intl-segmenter',
    };
}

function scriptRuns(text: string): TextRun[] {
    const runs: TextRun[] = [];
    let strongScript: TextScript = 'common';

    for (const char of text) {
        const rawScript = scriptOf(char);
        const detected: TextScript =
            rawScript === 'common' && /\p{M}/u.test(char) ? strongScript : rawScript;
        if (detected !== 'common') strongScript = detected;
        const script = detected;
        const direction = script === 'arabic' || script === 'hebrew' ? 'rtl' : 'ltr';
        const previous = runs.at(-1);
        if (previous && previous.script === script && previous.direction === direction) {
            previous.text += char;
        } else {
            runs.push({ text: char, script, direction });
        }
    }

    return runs;
}

function scriptOf(char: string): TextScript {
    for (const [script, matcher] of SCRIPT_MATCHERS) {
        if (matcher.test(char)) return script;
    }
    return 'common';
}

function visibleCharacter(char: string): string {
    if (char === ' ') return '␠';
    if (char === '\n') return '↵';
    if (char === '\t') return '⇥';
    if (/\p{C}/u.test(char)) return '◌';
    if (/\p{M}/u.test(char)) return `◌${char}`;
    return char;
}
