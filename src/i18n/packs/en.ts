import { commonEn } from '../resources/en/common';
import { courseEn } from '../resources/en/course';
import { exportsEn } from '../resources/en/exports';
import { learningEn } from '../resources/en/learning';
import { roomsEn } from '../resources/en/rooms';

export const englishResources = {
    common: commonEn,
    course: courseEn,
    rooms: roomsEn,
    exports: exportsEn,
    learning: learningEn,
} as const;
