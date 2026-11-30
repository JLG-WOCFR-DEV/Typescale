import type { RoomId } from '../rooms/registry';

export type SearchableRoom = {
    id: RoomId;
    number: string;
    title: string;
    blurb: string;
    concepts: string;
    objectives: string;
};

export function normalizeCourseSearch(text: string): string {
    return text
        .toLocaleLowerCase()
        .normalize('NFD')
        .replace(/\p{M}/gu, '')
        .replace(/œ/g, 'oe')
        .replace(/æ/g, 'ae')
        .replace(/[^\p{L}\p{N}]+/gu, ' ')
        .trim();
}

export function matchesCourseSearch(text: string, query: string): boolean {
    const normalized = normalizeCourseSearch(text);
    return normalizeCourseSearch(query)
        .split(' ')
        .every(term => normalized.includes(term));
}

export function searchCourseRooms(rooms: SearchableRoom[], query: string): SearchableRoom[] {
    const normalized = normalizeCourseSearch(query);
    if (!normalized) return rooms;
    return rooms
        .filter(room =>
            matchesCourseSearch(
                `${room.number} ${room.title} ${room.blurb} ${room.concepts} ${room.objectives}`,
                query
            )
        )
        .map(room => {
            const title = normalizeCourseSearch(room.title);
            const score =
                title === normalized || room.number === normalized
                    ? 0
                    : matchesCourseSearch(title, query)
                      ? 1
                      : matchesCourseSearch(room.concepts, query)
                        ? 2
                        : 3;
            return { room, score };
        })
        .sort((a, b) => a.score - b.score)
        .map(result => result.room);
}
