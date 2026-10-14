import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { licensesPlugin } from './scripts/licenses-plugin.ts';
import { localFontsPlugin } from './scripts/local-fonts-plugin.ts';

export default defineConfig({
    base: './',
    plugins: [react(), tailwindcss(), localFontsPlugin(), licensesPlugin()],
    resolve: {
        alias: {
            '@': fileURLToPath(new URL('./src', import.meta.url)),
        },
    },
    optimizeDeps: {
        include: ['fontkit', 'opentype.js', 'ogl'],
    },
    server: {
        host: '127.0.0.1',
        port: Number(process.env.PORT) || 1420,
        strictPort: true,
    },
    preview: {
        host: '127.0.0.1',
        port: Number(process.env.PORT) || 4173,
        strictPort: true,
    },
});
