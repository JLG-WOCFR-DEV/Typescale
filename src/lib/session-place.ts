import { isFaceId, isRoomId, type AtelierPlace } from '../data/place';

export const SESSION_PLACE_KEY = 'atelier-session-place-v1';

export function readSessionPlace(): AtelierPlace | null {
    try {
        const raw = localStorage.getItem(SESSION_PLACE_KEY);
        if (!raw) return null;
        const stored: unknown = JSON.parse(raw);
        if (!stored || typeof stored !== 'object') return null;
        const value = stored as { version?: unknown; room?: unknown; faceId?: unknown };
        if (
            value.version !== 1 ||
            typeof value.room !== 'string' ||
            !isRoomId(value.room) ||
            typeof value.faceId !== 'string' ||
            !isFaceId(value.faceId)
        )
            return null;
        return { room: value.room, faceId: value.faceId };
    } catch {
        return null;
    }
}

export function saveSessionPlace(place: AtelierPlace): boolean {
    try {
        if (!isRoomId(place.room) || !isFaceId(place.faceId)) return false;
        localStorage.setItem(SESSION_PLACE_KEY, JSON.stringify({ version: 1, ...place }));
        return true;
    } catch {
        return false;
    }
}
