import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative, resolve } from 'node:path';

const DIST_DIR = resolve('dist');
const LIMITS = {
    // Oct. 2026: concept search/objectives/links add 10,007 bytes to H3's
    // 3,597,084-byte distribution; Specimen A/B adds a measured 8,591 bytes
    // (3,615,682); its IndexedDB persistence adds 4,738 bytes (3,620,420).
    // Swapping and the PNG exporter add 4,885 bytes (3,625,305).
    // PDF export and asynchronous download cleanup add 3,249 bytes (now 3,628,554).
    // Nov. 2026: Shell redesign + theme switcher, TypeFamiliesGuide, AnatomyPanorama + Quiz,
    // TypeScaleStudio, PairingApplications, and BezierGlyphEditor (curvature combs + live
    // master editing) add 103,677 bytes across lazy-loaded rooms (now 3,732,231).
    // The in-browser variable font compiler (glyf/gvar/fvar/HVAR/STAT writer), the pen-tool
    // geometry and the rebuilt glyph editor (insert/delete/convert, master mirroring,
    // zoom, bilingual copy) add a measured 35,890 bytes (now 3,768,121).
    // Glyph creation (starting points, derivation, structure-preserving automatic Bold,
    // whole-contour tools in the editor, master repair, bilingual copy) adds a measured
    // 24,217 bytes (now 3,792,338).
    // No additional font files are shipped.
    // Preserve the existing 2,916-byte margin and the separate font limits.
    // 2026-11: measured 4,147,571 bytes with the isolated Effect UI specimen
    // (catalogue included), the drawing sheets, guided lessons and animated book.
    // This is 355,233 bytes over the previous build, inside the 500 KiB pilot envelope.
    // Accessible tabs, navigation, source links and system colors add 1,591 bytes.
    // Measured at 4,151,621 bytes, still within the pilot envelope above.
    // 2026-12 dependency upgrade: React/React DOM 19.3.1 add about 29 KB, Vite 8.4's
    // chunking saves about 9 KB. Measured at 4,172,355 bytes; keep the 553-byte margin.
    // Bilingual drawing exercises, accent construction, kerning practice and Italic export
    // add about 16.4 KB of JS/text/CSS, without shipping another font.
    // 2026-12 (0.6): removed 28 duplicate .woff files (-584,584 B) and deferred unopened
    // room French i18n + Google Fonts catalogue out of cold load (entry JS 649 KB -> 436 KB).
    // Measured at ~3,613,800 B total (40 .woff2 = 858,312 B) and ~435,900 B entry JS.
    // Keep an explicit ~150 KB V1 reserve (0.2-0.5 storage/export/sync, 1.2/1.9 UI, 4.10 GPOS)
    // and lock in zero duplicate .woff binaries so the 584 KB gain cannot silently erode.
    totalBytes: 3_765_000,
    entryJsBytes: 470_000,
    fontBytes: 900_000,
    fontFiles: 40,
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
const indexHtml = readFileSync(join(DIST_DIR, 'index.html'), 'utf8');
const entryJsRef = indexHtml.match(/<script[^>]+type="module"[^>]+src="\.\/([^"]+)"/)?.[1];
const entryJsFile = files.find(file => file.name === entryJsRef);
const metrics = {
    totalBytes: files
        .filter(file => !licenseFiles.includes(file))
        .reduce((total, file) => total + file.bytes, 0),
    entryJsBytes: entryJsFile?.bytes ?? 0,
    fontBytes: fonts.reduce((total, file) => total + file.bytes, 0),
    fontFiles: fonts.length,
};
const duplicateWoffFiles = fonts
    .filter(font => extname(font.path) === '.woff')
    .map(font => font.name);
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
if (duplicateWoffFiles.length) {
    failures.push(`doublons .woff présents dans dist : ${duplicateWoffFiles.join(', ')}`);
}
if (!entryJsFile) {
    failures.push('script d’entrée introuvable dans dist/index.html');
}

console.log(
    `Bundle: ${(metrics.totalBytes / 1_000_000).toFixed(2)} Mo ` +
        `(entrée ${(metrics.entryJsBytes / 1_000).toFixed(1)} Ko), ` +
        `${metrics.fontFiles} fontes (${(metrics.fontBytes / 1_000_000).toFixed(2)} Mo), ` +
        `marge ${LIMITS.totalBytes - metrics.totalBytes} octets ; ` +
        `licences ${licenseFiles.length} fichiers ; ` +
        `${localHashes.size} empreintes locales contrôlées.`
);

if (failures.length) {
    throw new Error(`Budget du build dépassé :\n- ${failures.join('\n- ')}`);
}
