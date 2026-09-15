import { commonFr } from '../resources/fr/common';
import { courseFr } from '../resources/fr/course';
import { exportsFr } from '../resources/fr/exports';
import { learningFr } from '../resources/fr/learning';
import { roomsFr } from '../resources/fr/rooms';

export const frenchResources = {
    common: commonFr,
    course: courseFr,
    rooms: roomsFr,
    exports: exportsFr,
    learning: learningFr,
} as const;
