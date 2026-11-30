import { describe, expect, it } from 'vitest';
import { courseFr } from '../i18n/resources/fr/course';
import { courseEn } from '../i18n/resources/en/course';
import { learningFr } from '../i18n/resources/fr/learning';
import { learningEn } from '../i18n/resources/en/learning';
import { ROOMS } from '../rooms/registry';
import { matchesCourseSearch, searchCourseRooms } from './course-search';

function catalogue(locale: 'fr' | 'en') {
    const course = locale === 'fr' ? courseFr : courseEn;
    const learning = locale === 'fr' ? learningFr : learningEn;
    return ROOMS.map(room => ({
        id: room.id,
        number: room.num,
        ...course.rooms[room.id],
        objectives: `${learning.rooms[room.id].objective1} ${learning.rooms[room.id].objective2}`,
    }));
}

describe('course concept search', () => {
    it.each([
        ['ligature', 'shaping'],
        ["hauteur d'x", 'anatomie'],
        ['HAUTEUR X', 'anatomie'],
        ['espace insecable', 'composition'],
        ['crenage', 'espace'],
        ['echelle', 'echelle'],
        ['09', 'echelle'],
        ['utf 8', 'fichier'],
        ['relier direction traits', 'ductus'],
    ] as const)('finds %s in the French course', (query, expected) => {
        expect(searchCourseRooms(catalogue('fr'), query)[0]?.id).toBe(expected);
    });

    it.each([
        ['x height', 'anatomie'],
        ['non breaking space', 'composition'],
        ['ligature', 'shaping'],
        ['kerning', 'espace'],
    ] as const)('finds %s in the English course', (query, expected) => {
        expect(searchCourseRooms(catalogue('en'), query)[0]?.id).toBe(expected);
    });

    it('keeps course order for an empty query and requires every search term', () => {
        const rooms = catalogue('fr');
        expect(searchCourseRooms(rooms, '   ')).toEqual(rooms);
        expect(searchCourseRooms(rooms, 'ligature introuvable')).toEqual([]);
        expect(matchesCourseSearch('Cœur · Crénage', 'coeur crenage')).toBe(true);
    });
});
