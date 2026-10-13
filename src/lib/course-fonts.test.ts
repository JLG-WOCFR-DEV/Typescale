import { describe, expect, it } from 'vitest';
import { FACES } from '../data/library';
import { courseFontPacksFor } from './course-fonts';

describe('courseFontPacksFor', () => {
    it('loads only the active face for a typical room', () => {
        expect(courseFontPacksFor('specimen', 'inter')).toEqual(['inter']);
        expect(courseFontPacksFor('specimen', 'garamond')).toEqual(['garamond']);
        expect(courseFontPacksFor('composition', 'helvetica')).toEqual(['helvetica']);
    });

    it('adds the pedagogical extras some rooms need', () => {
        expect(courseFontPacksFor('histoire', 'garamond')).toEqual(['garamond', 'cinzel']);
        expect(courseFontPacksFor('machine', 'didot')).toEqual(['didot', 'courier']);
        expect(courseFontPacksFor('raster', 'garamond')).toEqual([
            'garamond',
            'fraunces',
            'fraunces-variable',
        ]);
    });

    it('loads every course face when a room compares them', () => {
        const packs = courseFontPacksFor('classification', 'garamond');
        expect(packs).toEqual(expect.arrayContaining(FACES.map(face => face.id)));
        expect(courseFontPacksFor('anatomie', 'jenson').length).toBeGreaterThan(1);
        expect(courseFontPacksFor('appariement', 'futura').length).toBeGreaterThan(1);
    });
});
