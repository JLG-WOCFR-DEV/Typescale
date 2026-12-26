import { drawingPracticeFr } from './drawing-practice';
import { bookCourseFr } from './book-course';
import { pageCourseFr } from './page-course';
import { productionFr } from './production';
import { editorialWorkshopFr } from './editorial-workshop';
import { printmakingFr } from './printmaking';
import { paragraphCourseFr } from './paragraph-course';
import { creationGuideFr } from './creation-guide';
import { historyAtlasFr } from './history-atlas';
import { hintingFr } from './hinting';
import { encodingJourneyFr } from './encoding-journey';
import { compositionExercisesFr } from './composition-exercises';
import { pairingWorkshopFr } from './pairing-workshop';
import { anatomyComparisonsFr } from './anatomy-comparisons';
import { glyphCreatorFr } from './glyph-creator';
import { glyphEditorFr } from './glyph-editor';
import { anatomyRoomFr } from './anatomy-room';
import { specimenRoomFr } from './specimen-room';
import { roomsInlineFr } from './rooms-inline';

export const roomsFr = {
    drawingPractice: drawingPracticeFr,
    bookCourse: bookCourseFr,
    pageCourse: pageCourseFr,
    paragraphCourse: paragraphCourseFr,
    printmaking: printmakingFr,
    editorialWorkshop: editorialWorkshopFr,
    production: productionFr,
    creationGuide: creationGuideFr,
    historyAtlas: historyAtlasFr,
    hinting: hintingFr,
    encodingJourney: encodingJourneyFr,
    compositionExercises: compositionExercisesFr,
    pairingWorkshop: pairingWorkshopFr,
    anatomyComparisons: anatomyComparisonsFr,
    glyphEditor: glyphEditorFr,
    glyphCreator: glyphCreatorFr,
    anatomy: anatomyRoomFr,
    specimen: specimenRoomFr,
    ...roomsInlineFr,
} as const;
