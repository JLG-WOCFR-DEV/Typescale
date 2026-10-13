import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { Plugin } from 'vite';

/** Optional fonts on this computer; never copied into a production build. */
export function localFontsPlugin(): Plugin {
    return {
        name: 'atelier-local-fonts',
        apply: 'serve',
        configureServer(server) {
            const directory = resolve(server.config.root, 'local-fonts/active');
            server.middlewares.use('/__atelier-fonts', async (request, response) => {
                const file = request.url?.split('?')[0]?.replace(/^\//, '') ?? '';
                if (
                    request.method !== 'GET' ||
                    (file !== 'manifest.json' &&
                        !/^[a-z]+\/(regular|italic|bold|boldItalic)\.(otf|ttf|woff2?)$/.test(file))
                ) {
                    response.statusCode = 404;
                    response.end();
                    return;
                }
                try {
                    const bytes = await readFile(resolve(directory, file));
                    response.setHeader('Cache-Control', 'no-store');
                    response.setHeader(
                        'Content-Type',
                        file.endsWith('.json')
                            ? 'application/json'
                            : file.endsWith('.otf')
                              ? 'font/otf'
                              : file.endsWith('.ttf')
                                ? 'font/ttf'
                                : file.endsWith('.woff2')
                                  ? 'font/woff2'
                                  : 'font/woff'
                    );
                    response.end(bytes);
                } catch {
                    response.statusCode = 404;
                    response.end();
                }
            });
        },
    };
}
