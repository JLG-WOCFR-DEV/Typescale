import { sampleCommands, splitContours, type Pt } from './path-geom';
import { parsePathD } from './svg-path';

export const DUCTUS_SERIES = {
    lower: 'abcdefghijklmnopqrstuvwxyz',
    upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    digits: '0123456789',
    accents: 'àâäæçéèêëîïôöœùûüÿÀÂÄÆÇÉÈÊËÎÏÔÖŒÙÛÜŸ',
    punctuation: '.,;:!?…«»’\'“”"()[]–—-',
} as const;

export type DuctusTool = 'even' | 'nib' | 'pointed';
export type DuctusSeries = keyof typeof DUCTUS_SERIES;

// Original centre-line drawings. Each M starts a new pen stroke. The shared
// sheet uses y=20 for cap height, y=45 for x-height and y=100 for the baseline.
const oval = 'M64 50 C52 38 25 44 23 70 C20 92 30 103 43 101 C60 99 69 76 64 50';
const capitalOval =
    'M55 20 C31 13 16 38 16 66 C16 91 28 103 44 102 C69 102 81 79 81 51 C81 29 69 18 55 20';
const dot = 'M45 96 L45 100';
const openQuote = 'M49 21 Q38 30 42 39 L46 38';
const closeQuote = 'M43 21 Q52 25 41 39';
const comma = 'M45 95 Q52 103 37 115';
const skeletons: Readonly<Record<string, string>> = {
    a: oval + ' M65 46 L65 99 Q67 103 72 98',
    b: 'M24 20 L24 99 M24 70 C31 40 69 31 68 65 C68 89 50 110 24 98',
    c: 'M67 51 C59 37 31 43 23 69 C15 93 32 113 64 94',
    d: oval + ' M68 18 L65 99 Q67 103 72 98',
    e: 'M23 74 C47 74 71 61 62 49 C52 35 29 48 23 69 C15 101 39 112 66 91',
    f: 'M65 24 C49 10 35 25 35 48 L35 101 M21 51 L58 51',
    g: oval + ' M65 46 L65 99 C65 128 43 137 28 117',
    h: 'M24 19 L24 100 M24 73 C32 45 65 32 65 60 L65 100',
    i: 'M44 46 L44 96 Q45 104 51 98 M45 27 L45 29',
    j: 'M52 46 L52 103 Q51 136 28 123 M53 27 L53 29',
    k: 'M25 19 L25 100 M65 45 L27 77 M43 64 L69 100',
    l: 'M41 19 L41 91 Q41 106 55 98',
    m: 'M12 46 L12 100 M12 70 C25 39 43 37 43 60 L43 100 M43 70 C55 40 76 36 76 60 L76 100',
    n: 'M23 46 L23 100 M23 72 C33 44 65 31 65 60 L65 100',
    o: oval,
    p: 'M24 46 L24 128 M24 70 C33 39 67 35 68 63 C69 92 47 109 25 98',
    q: oval + ' M65 46 L65 128',
    r: 'M28 46 L28 100 M28 72 C40 41 56 38 66 50',
    s: 'M64 50 C48 34 22 47 30 64 C36 76 64 76 64 88 C64 104 39 108 24 96',
    t: 'M39 29 L39 86 Q38 111 62 96 M23 51 L62 51',
    u: 'M23 46 L23 84 C23 108 46 107 65 77 M65 46 L65 100',
    v: 'M19 45 L43 100 M43 100 L69 45',
    w: 'M12 45 L28 100 L46 56 M46 56 L60 100 L82 45',
    x: 'M20 45 L66 100 M65 45 L21 100',
    y: 'M18 45 L43 98 M68 45 L40 107 Q29 134 17 125',
    z: 'M22 47 L66 47 L22 98 L69 98',
    A: 'M12 100 L46 19 M46 19 L80 100 M25 70 L66 70',
    B: 'M23 20 L23 100 M23 21 C84 9 78 60 24 59 M24 59 C91 48 87 111 23 99',
    C: 'M77 31 C59 10 25 17 17 48 C7 89 38 119 75 90',
    D: 'M22 20 L22 100 M22 20 C98 9 100 110 22 100',
    E: 'M73 21 L22 21 L22 100 L74 100 M22 58 L62 58',
    F: 'M22 21 L22 100 M22 21 L75 21 M22 58 L60 58',
    G: 'M76 30 C51 5 17 21 16 62 C15 95 41 113 74 93 L74 66 L52 66',
    H: 'M21 20 L21 100 M75 20 L75 100 M21 60 L75 60',
    I: 'M47 20 L47 100 M29 20 L66 20 M29 100 L66 100',
    J: 'M65 19 L65 73 C65 104 32 114 20 86',
    K: 'M22 19 L22 100 M76 19 L23 70 M43 51 L79 100',
    L: 'M24 20 L24 100 L77 100',
    M: 'M11 100 L11 20 M11 20 L45 76 L80 20 M80 20 L80 100',
    N: 'M20 100 L20 20 M20 20 L76 100 M76 100 L76 20',
    O: capitalOval,
    P: 'M23 20 L23 100 M23 20 C92 9 88 71 23 62',
    Q: capitalOval + ' M54 83 Q71 106 87 111',
    R: 'M23 20 L23 100 M23 20 C92 9 88 71 23 62 M46 63 L78 100',
    S: 'M72 28 C46 8 17 24 25 46 C32 64 70 63 73 81 C78 103 42 112 19 94',
    T: 'M11 21 L82 21 M47 21 L47 100',
    U: 'M19 20 L19 76 C19 113 74 112 74 76 M74 20 L74 76',
    V: 'M12 20 L46 100 M46 100 L81 20',
    W: 'M7 20 L25 100 L46 39 M46 39 L64 100 L87 20',
    X: 'M16 20 L77 100 M77 20 L15 100',
    Y: 'M11 20 L47 61 M80 20 L47 61 L47 100',
    Z: 'M16 21 L76 21 L15 100 L80 100',
    '0': 'M49 20 C30 16 20 43 20 68 C20 96 31 104 46 102 C68 100 75 63 70 40 Q66 19 49 20',
    '1': 'M25 36 Q40 32 50 19 L50 100 M29 100 L70 100',
    '2': 'M20 36 C34 8 76 17 70 45 C67 62 44 76 20 99 L74 99',
    '3': 'M22 29 C55 9 83 27 65 48 Q55 59 36 59 M36 59 C80 48 86 90 59 100 Q38 108 20 93',
    '4': 'M59 19 L16 75 L77 75 M59 19 L59 101',
    '5': 'M70 21 L30 21 L25 58 C52 45 77 60 70 83 C65 103 39 110 20 94',
    '6': 'M65 21 C37 12 17 50 19 76 C20 107 60 112 69 86 C77 60 49 43 21 71',
    '7': 'M18 21 L75 21 L36 100',
    '8': 'M47 57 C14 45 25 19 46 19 C75 19 80 43 47 57 C7 74 20 103 47 102 C77 102 84 74 47 57',
    '9': 'M68 54 C72 19 45 12 29 25 C8 44 24 75 46 70 Q60 68 68 54 C66 79 55 107 30 100',
    æ: 'M10 55 C29 36 47 43 46 59 L46 86 C46 106 22 107 13 96 C0 80 22 71 46 68 M46 74 C66 74 87 61 80 49 C68 35 47 49 46 72 C42 103 64 110 83 92',
    œ: 'M47 52 C33 34 10 48 9 72 C5 108 42 113 48 81 Q51 63 47 52 M49 74 C69 74 86 61 81 50 C69 36 50 46 48 72 C45 105 68 109 83 92',
    Æ: 'M7 100 L48 20 M48 20 L48 100 M21 72 L48 72 M48 20 L83 20 M48 58 L77 58 M48 100 L86 100',
    Œ: 'M50 21 C24 12 6 37 7 66 C8 94 26 107 50 99 M50 20 L50 100 M50 20 L86 20 M50 58 L77 58 M50 100 L86 100',
    '.': dot,
    ',': comma,
    ':': 'M45 55 L45 59 ' + dot,
    ';': 'M45 55 L45 59 ' + comma,
    '!': 'M46 23 L45 78 ' + dot,
    '?': 'M25 35 C34 11 71 17 66 43 C63 58 44 61 45 79 ' + dot,
    '…': 'M18 96 L18 100 ' + dot + ' M72 96 L72 100',
    '«': 'M42 51 L19 71 L42 91 M68 51 L45 71 L68 91',
    '»': 'M20 51 L43 71 L20 91 M46 51 L69 71 L46 91',
    '’': closeQuote,
    "'": 'M45 20 L44 40',
    '"': 'M36 20 L35 40 M55 20 L54 40',
    '“': openQuote + ' M65 21 Q54 30 58 39 L62 38',
    '”': closeQuote + ' M59 21 Q68 25 57 39',
    '(': 'M59 12 C27 36 25 91 59 117',
    ')': 'M33 12 C65 36 67 91 33 117',
    '[': 'M59 14 L36 14 L36 114 L59 114',
    ']': 'M34 14 L57 14 L57 114 L34 114',
    '–': 'M23 70 L68 70',
    '—': 'M7 70 L85 70',
    '-': 'M33 70 L59 70',
};

