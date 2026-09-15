import { FINE } from './fr-espace';

export type EpreuveLayerId = 'page' | 'convention' | 'manques';

export const EPREUVE_LAYERS: {
    id: EpreuveLayerId;
    title: string;
    termEn: string;
}[] = [
    { id: 'page', title: 'Page', termEn: 'Proof' },
    { id: 'convention', title: 'Convention', termEn: 'French' },
    { id: 'manques', title: 'Manques', termEn: 'Missing' },
];

export type EpreuvePage = {
    titre: string;
    chapo: string;
    labeur: string;
    signature: string;
};

export const CONVENTIONS: { mark: string; title: string; termEn: string; body: string }[] = [
    {
        mark: '« »',
        title: 'Guillemets',
        termEn: 'Guillemets',
        body: `Chevrons français, espace fine à l’intérieur. Pas " " ni “ ”.`,
    },
    {
        mark: `${FINE}:`,
        title: 'Espace fine',
        termEn: 'Thin space',
        body: 'IN : insécable (U+00A0) avant : ; fine (U+202F) avant ; ! ? et dans « ». Maison numérique : fine partout. Salle 16.',
    },
    {
        mark: '’',
        title: 'Apostrophe',
        termEn: 'Quote',
        body: 'Typographique (’). L’apostrophe droite du clavier est une machine à écrire.',
    },
    {
        mark: '— –',
        title: 'Tirets',
        termEn: 'Dashes',
        body: 'Cadratin — pour l’incise. Demi-cadratin – pour les plages (1972–2026). Le trait d’union n’est ni l’un ni l’autre.',
    },
    {
        mark: 'É À',
        title: 'Capitales',
        termEn: 'Caps',
        body: 'On accentue les capitales. ÉDITION, pas EDITION. L’Imprimerie nationale n’a jamais dit le contraire.',
    },
    {
        mark: '…',
        title: 'Suspension',
        termEn: 'Ellipsis',
        body: 'Un glyphe …, pas trois points. Œ œ : une lettre, pas o+e.',
    },
];

export function requiredChars(page: EpreuvePage): string[] {
    const raw = `${page.titre}${page.chapo}${page.labeur}${page.signature}`;
    const seen = new Set<string>();
    const out: string[] = [];
    for (const ch of raw) {
        if (seen.has(ch)) continue;
        if (ch === ' ' || ch === FINE || ch === '\u00A0') continue;
        seen.add(ch);
        out.push(ch);
    }
    return out.sort((a, b) => a.codePointAt(0)! - b.codePointAt(0)!);
}
