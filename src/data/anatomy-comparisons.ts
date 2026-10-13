import type { AnatomySourceId } from './anatomy';
import type { FaceId } from './library';

export type AnatomyComparisonScale = 'equalEm' | 'equalXHeight' | 'equalCapHeight';

export type AnatomyComparisonStudyId =
    | 'serifJoin'
    | 'serifMass'
    | 'serifAbsence'
    | 'lowercaseA'
    | 'lowercaseG'
    | 'capitalQ'
    | 'capitalR'
    | 'apertureE'
    | 'apertureC'
    | 'digitOne'
    | 'capitalILowercaseL'
    | 'zeroCapitalO'
    | 'terminalRound'
    | 'terminalCut'
    | 'shoulders'
    | 'shouldersGeometric'
    | 'barPosition'
    | 'contrast'
    | 'proportions'
    | 'capitalQOld'
    | 'lowercaseGSerif'
    | 'romanItalicA';

export type AnatomyComparisonStudy = {
    id: AnatomyComparisonStudyId;
    char: string;
    leftFaceId: FaceId;
    rightFaceId: FaceId;
    leftStyle?: 'italic';
    rightStyle?: 'italic';
    scale: AnatomyComparisonScale;
    sourceIds: readonly AnatomySourceId[];
};

// These studies describe observations on exact bundled files (regular unless specified).
// They deliberately carry no point coordinates: the comparator shows the real
// contours and keeps commentary separate from verified anatomy annotations.
export const ANATOMY_COMPARISON_STUDIES: readonly AnatomyComparisonStudy[] = [
    {
        id: 'serifJoin',
        char: 'I',
        leftFaceId: 'garamond',
        rightFaceId: 'didot',
        scale: 'equalEm',
        sourceIds: ['monotype', 'culture'],
    },
    {
        id: 'serifMass',
        char: 'I',
        leftFaceId: 'didot',
        rightFaceId: 'slab',
        scale: 'equalEm',
        sourceIds: ['monotype', 'nbr'],
    },
    {
        id: 'serifAbsence',
        char: 'I',
        leftFaceId: 'slab',
        rightFaceId: 'helvetica',
        scale: 'equalEm',
        sourceIds: ['monotype', 'nbr'],
    },
    {
        id: 'lowercaseA',
        char: 'a',
        leftFaceId: 'garamond',
        rightFaceId: 'futura',
        scale: 'equalXHeight',
        sourceIds: ['monotype', 'jost'],
    },
    {
        id: 'lowercaseG',
        char: 'g',
        leftFaceId: 'baskerville',
        rightFaceId: 'futura',
        scale: 'equalXHeight',
        sourceIds: ['monotype', 'nbr'],
    },
    {
        id: 'capitalQ',
        char: 'Q',
        leftFaceId: 'didot',
        rightFaceId: 'fraunces',
        scale: 'equalEm',
        sourceIds: ['monotype', 'nbr'],
    },
    {
        id: 'capitalR',
        char: 'R',
        leftFaceId: 'franklin',
        rightFaceId: 'gill',
        scale: 'equalEm',
        sourceIds: ['monotype'],
    },
    {
        id: 'apertureE',
        char: 'e',
        leftFaceId: 'garamond',
        rightFaceId: 'helvetica',
        scale: 'equalXHeight',
        sourceIds: ['monotype', 'nbr'],
    },
    {
        id: 'apertureC',
        char: 'c',
        leftFaceId: 'baskerville',
        rightFaceId: 'gill',
        scale: 'equalXHeight',
        sourceIds: ['monotype', 'nbr'],
    },
    {
        id: 'digitOne',
        char: '1',
        leftFaceId: 'courier',
        rightFaceId: 'helvetica',
        scale: 'equalEm',
        sourceIds: ['monotype'],
    },
    {
        id: 'capitalILowercaseL',
        char: 'Il',
        leftFaceId: 'courier',
        rightFaceId: 'futura',
        scale: 'equalEm',
        sourceIds: ['monotype', 'hmtx'],
    },
    {
        id: 'zeroCapitalO',
        char: '0O',
        leftFaceId: 'fraunces',
        rightFaceId: 'franklin',
        scale: 'equalEm',
        sourceIds: ['monotype', 'hmtx'],
    },
    {
        id: 'terminalRound',
        char: 'ar',
        leftFaceId: 'garamond',
        rightFaceId: 'didot',
        scale: 'equalXHeight',
        sourceIds: ['monotype', 'culture'],
    },
    {
        id: 'terminalCut',
        char: 'ar',
        leftFaceId: 'times',
        rightFaceId: 'helvetica',
        scale: 'equalXHeight',
        sourceIds: ['monotype', 'culture'],
    },
    {
        id: 'shoulders',
        char: 'nm',
        leftFaceId: 'baskerville',
        rightFaceId: 'times',
        scale: 'equalXHeight',
        sourceIds: ['nbr'],
    },
    {
        id: 'shouldersGeometric',
        char: 'nm',
        leftFaceId: 'garamond',
        rightFaceId: 'futura',
        scale: 'equalXHeight',
        sourceIds: ['nbr'],
    },
    {
        id: 'barPosition',
        char: 'AH',
        leftFaceId: 'baskerville',
        rightFaceId: 'futura',
        scale: 'equalCapHeight',
        sourceIds: ['nbr'],
    },
    {
        id: 'contrast',
        char: 'o',
        leftFaceId: 'garamond',
        rightFaceId: 'didot',
        scale: 'equalXHeight',
        sourceIds: ['nbr'],
    },
    {
        id: 'proportions',
        char: 'Hxh',
        leftFaceId: 'garamond',
        rightFaceId: 'helvetica',
        scale: 'equalEm',
        sourceIds: ['culture', 'os2'],
    },
    {
        id: 'capitalQOld',
        char: 'Q',
        leftFaceId: 'garamond',
        rightFaceId: 'baskerville',
        scale: 'equalCapHeight',
        sourceIds: ['monotype'],
    },
    {
        id: 'lowercaseGSerif',
        char: 'g',
        leftFaceId: 'garamond',
        rightFaceId: 'baskerville',
        scale: 'equalXHeight',
        sourceIds: ['monotype', 'culture'],
    },
    {
        id: 'romanItalicA',
        char: 'a',
        leftFaceId: 'garamond',
        rightFaceId: 'garamond',
        rightStyle: 'italic',
        scale: 'equalXHeight',
        sourceIds: ['monotype', 'culture'],
    },
];

export function resolveAnatomyComparisonStudy(id: string): AnatomyComparisonStudy {
    return (
        ANATOMY_COMPARISON_STUDIES.find(study => study.id === id) ?? ANATOMY_COMPARISON_STUDIES[0]
    );
}
