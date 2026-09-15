import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import vm from 'node:vm';
import { describe, expect, it, vi } from 'vitest';

describe('Figma plugin export', () => {
    it('keeps the Unicode character stored by the importer', async () => {
        const regular = {
            name: 'Regular',
            exportAsync: vi.fn(async () => new TextEncoder().encode("<svg><path d='M0 0'/></svg>")),
        };
        const accentFrame = {
            type: 'FRAME',
            name: 'agrave',
            width: 500,
            children: [regular],
            getPluginData: (key: string) => (key === 'atelier-char' ? 'à' : ''),
        };
        const context = vm.createContext({
            TextDecoder,
            TextEncoder,
            __html__: '',
            figma: {
                showUI: vi.fn(),
                ui: { onmessage: null, postMessage: vi.fn() },
                currentPage: {
                    findAll: (predicate: (node: typeof accentFrame) => boolean) =>
                        [accentFrame].filter(predicate),
                },
                root: { name: 'Atelier test' },
            },
        });
        const source = readFileSync(resolve(process.cwd(), 'figma-plugin/code.js'), 'utf8');
        vm.runInContext(source, context);

        const bundle = (await vm.runInContext('collect()', context)) as {
            glyphs: Record<string, { regular?: string }>;
        };

        expect(bundle.glyphs['à']?.regular).toContain('<svg');
    });

    it.each([
        ['fr', 'Aucun frame glyphe'],
        ['en', 'No glyph frame found'],
    ])('localizes export errors in %s', async (locale, expected) => {
        const postMessage = vi.fn();
        const ui: {
            onmessage: null | ((message: { type: string; locale: string }) => Promise<void>);
            postMessage: typeof postMessage;
        } = {
            onmessage: null,
            postMessage,
        };
        const context = vm.createContext({
            TextDecoder,
            TextEncoder,
            __html__: '',
            figma: {
                showUI: vi.fn(),
                ui,
                currentPage: { findAll: () => [] },
                root: { name: 'Atelier test' },
            },
        });
        const source = readFileSync(resolve(process.cwd(), 'figma-plugin/code.js'), 'utf8');
        vm.runInContext(source, context);

        await ui.onmessage?.({ type: 'export', locale });

        expect(postMessage).toHaveBeenCalledWith(
            expect.objectContaining({ type: 'error', text: expect.stringContaining(expected) })
        );
    });

    it('ships a keyboard-accessible FR/EN selector in the plugin UI', () => {
        const html = readFileSync(resolve(process.cwd(), 'figma-plugin/ui.html'), 'utf8');

        expect(html).toContain('data-locale="fr"');
        expect(html).toContain('data-locale="en"');
        expect(html).toContain('role="status"');
        expect(html).toContain('Import French set');
        expect(html).toContain('document.documentElement.lang = locale');
    });
});
