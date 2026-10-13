import { FINE, FINE_SECABLE, INSEC, MOT, type SpaceId } from './fr-espace';

export type CompoLayerId = 'noms' | 'guillemets' | 'regles' | 'langues';

export const COMPO_LAYERS: {
    id: CompoLayerId;
    title: string;
    termEn: string;
}[] = [
    { id: 'noms', title: 'Noms', termEn: 'Spaces' },
    { id: 'guillemets', title: 'Guillemets', termEn: 'Quotes' },
    { id: 'regles', title: 'Règles', termEn: 'Rules' },
    { id: 'langues', title: 'Langues', termEn: 'Languages' },
];

export type LangId = 'fr' | 'en' | 'es' | 'it' | 'de';

export type LangLine = {
    id: LangId;
    title: string;
    termEn: string;
    /** Phrase composée, espaces Unicode réels. */
    line: string;
    quotes: string;
    punct: string;
    /** Signes que le clavier FR n’a pas, ou qu’on n’enseigne pas. */
    uniques: string;
    body: string;
};

export const LANGUES: LangLine[] = [
    {
        id: 'fr',
        title: 'Français',
        termEn: 'French',
        line: `«${FINE}C’est ça${FINE}»${INSEC}: 1${FINE}234${FINE}?`,
        quotes: '« »  ‹ ›',
        punct: 'Insécable avant : · fine avant ; ! ? et dans les chevrons',
        uniques: 'œ Œ É À ‹ ›',
        body: 'Chevrons pointant vers l’extérieur, fines à l’intérieur. Le deux-points tient (IN). Le ‹ › sert à la citation dans la citation. Œ n’est pas o+e.',
    },
    {
        id: 'en',
        title: 'Anglais',
        termEn: 'English',
        line: '“That’s it”: 1,234?',
        quotes: '“ ”  ‘ ’',
        punct: 'Rien avant : ; ! ? · virgule des milliers, point des décimales',
        uniques: '“ ” ‘ ’',
        body: 'Guillemets anglais “ ”. En anglais, la ponctuation haute se compose sans espace avant le signe. Ici, le tiret cadratin est composé sans espaces.',
    },
    {
        id: 'es',
        title: 'Espagnol',
        termEn: 'Spanish',
        line: `«¿Es eso?»: 1${FINE}234`,
        quotes: '« »  ¿ ¡',
        punct: '¿ et ¡ collés au mot · « » sans fine · rien avant : ?',
        uniques: '¿ ¡ á ñ',
        body: 'La RAE colle ¿ ¡ au mot : ¿Qué? Pas d’espace. Les chevrons, en Espagne, n’ont pas la fine française. En Amérique, on voit souvent “ ”.',
    },
    {
        id: 'it',
        title: 'Italien',
        termEn: 'Italian',
        line: '«È così»: 1.234? L’aquila.',
        quotes: '« »',
        punct: 'Rien avant : ; ! ? · caporali sans fine · l’apostrophe soude',
        uniques: 'È à ò ’',
        body: 'Caporali « » sans fine intérieure — les mêmes chevrons, pas le même blanc. Rien avant la ponctuation : l’espace à la française a existé au plomb, l’usage moderne l’a abandonnée. L’apostrophe soude l’article : l’aquila, un’ora.',
    },
    {
        id: 'de',
        title: 'Allemand',
        termEn: 'German',
        line: '„Das ist es“: 1.234?',
        quotes: '„ “  » «',
        punct: 'Rien avant : ; ! ? · point des milliers · ß',
        uniques: '„ “ » « ß Ä Ö Ü',
        body: 'Guillemets bas-haut „Text“ en allemand d’Allemagne. En Suisse, «Text» selon les directives fédérales ; certaines maisons emploient d’autres conventions. Pas d’espace avant la ponctuation.',
    },
];

export type MaisonId = 'in' | 'numerique';

export const MAISONS: { id: MaisonId; title: string; termEn: string }[] = [
    { id: 'in', title: 'Imprimerie nationale', termEn: 'IN' },
    { id: 'numerique', title: 'Maison numérique', termEn: 'Digital' },
];

export type QuoteKind = 'fr' | 'en' | 'machine';

export const QUOTES: {
    id: QuoteKind;
    title: string;
    termEn: string;
    sample: string;
    body: string;
}[] = [
    {
        id: 'fr',
        title: 'Chevrons',
        termEn: 'Guillemets',
        sample: `«${FINE}L’édition${FINE}»`,
        body: 'Guillemets français. Fine insécable après « et avant ». Ce n’est pas un chevron mathématique.',
    },
    {
        id: 'en',
        title: 'Anglais',
        termEn: 'English',
        sample: '“editing”',
        body: 'Doubles courbes. Usage anglais, ou citation dans une citation française (parfois). Pas la voix première d’un livre français.',
    },
    {
        id: 'machine',
        title: 'Machine',
        termEn: 'Dumb quotes',
        sample: '"editing"',
        body: 'Apostrophes droites du clavier. Une machine à écrire, pas une édition.',
    },
];

export type RuleId =
    | 'colon'
    | 'semi'
    | 'excl'
    | 'quest'
    | 'guillemets'
    | 'mille'
    | 'percent'
    | 'numero';

