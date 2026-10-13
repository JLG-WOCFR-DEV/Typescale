import { useEffect } from 'react';
import { FACES, type FaceId } from '../data/library';
import type { RoomId } from '../rooms/registry';

export type CourseFontPack = FaceId | 'cinzel' | 'fraunces-variable';

const FACE_IDS = FACES.map(face => face.id);

const LOADERS: Record<CourseFontPack, () => Promise<unknown>> = {
    // Inter stays in index.css so the default specimen has its font from the first paint.
    inter: () => Promise.resolve(),
    garamond: () => import('../fonts/faces/garamond.css'),
    jenson: () => import('../fonts/faces/cormorant.css'),
    baskerville: () => import('../fonts/faces/baskerville.css'),
    times: () => import('../fonts/faces/source-serif.css'),
    didot: () => import('../fonts/faces/bodoni.css'),
    slab: () => import('../fonts/faces/roboto-slab.css'),
    franklin: () => import('../fonts/faces/libre-franklin.css'),
    futura: () => import('../fonts/faces/jost.css'),
    helvetica: () => Promise.resolve(),
    gill: () => import('../fonts/faces/source-sans.css'),
    frutiger: () => import('../fonts/faces/source-sans.css'),
    courier: () => import('../fonts/faces/courier.css'),
    fraunces: () => import('../fonts/faces/fraunces.css'),
    cinzel: () => import('../fonts/faces/cinzel.css'),
    'fraunces-variable': () => import('../fonts/faces/fraunces-variable.css'),
};

const pending = new Map<CourseFontPack, Promise<void>>();

export function loadCourseFont(pack: CourseFontPack): Promise<void> {
    if (import.meta.env.MODE === 'test') return Promise.resolve();
    const cached = pending.get(pack);
    if (cached) return cached;
    const next = LOADERS[pack]().then(() => undefined);
    pending.set(pack, next);
    return next;
}

export function courseFontPacksFor(room: RoomId, faceId: FaceId): CourseFontPack[] {
    const packs = new Set<CourseFontPack>([faceId]);
    if (room === 'histoire') packs.add('cinzel');
    if (room === 'machine') packs.add('courier');
    if (room === 'raster') {
        packs.add('fraunces');
        packs.add('fraunces-variable');
    }
    if (room === 'classification' || room === 'anatomie' || room === 'appariement') {
        for (const id of FACE_IDS) packs.add(id);
    }
    return [...packs];
}

export function useCourseFonts(room: RoomId, faceId: FaceId) {
    useEffect(() => {
        void Promise.all(courseFontPacksFor(room, faceId).map(loadCourseFont));
    }, [faceId, room]);
}
