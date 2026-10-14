import { FACES } from '../data/library';
import { MAX_FONT_IMPORT_BYTES } from './import-limits';
import type { ReferenceFontFile } from './reference-font-storage';

const ROOT = '/__atelier-fonts/';
const SLOTS = ['regular', 'italic', 'bold', 'boldItalic'];
export const COURSE_FONTS_ONLY_KEY = 'atelier-dev-course-fonts-only';

/**
 * Student view in development: `?polices=cours` ignores this computer's fonts for the
 * session, `?polices=locales` restores them. Hash navigation and language changes keep it.
 */
export function courseFontsOnly(search: string = window.location.search): boolean {
    const mode = new URLSearchParams(search).get('polices');
    try {
        if (mode === 'cours') sessionStorage.setItem(COURSE_FONTS_ONLY_KEY, '1');
        else if (mode === 'locales') sessionStorage.removeItem(COURSE_FONTS_ONLY_KEY);
        return sessionStorage.getItem(COURSE_FONTS_ONLY_KEY) === '1';
    } catch {
        return mode === 'cours';
    }
}

/** Load the optional pack served by Vite on this computer. No remote requests. */
export async function readProjectReferenceFiles(): Promise<ReferenceFontFile[]> {
    if (!import.meta.env.DEV || import.meta.env.MODE === 'test' || courseFontsOnly()) return [];
    const response = await fetch(`${ROOT}manifest.json`);
    if (response.status === 404) return [];
    if (!response.ok) throw new Error('project-fonts');
    const manifest: unknown = await response.json();
    if (
        !manifest ||
        typeof manifest !== 'object' ||
        !('version' in manifest) ||
        manifest.version !== 1 ||
        !('fonts' in manifest) ||
        !Array.isArray(manifest.fonts) ||
        manifest.fonts.length > FACES.length * SLOTS.length
    )
        throw new Error('project-fonts');

    const keys = new Set<string>();
    return Promise.all(
        manifest.fonts.map(async (entry: unknown) => {
            if (!entry || typeof entry !== 'object') throw new Error('project-fonts');
            const { faceId, slot, name, file } = entry as Record<string, unknown>;
            if (
                typeof faceId !== 'string' ||
                !FACES.some(face => face.id === faceId) ||
                typeof slot !== 'string' ||
                !SLOTS.includes(slot) ||
                typeof name !== 'string' ||
                !/\.(otf|ttf|woff2?)$/i.test(name) ||
                typeof file !== 'string' ||
                !new RegExp(`^${faceId}/${slot}\\.(otf|ttf|woff2?)$`).test(file)
            )
                throw new Error('project-fonts');
            const key = `${faceId}:${slot}`;
            if (keys.has(key)) throw new Error('project-fonts');
            keys.add(key);
            const font = await fetch(`${ROOT}${file}`);
            if (!font.ok) throw new Error('project-fonts');
            const buffer = await font.arrayBuffer();
            if (!buffer.byteLength || buffer.byteLength > MAX_FONT_IMPORT_BYTES)
                throw new Error('project-fonts');
            return { key, faceId, slot, name, buffer };
        })
    );
}