export type CompoRule = {
    id: RuleId;
    title: string;
    termEn: string;
    mark: string;
    in: SpaceId;
    numerique: SpaceId;
    note: string;
};

export const RULES: CompoRule[] = [
    {
        id: 'colon',
        title: 'Deux-points',
        termEn: 'Colon',
        mark: ':',
        in: 'insec',
        numerique: 'fine',
        note: 'L’IN met une insécable pleine. Beaucoup de maisons numériques mettent une fine. Les deux sont insécables.',
    },
    {
        id: 'semi',
        title: 'Point-virgule',
        termEn: 'Semicolon',
        mark: ';',
        in: 'fine',
        numerique: 'fine',
        note: 'Fine insécable. Pas d’espace mot, pas rien.',
    },
    {
        id: 'excl',
        title: 'Exclamation',
        termEn: 'Exclamation',
        mark: '!',
        in: 'fine',
        numerique: 'fine',
        note: 'Fine insécable. « Non ! » ne se coupe pas.',
    },
    {
        id: 'quest',
        title: 'Interrogation',
        termEn: 'Question',
        mark: '?',
        in: 'fine',
        numerique: 'fine',
        note: 'Fine insécable. Même sort que le point d’exclamation.',
    },
    {
        id: 'guillemets',
        title: 'Guillemets',
        termEn: 'Guillemets',
        mark: '« »',
        in: 'fine',
        numerique: 'fine',
        note: 'Fine après « et avant ». Le texte intérieur justifie ; les fines tiennent les chevrons.',
    },
    {
        id: 'mille',
        title: 'Milliers',
        termEn: 'Thousands',
        mark: '1 234',
        in: 'fine',
        numerique: 'fine',
        note: 'Fine (ou insécable) entre les classes en composition française. Le point s’emploie notamment en allemand, pas en anglais.',
    },
    {
        id: 'percent',
        title: 'Pour cent',
        termEn: 'Percent',
        mark: '%',
        in: 'fine',
        numerique: 'fine',
        note: 'Fine avant %. 50 % ne se coupe pas.',
    },
    {
        id: 'numero',
        title: 'Numéro',
        termEn: 'No.',
        mark: 'n°',
        in: 'fine',
        numerique: 'fine',
        note: 'n° 12 : fine dans n° si on décompose, insécable avant le chiffre.',
    },
];

/** Source HTML : blancs et guillemets en entités. Les lettres restent en UTF-8. */
export function toHtmlSource(text: string): string {
    const pairs: [string, string][] = [
        ['&', '&amp;'],
        ['«', '&laquo;'],
        ['»', '&raquo;'],
        ['‹', '&lsaquo;'],
        ['›', '&rsaquo;'],
        ['“', '&ldquo;'],
        ['”', '&rdquo;'],
        ['‘', '&lsquo;'],
        ['’', '&rsquo;'],
        ['„', '&bdquo;'],
        ['¿', '&iquest;'],
        ['¡', '&iexcl;'],
        ['ß', '&szlig;'],
        ['"', '&quot;'],
        [FINE, '&#8239;'],
        [INSEC, '&nbsp;'],
        [FINE_SECABLE, '&thinsp;'],
    ];
    let out = text;
    for (const [ch, ent] of pairs) out = out.split(ch).join(ent);
    return `<p>${out}</p>`;
}

export function spaceChar(id: SpaceId): string {
    if (id === 'insec') return INSEC;
    if (id === 'fine') return FINE;
    if (id === 'fine-secable') return FINE_SECABLE;
    return MOT;
}

export function applyRule(rule: CompoRule, maison: MaisonId): string {
    const sp = spaceChar(maison === 'in' ? rule.in : rule.numerique);
    if (rule.id === 'guillemets') return `«${sp}texte${sp}»`;
    if (rule.id === 'mille') return `1${sp}234`;
    if (rule.id === 'percent') return `50${sp}%`;
    if (rule.id === 'numero') return `n°${sp}12`;
    return `Note${sp}${rule.mark}`;
}

/** Phrase de la couche Noms : les quatre blancs, sans maison. */
export function phraseNoms(): string {
    return `Le${MOT}mot tient${INSEC}: «${FINE}Paris${FINE}» 12${FINE_SECABLE}pt`;
}

export function phraseGuillemets(): string {
    return `«${FINE}L’œil attend l’espace fine${FINE}»`;
}

export type Run = { kind: 'text'; text: string } | { kind: SpaceId; char: string };

export function tokenize(s: string): Run[] {
    const out: Run[] = [];
    let buf = '';
    const flush = () => {
        if (buf) {
            out.push({ kind: 'text', text: buf });
            buf = '';
        }
    };
    const pushSpace = (kind: SpaceId, char: string) => {
        flush();
        out.push({ kind, char });
    };
    for (const ch of s) {
        if (ch === MOT) pushSpace('mot', ch);
        else if (ch === INSEC) pushSpace('insec', ch);
        else if (ch === FINE) pushSpace('fine', ch);
        else if (ch === FINE_SECABLE) pushSpace('fine-secable', ch);
        else buf += ch;
    }
    flush();
    return out;
}
