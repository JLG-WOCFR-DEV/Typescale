import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
    COURSE_FONTS_ONLY_KEY,
    courseFontsOnly,
    readProjectReferenceFiles,
} from './project-reference-fonts';
import { MAX_FONT_IMPORT_BYTES } from './import-limits';

const entry = {
    faceId: 'garamond',
    slot: 'regular',
    name: 'Original.otf',
    file: 'garamond/regular.otf',
};
const request = vi.fn();
function manifest(fonts: unknown[] = [entry]) {
    return { ok: true, status: 200, json: async () => ({ version: 1, fonts }) };
}

describe('optional project font pack', () => {
    beforeEach(() => {
        vi.stubEnv('DEV', true);
        vi.stubEnv('MODE', 'development');
        vi.stubGlobal('fetch', request);
        request.mockReset();
    });
    afterEach(() => {
        vi.unstubAllGlobals();
        vi.unstubAllEnvs();
    });

    it('reads only the local manifest and assigned cut, retaining the original file name', async () => {
        const buffer = new ArrayBuffer(8);
        request
            .mockResolvedValueOnce(manifest())
            .mockResolvedValueOnce({ ok: true, arrayBuffer: async () => buffer });
        expect(await readProjectReferenceFiles()).toEqual([
            {
                key: 'garamond:regular',
                faceId: 'garamond',
                slot: 'regular',
                name: 'Original.otf',
                buffer,
            },
        ]);
        expect(request.mock.calls.map(call => call[0])).toEqual([
            '/__atelier-fonts/manifest.json',
            '/__atelier-fonts/garamond/regular.otf',
        ]);
    });

    it('shows the student view with ?polices=cours for the whole session', async () => {
        sessionStorage.removeItem(COURSE_FONTS_ONLY_KEY);
        history.replaceState(null, '', '/?polices=cours#/anatomie/garamond');
        expect(await readProjectReferenceFiles()).toEqual([]);
        expect(request).not.toHaveBeenCalled();

        history.replaceState(null, '', '/?lang=en#/variable/garamond');
        expect(courseFontsOnly()).toBe(true);

        history.replaceState(null, '', '/?polices=locales#/variable/garamond');
        expect(courseFontsOnly()).toBe(false);
        expect(sessionStorage.getItem(COURSE_FONTS_ONLY_KEY)).toBeNull();
        history.replaceState(null, '', '/');
    });

    it('keeps installations without a local pack and production builds independent of these files', async () => {
        request.mockResolvedValueOnce({ status: 404 });
        expect(await readProjectReferenceFiles()).toEqual([]);
        request.mockClear();
        vi.stubEnv('DEV', false);
        expect(await readProjectReferenceFiles()).toEqual([]);
        expect(request).not.toHaveBeenCalled();
    });

    it.each([
        'https://example.org/font.otf',
        '../regular.otf',
        'gill/regular.otf',
        'garamond/italic.otf',
    ])('rejects an unassigned path: %s', async file => {
        request.mockResolvedValueOnce(manifest([{ ...entry, file }]));
        await expect(readProjectReferenceFiles()).rejects.toThrow('project-fonts');
        expect(request).toHaveBeenCalledTimes(1);
    });

    it('rejects duplicate assignments and oversized cuts', async () => {
        request
            .mockResolvedValueOnce(manifest([entry, entry]))
            .mockResolvedValue({ ok: true, arrayBuffer: async () => new ArrayBuffer(8) });
        await expect(readProjectReferenceFiles()).rejects.toThrow('project-fonts');
        request.mockReset();
        request.mockResolvedValueOnce(manifest()).mockResolvedValueOnce({
            ok: true,
            arrayBuffer: async () => new ArrayBuffer(MAX_FONT_IMPORT_BYTES + 1),
        });
        await expect(readProjectReferenceFiles()).rejects.toThrow('project-fonts');
    });
});
