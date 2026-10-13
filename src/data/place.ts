import { DEFAULT_FACE, FACES, type FaceId } from './library';
import { ROOMS, ROOM_BY_ID, type RoomId } from '../rooms/registry';

export function isRoomId(id: string): id is RoomId {
    return ROOMS.some(r => r.id === id);
}

export function isFaceId(id: string): id is FaceId {
    return FACES.some(f => f.id === id);
}

export type AtelierPlace = { room: RoomId; faceId: FaceId };

export function parsePlace(hash: string): AtelierPlace | null {
    const raw = hash.replace(/^#/, '').replace(/^\/+/, '');
    if (!raw) return null;
    const [room, faceId] = raw.split('/');
    if (!room || !isRoomId(room)) return null;
    return {
        room,
        faceId: faceId && isFaceId(faceId) ? faceId : DEFAULT_FACE.id,
    };
}

export function placeHash(room: RoomId, faceId: FaceId): string {
    return `#/${room}/${faceId}`;
}

export function placeTitle(room: RoomId, title?: string, brand = 'Atelier'): string {
    const meta = ROOM_BY_ID[room];
    return `${meta.num} ${title ?? meta.title} — ${brand}`;
}

export function neighborRoom(room: RoomId, delta: number): RoomId {
    const i = ROOMS.findIndex(r => r.id === room);
    const n = (i + delta + ROOMS.length) % ROOMS.length;
    return ROOMS[n].id;
}
