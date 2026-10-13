import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_FACE, FACES } from '../data/library';
import { i18n } from '../i18n/config';
import { ROOMS } from './registry';

vi.mock('../lib/font-outline', async importOriginal => {
    const actual = await importOriginal<typeof import('../lib/font-outline')>();
    return {
        ...actual,
        useFaceOutline: () => ({ status: 'loading' as const }),
    };
});

vi.mock('../lib/raster', async importOriginal => {
    const actual = await importOriginal<typeof import('../lib/raster')>();
    return {
        ...actual,
        rasterGlyph: vi.fn().mockResolvedValue({ width: 1, height: 1, data: [] }),
        paintBitmap: vi.fn(),
    };
});

afterEach(cleanup);

describe.each(['fr', 'en'] as const)('all rooms in %s', locale => {
    it.each([FACES[0], DEFAULT_FACE])(
        'renders all 26 rooms with $name and named interactive controls',
        async face => {
            await i18n.changeLanguage(locale);

            for (const { id, load } of ROOMS) {
                const Room = await load();
                const { container, unmount } = render(<Room face={face} />);
                expect(container.firstElementChild, `${id} did not render`).not.toBeNull();

                for (const control of container.querySelectorAll<HTMLElement>(
                    "button, [role='button']"
                )) {
                    const accessibleText =
                        control.getAttribute('aria-label') || control.textContent?.trim();
                    expect(accessibleText, `${id} has an unnamed button`).toBeTruthy();
                }

                for (const field of container.querySelectorAll<
                    HTMLInputElement | HTMLSelectElement
                >("input:not([type='hidden']):not([type='file']), select")) {
                    const named =
                        field.getAttribute('aria-label') ||
                        field.getAttribute('aria-labelledby') ||
                        field.labels?.length;
                    expect(named, `${id} has an unnamed form field`).toBeTruthy();
                }

                unmount();
            }
        },
        20_000
    );
});
