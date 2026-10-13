import { describe, expect, it } from 'vitest';
import { DEFAULT_FACE } from './library';
import { neighborRoom, parsePlace, placeHash, placeTitle } from './place';
import { LEARNING_GROUPS, ROOMS, ROOM_BY_ID } from '../rooms/registry';

describe('room registry', () => {
    it('keeps one unique, sequential entry for every room', () => {
        expect(ROOMS).toHaveLength(26);
        expect(new Set(ROOMS.map(room => room.id)).size).toBe(ROOMS.length);
        expect(ROOMS.map(room => room.num)).toEqual(
            Array.from({ length: ROOMS.length }, (_, index) => String(index).padStart(2, '0'))
        );
        expect(ROOMS.every(room => ROOM_BY_ID[room.id] === room)).toBe(true);
    });

    it('gives every room a complete, ordered learning contract', () => {
        const roomIds = new Set(ROOMS.map(room => room.id));
        expect([...new Set(ROOMS.map(room => room.contract.group))]).toEqual(LEARNING_GROUPS);

        for (const [index, room] of ROOMS.entries()) {
            expect(room.contract.estimatedMinutes, room.id).toBeGreaterThanOrEqual(15);
            expect(room.contract.sources.length, room.id).toBeGreaterThan(0);
            for (const source of room.contract.sources) {
                expect(() => new URL(source.url), `${room.id}: ${source.url}`).not.toThrow();
                expect(source.url, room.id).toMatch(/^https:\/\//);
            }
            for (const prerequisite of room.contract.prerequisites) {
                expect(roomIds.has(prerequisite), `${room.id}: ${prerequisite}`).toBe(true);
                expect(
                    ROOMS.findIndex(candidate => candidate.id === prerequisite),
                    `${room.id}: ${prerequisite}`
                ).toBeLessThan(index);
            }
        }
    });
});

describe('place routing', () => {
    it('parses a complete hash and falls back to the default face when needed', () => {
        expect(parsePlace('#/variable/fraunces')).toEqual({
            room: 'variable',
            faceId: 'fraunces',
        });
        expect(parsePlace('#/variable')).toEqual({
            room: 'variable',
            faceId: DEFAULT_FACE.id,
        });
        expect(parsePlace('#/variable/not-a-face')).toEqual({
            room: 'variable',
            faceId: DEFAULT_FACE.id,
        });
    });

    it('rejects empty and unknown room hashes', () => {
        expect(parsePlace('')).toBeNull();
        expect(parsePlace('#/')).toBeNull();
        expect(parsePlace('#/not-a-room/garamond')).toBeNull();
    });

    it('generates stable hashes and titles', () => {
        expect(placeHash('composition', 'garamond')).toBe('#/composition/garamond');
        expect(placeTitle('composition', 'Composition', 'Atelier')).toBe(
            '16 Composition — Atelier'
        );
    });

    it('wraps room navigation in both directions', () => {
        expect(neighborRoom('specimen', -1)).toBe('impression');
        expect(neighborRoom('shaping', 1)).toBe('interface');
        expect(neighborRoom('interface', 1)).toBe('maquette');
        expect(neighborRoom('edition', 1)).toBe('impression');
        expect(neighborRoom('impression', 1)).toBe('specimen');
        expect(neighborRoom('specimen', ROOMS.length + 1)).toBe('ductus');
    });
});
