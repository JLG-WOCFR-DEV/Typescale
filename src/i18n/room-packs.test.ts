import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { i18n, preloadAllFrenchResourcesForTests } from './config';
import { frenchResources } from './packs/fr';
import {
    ensureFrenchDialogResources,
    ensureFrenchRoomResources,
    resetFrenchRoomPackCacheForTests,
} from './room-packs';
import { ROOMS } from '../rooms/registry';

const SRC = resolve(dirname(fileURLToPath(import.meta.url)), '..');

describe('deferred French room packs and WOFF2-only face CSS (0.6)', () => {
    afterAll(async () => {
        resetFrenchRoomPackCacheForTests();
        await preloadAllFrenchResourcesForTests();
    });

    it('loads specimen French texts on demand without pulling unrelated rooms', async () => {
        resetFrenchRoomPackCacheForTests();
        i18n.removeResourceBundle('fr', 'rooms');
        i18n.removeResourceBundle('fr', 'exports');

        await ensureFrenchRoomResources('specimen');

        expect(i18n.hasResourceBundle('fr', 'rooms')).toBe(true);
        const loadedRooms = i18n.getResourceBundle('fr', 'rooms') as Record<string, unknown>;
        expect(Object.keys(loadedRooms)).toEqual(['specimen']);
        expect(loadedRooms.specimen).toEqual(frenchResources.rooms.specimen);
        expect(i18n.hasResourceBundle('fr', 'exports')).toBe(false);
    });

    it('loads every room and dialog pack so the union matches frenchResources', async () => {
        resetFrenchRoomPackCacheForTests();
        i18n.removeResourceBundle('fr', 'rooms');
        i18n.removeResourceBundle('fr', 'exports');

        for (const room of ROOMS) {
            await ensureFrenchRoomResources(room.id);
        }
        await ensureFrenchDialogResources('historyAtlas');
        await ensureFrenchDialogResources('creationGuide');

        const loadedRooms = i18n.getResourceBundle('fr', 'rooms') as Record<string, unknown>;
        const loadedExports = i18n.getResourceBundle('fr', 'exports') as Record<string, unknown>;
        expect(Object.keys(loadedRooms).sort()).toEqual(Object.keys(frenchResources.rooms).sort());
        expect(loadedRooms).toEqual(frenchResources.rooms);
        expect(loadedExports).toEqual(frenchResources.exports);
    });

    it('keeps every bundled face CSS file on WOFF2-only rules with font-display: swap', () => {
        const facesDir = join(SRC, 'fonts', 'faces');
        const files = readdirSync(facesDir)
            .filter(name => name.endsWith('.css'))
            .sort();
        expect(files.length).toBeGreaterThanOrEqual(13);

        for (const file of files) {
            const css = readFileSync(join(facesDir, file), 'utf8');
            expect(css, `${file} must not @import fontsource dual-format CSS`).not.toMatch(
                /@import\s+['"]@fontsource/
            );
            expect(css, `${file} must not reference .woff fallback`).not.toMatch(
                /\.woff(?:['")]|\s)/
            );
            expect(css, `${file} must reference .woff2`).toContain('.woff2');
            expect(css, `${file} must keep font-display: swap`).toContain('font-display: swap');
        }

        const indexCss = readFileSync(join(SRC, 'index.css'), 'utf8');
        expect(indexCss).not.toMatch(/\.woff(?:['")]|\s)/);
    });
});
