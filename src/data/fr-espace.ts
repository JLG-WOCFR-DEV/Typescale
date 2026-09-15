/** Espace mot (justifiante, sécable). */
export const MOT = ' ';
/** Espace insécable — U+00A0. Même chasse que le mot, dans la plupart des fontes. */
export const INSEC = '\u00A0';
/** Espace fine insécable — U+202F NARROW NO-BREAK SPACE. */
export const FINE = '\u202F';
/** Espace fine sécable — U+2009. À ne pas mettre avant la ponctuation. */
export const FINE_SECABLE = '\u2009';

export type SpaceId = 'mot' | 'insec' | 'fine' | 'fine-secable';

export const SPACES: {
    id: SpaceId;
    char: string;
    hex: string;
    html: string;
    title: string;
    termEn: string;
    wrap: string;
    body: string;
}[] = [
    {
        id: 'mot',
        char: MOT,
        hex: 'U+0020',
        html: ' ',
        title: 'Espace mot',
        termEn: 'Word space',
        wrap: 'Sécable',
        body: 'C’est l’espace qui justifie. Le navigateur, InDesign, le plomb : elle peut passer à la ligne. On ne la met pas avant : ; ! ?',
    },
    {
        id: 'insec',
        char: INSEC,
        hex: 'U+00A0',
        html: '&nbsp;',
        title: 'Espace insécable',
        termEn: 'No-break',
        wrap: 'Insécable',
        body: 'Même chasse que l’espace mot, mais elle ne coupe pas. Imprimerie nationale : avant le deux-points.',
    },
    {
        id: 'fine',
        char: FINE,
        hex: 'U+202F',
        html: '&#8239;',
        title: 'Fine insécable',
        termEn: 'Narrow no-break',
        wrap: 'Insécable',
        body: 'Plus étroite, ne coupe pas. Avant ; ! ? et dans « ». &nnbsp; n’est pas portable : on écrit &#8239;. Beaucoup de fontes n’ont pas le glyphe.',
    },
    {
        id: 'fine-secable',
        char: FINE_SECABLE,
        hex: 'U+2009',
        html: '&thinsp;',
        title: 'Fine sécable',
        termEn: 'Thin space',
        wrap: 'Sécable',
        body: 'Une fine qui peut passer à la ligne. Ce n’est pas la ponctuation française. On ne l’emploie pas avant : ; ! ?',
    },
];
