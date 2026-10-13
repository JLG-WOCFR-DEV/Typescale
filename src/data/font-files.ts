/** Fichiers OFL réellement parsés (woff2). Ce n’est pas la face du cours si `Face.substitute` existe. */

import garamond from '@fontsource/eb-garamond/files/eb-garamond-latin-400-normal.woff2?url';
import garamondI from '@fontsource/eb-garamond/files/eb-garamond-latin-400-italic.woff2?url';
import jenson from '@fontsource/cormorant-garamond/files/cormorant-garamond-latin-500-normal.woff2?url';
import jensonI from '@fontsource/cormorant-garamond/files/cormorant-garamond-latin-500-italic.woff2?url';
import baskerville from '@fontsource/libre-baskerville/files/libre-baskerville-latin-400-normal.woff2?url';
import baskervilleI from '@fontsource/libre-baskerville/files/libre-baskerville-latin-400-italic.woff2?url';
import times from '@fontsource/source-serif-4/files/source-serif-4-latin-400-normal.woff2?url';
import timesI from '@fontsource/source-serif-4/files/source-serif-4-latin-400-italic.woff2?url';
import didot from '@fontsource/bodoni-moda/files/bodoni-moda-latin-400-normal.woff2?url';
import didotI from '@fontsource/bodoni-moda/files/bodoni-moda-latin-400-italic.woff2?url';
import slab from '@fontsource/roboto-slab/files/roboto-slab-latin-400-normal.woff2?url';
import franklin from '@fontsource/libre-franklin/files/libre-franklin-latin-400-normal.woff2?url';
import franklinI from '@fontsource/libre-franklin/files/libre-franklin-latin-400-italic.woff2?url';
import futura from '@fontsource/jost/files/jost-latin-400-normal.woff2?url';
import futuraI from '@fontsource/jost/files/jost-latin-400-italic.woff2?url';
import helvetica from '@fontsource/inter/files/inter-latin-400-normal.woff2?url';
import helveticaI from '@fontsource/inter/files/inter-latin-400-italic.woff2?url';
import humanist from '@fontsource/source-sans-3/files/source-sans-3-latin-400-normal.woff2?url';
import humanistI from '@fontsource/source-sans-3/files/source-sans-3-latin-400-italic.woff2?url';
import courier from '@fontsource/courier-prime/files/courier-prime-latin-400-normal.woff2?url';
import courierI from '@fontsource/courier-prime/files/courier-prime-latin-400-italic.woff2?url';
import fraunces from '@fontsource/fraunces/files/fraunces-latin-400-normal.woff2?url';
import frauncesI from '@fontsource/fraunces/files/fraunces-latin-400-italic.woff2?url';
import frauncesVar from '@fontsource-variable/fraunces/files/fraunces-latin-full-normal.woff2?url';
import garamondBold from '@fontsource/eb-garamond/files/eb-garamond-latin-700-normal.woff2?url';
import jensonBold from '@fontsource/cormorant-garamond/files/cormorant-garamond-latin-700-normal.woff2?url';
import baskervilleBold from '@fontsource/libre-baskerville/files/libre-baskerville-latin-700-normal.woff2?url';
import timesBold from '@fontsource/source-serif-4/files/source-serif-4-latin-700-normal.woff2?url';
import didotBold from '@fontsource/bodoni-moda/files/bodoni-moda-latin-700-normal.woff2?url';
import slabBold from '@fontsource/roboto-slab/files/roboto-slab-latin-700-normal.woff2?url';
import franklinBold from '@fontsource/libre-franklin/files/libre-franklin-latin-700-normal.woff2?url';
import futuraBold from '@fontsource/jost/files/jost-latin-700-normal.woff2?url';
import helveticaBold from '@fontsource/inter/files/inter-latin-700-normal.woff2?url';
import humanistBold from '@fontsource/source-sans-3/files/source-sans-3-latin-700-normal.woff2?url';
import courierBold from '@fontsource/courier-prime/files/courier-prime-latin-700-normal.woff2?url';
import frauncesBold from '@fontsource/fraunces/files/fraunces-latin-700-normal.woff2?url';

export const FACE_BOLD_FILES: Record<string, string> = {
    garamond: garamondBold,
    jenson: jensonBold,
    baskerville: baskervilleBold,
    times: timesBold,
    didot: didotBold,
    slab: slabBold,
    franklin: franklinBold,
    futura: futuraBold,
    helvetica: helveticaBold,
    inter: helveticaBold,
    courier: courierBold,
    fraunces: frauncesBold,
    gill: humanistBold,
    frutiger: humanistBold,
};

export const FACE_FILES: Record<string, string> = {
    garamond,
    jenson,
    baskerville,
    times,
    didot,
    slab,
    franklin,
    futura,
    helvetica,
    inter: helvetica,
    gill: humanist,
    frutiger: humanist,
    courier,
    fraunces,
    'fraunces-var': frauncesVar,
    /** Atlas-only key: same Bodoni Moda bytes as Didot, not the Didot import slot. */
    'atlas-bodoni': didot,
    'garamond-italic': garamondI,
    'jenson-italic': jensonI,
    'baskerville-italic': baskervilleI,
    'times-italic': timesI,
    'didot-italic': didotI,
    'franklin-italic': franklinI,
    'futura-italic': futuraI,
    'helvetica-italic': helveticaI,
    'inter-italic': helveticaI,
    'gill-italic': humanistI,
    'frutiger-italic': humanistI,
    'courier-italic': courierI,
    'fraunces-italic': frauncesI,
};

export function italicFileId(faceId: string): string | null {
    const id = `${faceId}-italic`;
    return FACE_FILES[id] ? id : null;
}
