import { CHARSET_FR } from './charset-fr';

export const PRODUCTION_PROFILES = ['discovery', 'editorial'] as const;
export type ProductionProfile = (typeof PRODUCTION_PROFILES)[number];
export const PRODUCTION_GATES = ['construction', 'layout', 'binary', 'delivery'] as const;
export type ProductionGate = (typeof PRODUCTION_GATES)[number];
export const PRODUCTION_STATUSES = ['pending', 'observed', 'failed', 'exception'] as const;
export type ProductionStatus = (typeof PRODUCTION_STATUSES)[number];

// A product brief, not a claim to cover every French-language publication.
export const EDITORIAL_ADDITIONS = [...'\u00a0\u202f“”‹›€%&/+−=\u0300\u0301\u0302\u0308\u0327'];
export function productionRepertoire(profile: ProductionProfile): string[] {
    return profile === 'discovery'
        ? ['n', 'o', ' ']
        : [...new Set([...CHARSET_FR.map(item => item.char), ...EDITORIAL_ADDITIONS])];
}
export function productionProfile(value: unknown): ProductionProfile {
    return value === 'editorial' ? value : 'discovery';
}
export function productionStatus(value: unknown): ProductionStatus {
    return PRODUCTION_STATUSES.find(item => item === value) ?? 'pending';
}
export const PRODUCTION_PROOFS = {
    discovery: ['non nono on onon', 'nnnn oooo nono'],
    editorial: [
        'À Noël, l’élève goûte un œuf : « Ça coûte 12,50 € ! »',
        'ÉÈÊË ÀÂ ÎÏ Ô ÙÛÜ Ÿ Ç Æ Œ',
        'AV VA To Ta Wa Yo — 0123456789',
        'office affine café cafe\u0301 A\u0300 E\u0301 a\u0302 u\u0308 c\u0327',
    ],
};
export const PRODUCTION_SOURCES = [
    { title: 'UFO 3 · source format', url: 'https://unifiedfontobject.org/versions/ufo3/' },
    {
        title: 'OpenType 1.9.1 · recommendations',
        url: 'https://learn.microsoft.com/en-us/typography/opentype/spec/recom',
    },
    { title: 'FontBakery · documentation', url: 'https://fontbakery.readthedocs.io/en/stable/' },
] as const;
