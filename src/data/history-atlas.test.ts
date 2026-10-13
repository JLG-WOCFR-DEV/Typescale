import { expect, it } from 'vitest';
import { historyAtlasEn } from '../i18n/resources/en/history-atlas';
import { historyAtlasFr } from '../i18n/resources/fr/history-atlas';
import { FACE_FILES } from './font-files';
import { FACES } from './library';
import {
    ATLAS_DOSSIERS,
    ATLAS_FAMILIES,
    ATLAS_SOURCES,
    atlasDossier,
    atlasOutlineFileId,
} from './history-atlas';

it('keeps every selectable dossier translated, sourced and bound to an explicit specimen', () => {
    expect(new Set(ATLAS_FAMILIES).size).toBe(ATLAS_FAMILIES.length);
    expect(ATLAS_DOSSIERS.map(item => item.id).sort()).toEqual([...ATLAS_FAMILIES].sort());
    for (const specimen of ATLAS_DOSSIERS.flatMap(dossier =>
        dossier.specimen.kind === 'course-face' ? [{ ...dossier.specimen, id: dossier.id }] : []
    )) {
        expect(
            FACES.some(face => face.id === specimen.faceId),
            specimen.id
        ).toBe(true);
    }
    for (const specimen of ATLAS_DOSSIERS.flatMap(dossier =>
        dossier.specimen.kind === 'bundled-file' ? [{ ...dossier.specimen, id: dossier.id }] : []
    )) {
        expect(FACE_FILES[specimen.fileId], specimen.id).toBeTruthy();
        expect(
            FACES.some(face => face.id === specimen.fileId),
            specimen.id
        ).toBe(false);
    }
    for (const dossier of ATLAS_DOSSIERS.filter(item => item.specimen.kind === 'unavailable')) {
        expect(atlasOutlineFileId(dossier), dossier.id).toBeNull();
    }
    for (const dossier of ATLAS_DOSSIERS) {
        expect(dossier.sections.map(section => section.id).sort()).toEqual(
            ['context', 'people', 'production', 'uses', 'versions', 'myth'].sort()
        );
        for (const item of [...dossier.timeline, ...dossier.sections]) {
            expect(item.sources.length, `${dossier.id}/${item.id}`).toBeGreaterThan(0);
            for (const id of item.sources) {
                expect(ATLAS_SOURCES[id].url).toMatch(/^https:\/\//);
                expect(ATLAS_SOURCES[id].title.length).toBeGreaterThan(8);
            }
        }
        for (const locale of [historyAtlasFr, historyAtlasEn]) {
            const copy = locale.dossiers[dossier.id];
            expect(copy.name).toBeTruthy();
            expect(copy.observation).toBeTruthy();
            for (const item of dossier.timeline) expect(copy.timeline[item.id]).toBeTruthy();
            for (const item of dossier.sections) expect(copy.sections[item.id]).toBeTruthy();
        }
    }
});

it('keeps Bodoni and Univers independent from the Didot and Frutiger course slots', () => {
    const bodoni = atlasDossier('bodoni');
    const univers = atlasDossier('univers');
    expect(bodoni.specimen).toEqual({
        kind: 'bundled-file',
        fileId: 'atlas-bodoni',
        renderedFamily: 'Bodoni Moda',
    });
    expect(atlasOutlineFileId(bodoni)).toBe('atlas-bodoni');
    expect(atlasOutlineFileId(bodoni)).not.toBe('didot');
    expect(FACE_FILES['atlas-bodoni']).toBe(FACE_FILES.didot);
    expect(univers.specimen).toEqual({ kind: 'unavailable' });
    expect(atlasOutlineFileId(univers)).toBeNull();
    expect(atlasDossier('didot').specimen).toEqual({
        kind: 'course-face',
        faceId: 'didot',
    });
    expect(atlasDossier('frutiger').specimen).toEqual({
        kind: 'course-face',
        faceId: 'frutiger',
    });
});

it('keeps contemporary dossiers without borrowing another course outline', () => {
    for (const id of ['kare', 'twombly', 'noto'] as const) {
        expect(atlasDossier(id).specimen, id).toEqual({ kind: 'unavailable' });
        expect(atlasOutlineFileId(atlasDossier(id)), id).toBeNull();
    }
});

it('retains Garamond as the fallback for saved identifiers from an older catalogue', () => {
    expect(atlasDossier('removed').id).toBe('garamond');
    expect(atlasDossier(undefined).id).toBe('garamond');
});
