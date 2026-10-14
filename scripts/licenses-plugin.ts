import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Plugin } from 'vite';

/** Font and icon licenses shipped next to the build (OFL 1.1 §2 requires them with the fonts). */
export type LicenseFiles = Map<string, string>;

type Kind = 'OFL-1.1' | 'Apache-2.0';

const OFL_MARK = /^-+\s*\nSIL OPEN FONT LICENSE Version 1\.1/m;
const FONT_FILE = /\.(woff2?|ttf|otf)$/i;

function normalize(text: string) {
    return text
        .replace(/\r\n/g, '\n')
        .replace(/[ \t]+$/gm, '')
        .trim();
}

function licenseKind(text: string): Kind | null {
    if (OFL_MARK.test(text)) return 'OFL-1.1';
    if (/Apache License\s+Version 2\.0, January 2004/.test(text)) return 'Apache-2.0';
    return null;
}

/** Text before the license body: the copyright lines specific to this family. */
function copyrightHeader(text: string, kind: Kind) {
    if (kind === 'Apache-2.0') {
        // The holder sits in the appendix; skip the "[yyyy] [name of copyright owner]" template.
        const appendix = text.slice(text.indexOf('END OF TERMS AND CONDITIONS'));
        return (appendix.match(/^\s*Copyright (?![[{]yyyy).+$/gm) ?? [])
            .map(line => line.trim())
            .join('\n');
    }
    const start = text.search(OFL_MARK);
    return normalize(
        text
            .slice(0, start)
            .replace(/This Font Software is licensed under the SIL Open Font License[\s\S]*$/, '')
    );
}

function licenseBody(text: string, kind: Kind) {
    return normalize(kind === 'OFL-1.1' ? text.slice(text.search(OFL_MARK)) : text);
}

export function fontPackages(root: string): string[] {
    const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as {
        dependencies?: Record<string, string>;
    };
    return Object.keys(manifest.dependencies ?? {})
        .filter(name => /^@fontsource(-variable)?\//.test(name))
        .sort();
}

/** Family slug used by Fontsource asset names, e.g. "@fontsource/eb-garamond" → "eb-garamond". */
export const familySlug = (pkg: string) => pkg.split('/')[1];

export function collectLicenses(root: string): LicenseFiles {
    const files: LicenseFiles = new Map();
    const bodies = new Map<Kind, string>();
    const entries: string[] = [];

    for (const pkg of fontPackages(root)) {
        const directory = join(root, 'node_modules', pkg);
        let text: string;
        try {
            text = readFileSync(join(directory, 'LICENSE'), 'utf8');
        } catch {
            throw new Error(`Licence introuvable pour ${pkg} (node_modules/${pkg}/LICENSE).`);
        }
        const kind = licenseKind(text);
        if (!kind) throw new Error(`Licence non reconnue pour ${pkg} : ni OFL 1.1 ni Apache 2.0.`);
        const meta = JSON.parse(readFileSync(join(directory, 'package.json'), 'utf8')) as {
            version: string;
            author?: string | { name?: string };
        };
        const body = licenseBody(text, kind);
        let licenseFile = `${kind}.txt`;
        const shared = bodies.get(kind);
        if (shared === undefined) {
            bodies.set(kind, body);
            files.set(licenseFile, `${body}\n`);
        } else if (shared !== body) {
            // Never merge a text that differs from the shared one.
            licenseFile = `${familySlug(pkg)}-${kind}.txt`;
            files.set(licenseFile, `${body}\n`);
        }
        const author = typeof meta.author === 'string' ? meta.author : meta.author?.name;
        const header =
            copyrightHeader(text, kind) || (author ? `Copyright ${author}` : '(voir la licence)');
        entries.push(
            `${pkg} ${meta.version} — ${kind} — ${licenseFile}\n${header.replace(/^/gm, '    ')}`
        );
    }

    let icons = '';
    try {
        files.set(
            'carbon-icons.txt',
            readFileSync(join(root, 'licenses/carbon-icons.txt'), 'utf8')
        );
        icons =
            '\n\nIcônes · Icons\n\nCarbon icons 11.90.0 (sélection) — © IBM — Apache-2.0 — carbon-icons.txt\n';
    } catch {
        /* No icon license in this checkout: the fonts section stays complete. */
    }

    files.set(
        'NOTICE.txt',
        [
            'Atelier typographie — polices et icônes embarquées · bundled fonts and icons',
            '',
            'Chaque famille est distribuée avec cette application sous la licence indiquée ; le texte complet se trouve dans le fichier nommé.',
            'Each family ships with this application under the stated license; the full text is in the named file.',
            '',
            'Polices · Fonts',
            '',
            entries.join('\n\n'),
        ].join('\n') +
            icons +
            '\n'
    );
    return files;
}

/** Families of the Fontsource font files present in a build. */
export function bundledFontFamilies(fileNames: Iterable<string>): Set<string> {
    const families = new Set<string>();
    for (const name of fileNames) {
        if (!FONT_FILE.test(name)) continue;
        const base = name.replace(/^.*\//, '').replace(FONT_FILE, '');
        // Fontsource names: "<family>-latin-<weight>-<style>-<hash>"; otherwise drop the hash.
        families.add(
            base.includes('-latin') ? base.replace(/-latin.*$/, '') : base.replace(/-[\w-]{8}$/, '')
        );
    }
    return families;
}

export function licensesPlugin(): Plugin {
    let root = process.cwd();
    let files: LicenseFiles | null = null;
    const load = () => (files ??= collectLicenses(root));
    return {
        name: 'atelier-licenses',
        configResolved(config) {
            root = config.root;
        },
        configureServer(server) {
            server.middlewares.use('/licenses', (request, response, next) => {
                const name = request.url?.split('?')[0]?.replace(/^\//, '') ?? '';
                const content = load().get(name);
                if (!content) return next();
                response.setHeader('Content-Type', 'text/plain; charset=utf-8');
                response.end(content);
            });
        },
        generateBundle(_options, bundle) {
            const licensed = new Set(fontPackages(root).map(familySlug));
            const missing = [...bundledFontFamilies(Object.keys(bundle))].filter(
                family => !licensed.has(family)
            );
            if (missing.length) {
                this.error(
                    `Fontes sans licence connue dans le build : ${missing.join(', ')}. ` +
                        'Seules les fontes des paquets @fontsource déclarés dans dependencies sont autorisées.'
                );
            }
            for (const [name, source] of load()) {
                this.emitFile({ type: 'asset', fileName: `licenses/${name}`, source });
            }
        },
    };
}
