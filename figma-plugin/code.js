const WEIGHT = {
    regular: /^(regular|400|wght400)$/i,
    bold: /^(bold|700|wght700)$/i,
};

const SKIP = /^_/;

const MESSAGES = {
    fr: {
        noGlyphFrame:
            'Aucun frame glyphe. Importer le jeu FR, ou nommer les frames (n, é, space…).',
        expectedFile: 'Fichier attendu : atelier-figma.json (salle 11).',
        imported: (count, unit) => count + ' cadrans · grille ' + unit + ' px',
    },
    en: {
        noGlyphFrame:
            'No glyph frame found. Import the French set, or name the frames (n, é, space…).',
        expectedFile: 'Expected file: atelier-figma.json (room 11).',
        imported: (count, unit) =>
            count + (count === 1 ? ' em square' : ' em squares') + ' · ' + unit + ' px grid',
    },
};

function messagesFor(locale) {
    return locale === 'en' ? MESSAGES.en : MESSAGES.fr;
}

const NAMED = {
    space: ' ',
    period: '.',
    comma: ',',
    semicolon: ';',
    colon: ':',
    exclam: '!',
    question: '?',
    quotesingle: "'",
    quoteright: '’',
    guillemotleft: '«',
    guillemotright: '»',
    hyphen: '-',
    endash: '–',
    emdash: '—',
    ellipsis: '…',
    parenleft: '(',
    parenright: ')',
};

function decodeSvg(bytes) {
    return new TextDecoder('utf-8').decode(bytes);
}

function charFromName(name) {
    if (NAMED[name]) return NAMED[name];
    if ([...name].length === 1) return name;
    return null;
}

function charFromFrame(node) {
    const stored =
        typeof node.getPluginData === 'function' ? node.getPluginData('atelier-char').trim() : '';
    if ([...stored].length === 1) return stored;
    return charFromName((node.name || '').trim());
}

function isGlyphFrame(node) {
    if (node.type !== 'FRAME' && node.type !== 'COMPONENT' && node.type !== 'GROUP') {
        return false;
    }
    return charFromFrame(node) !== null;
}

function weightOf(name) {
    if (WEIGHT.regular.test(name)) return 'regular';
    if (WEIGHT.bold.test(name)) return 'bold';
    return null;
}

async function exportNode(node) {
    const bytes = await node.exportAsync({ format: 'SVG' });
    return decodeSvg(bytes);
}

async function collect() {
    const glyphs = {};
    const frames = figma.currentPage.findAll(isGlyphFrame);
    for (const frame of frames) {
        const char = charFromFrame(frame);
        if (char == null) continue;
        const slot = glyphs[char] || { advance: Math.round(frame.width) };
        const layers = await Promise.all(
            frame.children.map(async child => {
                const n = child.name.trim();
                if (SKIP.test(n)) return null;
                const w = weightOf(n);
                if (!w) return null;
                return [w, await exportNode(child)];
            })
        );
        for (const layer of layers) {
            if (layer) slot[layer[0]] = layer[1];
        }
        if (slot.regular || slot.bold) glyphs[char] = slot;
    }
    return {
        format: 'atelier-td-v1',
        familyName: figma.root.name || 'Atelier TD',
        glyphs,
    };
}

function paperPaint() {
    return [{ type: 'SOLID', color: { r: 0.902, g: 0.89, b: 0.859 } }];
}

function gridOf(unit) {
    return [
        {
            pattern: 'GRID',
            sectionSize: unit,
            visible: true,
            color: { r: 0.071, g: 0.067, b: 0.055, a: 0.14 },
        },
    ];
}

function ensureLayer(frame, name) {
    let node = frame.findOne(n => n.name === name);
    if (node) return node;
    node = figma.createFrame();
    node.name = name;
    node.fills = [];
    node.resize(Math.max(1, frame.width), Math.max(1, frame.height));
    frame.appendChild(node);
    return node;
}

function lockGuides(frame) {
    for (const child of frame.children) {
        if (child.name.startsWith('_')) child.locked = true;
    }
}

async function importPage(page) {
    const unit = page.grid && page.grid.unit ? page.grid.unit : 20;
    const groups = page.groups || [];
    let y = 80;
    const created = [];

    for (const group of groups) {
        const section = figma.createFrame();
        section.name = group.title;
        section.layoutMode = 'HORIZONTAL';
        section.layoutWrap = 'WRAP';
        section.primaryAxisSizingMode = 'FIXED';
        section.counterAxisSizingMode = 'AUTO';
        section.itemSpacing = 48;
        section.counterAxisSpacing = 48;
        section.paddingLeft = 40;
        section.paddingRight = 40;
        section.paddingTop = 48;
        section.paddingBottom = 40;
        section.fills = paperPaint();
        section.resize(1600, 200);
        section.x = 80;
        section.y = y;

        for (const g of group.glyphs || []) {
            if (!g.svg) continue;
            const frame = figma.createNodeFromSvg(g.svg);
            frame.name = g.name || g.char;
            frame.clipsContent = false;
            frame.layoutGrids = gridOf(unit);
            frame.setPluginData('atelier-char', g.char || '');
            lockGuides(frame);
            ensureLayer(frame, 'Regular');
            ensureLayer(frame, 'Bold');
            section.appendChild(frame);
            created.push(frame.name);
        }

        y += section.height + 64;
    }

    return created.length;
}

figma.showUI(__html__, { width: 380, height: 280 });

figma.ui.onmessage = async msg => {
    try {
        const copy = messagesFor(msg.locale);
        if (msg.type === 'export') {
            const bundle = await collect();
            const count = Object.keys(bundle.glyphs).length;
            if (!count) {
                figma.ui.postMessage({
                    type: 'error',
                    text: copy.noGlyphFrame,
                });
                return;
            }
            figma.ui.postMessage({ type: 'bundle', bundle });
            return;
        }
        if (msg.type === 'import') {
            const page = msg.page;
            if (!page || page.format !== 'atelier-td-figma-v1' || !page.groups) {
                figma.ui.postMessage({
                    type: 'error',
                    text: copy.expectedFile,
                });
                return;
            }
            const n = await importPage(page);
            figma.ui.postMessage({
                type: 'ok',
                text: copy.imported(n, page.grid && page.grid.unit),
            });
        }
    } catch (err) {
        figma.ui.postMessage({
            type: 'error',
            text: err instanceof Error ? err.message : String(err),
        });
    }
};
