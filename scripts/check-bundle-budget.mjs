import { readdirSync, statSync } from 'node:fs';
import { extname, join, relative, resolve } from 'node:path';

const DIST_DIR = resolve('dist');
const LIMITS = {
    // Sept. 2026: the bilingual creation guide, production dossier and file inspector
    // bring the measured static distribution to 3.514 MB. Reserve 86 KB for the
    // remaining documented lessons; keep the separate font limits unchanged.
    totalBytes: 3_600_000,
    fontBytes: 2_000_000,
    fontFiles: 90,
};

function filesUnder(directory) {
    return readdirSync(directory).flatMap(name => {
        const path = join(directory, name);
        return statSync(path).isDirectory() ? filesUnder(path) : [path];
    });
}

const files = filesUnder(DIST_DIR).map(path => ({
    path,
    name: relative(DIST_DIR, path),
    bytes: statSync(path).size,
}));
const fonts = files.filter(file =>
    ['.woff', '.woff2', '.ttf', '.otf'].includes(extname(file.path))
);
const metrics = {
    totalBytes: files.reduce((total, file) => total + file.bytes, 0),
    fontBytes: fonts.reduce((total, file) => total + file.bytes, 0),
    fontFiles: fonts.length,
};
const unexpectedFontSubsets = fonts
    .filter(font => !font.name.includes('-latin-'))
    .map(font => font.name);
const failures = Object.entries(LIMITS)
    .filter(([metric, limit]) => metrics[metric] > limit)
    .map(([metric, limit]) => `${metric}: ${metrics[metric]} > ${limit}`);

if (unexpectedFontSubsets.length) {
    failures.push(`fontes hors sous-ensemble latin : ${unexpectedFontSubsets.join(', ')}`);
}

console.log(
    `Bundle: ${(metrics.totalBytes / 1_000_000).toFixed(2)} Mo, ` +
        `${metrics.fontFiles} fontes (${(metrics.fontBytes / 1_000_000).toFixed(2)} Mo).`
);

if (failures.length) {
    throw new Error(`Budget du build dépassé :\n- ${failures.join('\n- ')}`);
}
