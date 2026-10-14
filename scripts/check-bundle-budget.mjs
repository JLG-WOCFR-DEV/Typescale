import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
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
// Oct. 2026 (H3): license texts must ship with the fonts (OFL 1.1 §2). They are legal
// text, never loaded by the app, so they stay outside the performance budget.
const licenseFiles = files.filter(file => file.name.startsWith('licenses/'));
const metrics = {
    totalBytes: files
        .filter(file => !licenseFiles.includes(file))
        .reduce((total, file) => total + file.bytes, 0),
    fontBytes: fonts.reduce((total, file) => total + file.bytes, 0),
    fontFiles: fonts.length,
};
const unexpectedFontSubsets = fonts
    .filter(font => !font.name.includes('-latin-'))
    .map(font => font.name);
const LOCAL_FONTS_DIR = resolve('local-fonts');

/** Fonts of this computer (some commercial) must never reach the distribution. */
function localFontHashes() {
    if (!existsSync(LOCAL_FONTS_DIR)) return new Set();
    const sha = path => createHash('sha256').update(readFileSync(path)).digest('hex');
    const hashes = new Set(
        filesUnder(LOCAL_FONTS_DIR)
            .filter(path =>
                ['.woff', '.woff2', '.ttf', '.otf'].includes(extname(path).toLowerCase())
            )
            .map(sha)
    );
    const manifest = join(LOCAL_FONTS_DIR, 'active/manifest.json');
    if (existsSync(manifest)) {
        for (const entry of JSON.parse(readFileSync(manifest, 'utf8')).fonts ?? []) {
            if (typeof entry.sha256 === 'string') hashes.add(entry.sha256.toLowerCase());
        }
    }
    return hashes;
}

const localHashes = localFontHashes();
const leakedLocalFonts = fonts
    .filter(font =>
        localHashes.has(createHash('sha256').update(readFileSync(font.path)).digest('hex'))
    )
    .map(font => font.name);
const requiredLicenses = ['licenses/NOTICE.txt', 'licenses/OFL-1.1.txt'];
const missingLicenses = requiredLicenses.filter(
    name => !licenseFiles.some(file => file.name === name)
);
const failures = Object.entries(LIMITS)
    .filter(([metric, limit]) => metrics[metric] > limit)
    .map(([metric, limit]) => `${metric}: ${metrics[metric]} > ${limit}`);

if (leakedLocalFonts.length) {
    failures.push(`fontes de local-fonts/ présentes dans dist : ${leakedLocalFonts.join(', ')}`);
}
if (missingLicenses.length) {
    failures.push(`licences absentes de dist : ${missingLicenses.join(', ')}`);
}
if (unexpectedFontSubsets.length) {
    failures.push(`fontes hors sous-ensemble latin : ${unexpectedFontSubsets.join(', ')}`);
}

console.log(
    `Bundle: ${(metrics.totalBytes / 1_000_000).toFixed(2)} Mo, ` +
        `${metrics.fontFiles} fontes (${(metrics.fontBytes / 1_000_000).toFixed(2)} Mo), ` +
        `marge ${LIMITS.totalBytes - metrics.totalBytes} octets ; ` +
        `licences ${licenseFiles.length} fichiers ; ` +
        `${localHashes.size} empreintes locales contrôlées.`
);

if (failures.length) {
    throw new Error(`Budget du build dépassé :\n- ${failures.join('\n- ')}`);
}
