export type EchelleLayerId = 'roles' | 'rapport' | 'mesure';

export const ECHELLE_LAYERS: {
    id: EchelleLayerId;
    title: string;
    termEn: string;
}[] = [
    { id: 'roles', title: 'Rôles', termEn: 'Hierarchy' },
    { id: 'rapport', title: 'Rapport', termEn: 'Ratio' },
    { id: 'mesure', title: 'Mesure', termEn: 'Measure' },
];

export type RoleMode = 'plat' | 'zoom' | 'roles';

export const ECHELLE_MODES: { id: RoleMode; title: string; termEn: string }[] = [
    { id: 'plat', title: 'Plat', termEn: 'Flat' },
    { id: 'zoom', title: 'Agrandi', termEn: 'Zoomed' },
    { id: 'roles', title: 'Rôles', termEn: 'Roles' },
];

export const ECHELLE_RATIOS = [
    { id: 'seconde', value: 1.125, title: 'Seconde', termEn: 'Major second' },
    { id: 'tierce-m', value: 1.2, title: 'Tierce m.', termEn: 'Minor third' },
    { id: 'tierce', value: 1.25, title: 'Tierce M.', termEn: 'Major third' },
    { id: 'quarte', value: 1.333, title: 'Quarte', termEn: 'Perfect fourth' },
    { id: 'quinte', value: 1.5, title: 'Quinte', termEn: 'Perfect fifth' },
    { id: 'or', value: 1.618, title: 'Nombre d’or', termEn: 'Golden' },
] as const;

export const ECHELLE_BASES = [11, 12, 14] as const;

export const ECHELLE_CH = [45, 66, 90] as const;

export function scaleSizes(base: number, ratio: number) {
    return {
        labeur: base,
        chapo: base * ratio,
        titre: base * ratio * ratio,
    };
}
