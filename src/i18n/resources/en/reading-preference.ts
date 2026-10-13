import type { LocaleShape } from '../../catalog-shape';
import type { readingPreferenceFr } from '../fr/reading-preference';

export const readingPreferenceEn = {
    label: 'Reading comfort',
    description:
        'Enlarges explanations and controls. Specimens and measurements keep their set size.',
    storageMemory: 'Setting applied for this session only.',
    options: {
        standard: 'Standard',
        comfort: 'Comfort',
        projection: 'Projection',
    },
} as const satisfies LocaleShape<typeof readingPreferenceFr>;
