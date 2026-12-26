import { commonFr } from '../resources/fr/common';
import { courseFr } from '../resources/fr/course';
import { learningFr } from '../resources/fr/learning';

/** Core French namespaces needed immediately for shell, navigation, search, and error recovery. */
export const frenchCoreResources = {
    common: commonFr,
    course: courseFr,
    learning: learningFr,
} as const;