// Accent coordinates are relative to the left side of the base letter, with
// the base cap or x-height at y=0. The cedilla attaches to the baseline.
const accents: Readonly<Record<string, string>> = {
    '\u0300': 'M33 -19 L48 -6',
    '\u0301': 'M58 -19 L43 -6',
    '\u0302': 'M31 -6 L45 -19 L60 -6',
    '\u0308': 'M34 -12 L34 -10 M56 -12 L56 -10',
    '\u0327': 'M43 0 L38 8 C60 7 52 26 34 21',
};

function readStrokes(d: string): Pt[][] {
    return splitContours(parsePathD(d)).map(commands => sampleCommands(commands, 14));
}

export function ductusStrokes(character: string, tool: DuctusTool): Pt[][] {
    const direct = skeletons[character];
    let strokes: Pt[][];
    if (direct) {
        strokes = readStrokes(direct);
    } else {
        const [base, mark] = Array.from(character.normalize('NFD'));
        if (!base || !mark || !skeletons[base] || !accents[mark]) return [];
        strokes = readStrokes(skeletons[base]);
        if (base === 'i') strokes.pop();
        const originY = mark === '\u0327' ? 100 : base === base.toUpperCase() ? 20 : 45;
        strokes.push(
            ...readStrokes(accents[mark]).map(stroke =>
                stroke.map(p => ({ x: p.x, y: p.y + originY }))
            )
        );
    }
    const slope = tool === 'pointed' ? 0.19 : 0;
    return strokes.map(stroke => stroke.map(p => ({ x: p.x + slope * (100 - p.y), y: p.y })));
}
