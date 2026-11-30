import type { BookFinish } from '../data/book-anatomy';

// The same original artwork wraps from head to fore-edge to tail in both renderers.
const urls = new Map<BookFinish, string>();
const atlasWidth = 1536;
const atlasHeight = 128;

function sprinkled() {
    let seed = 823;
    function random() {
        seed = (1664525 * seed + 1013904223) >>> 0;
        return seed / 4294967296;
    }
    const inks = ['#344951', '#984d36', '#bd853e'];
    const drops = [];
    for (let i = 0; i < 2000; i++) {
        const x = Math.round(random() * atlasWidth);
        const y = Math.round(random() * atlasHeight);
        const r = (0.5 + random() ** 2 * 3).toFixed(1);
        drops.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="${inks[i % 3]}"/>`);
    }
    return '<rect width="100%" height="100%" fill="#ebdbb6"/>' + drops.join('');
}

function gardenStencil() {
    const sprigs = [];
    for (let x = -75; x < atlasWidth; x += 94) {
        sprigs.push(`<g transform="translate(${x},0)"><path d="M0 128Q23 88 55 67T96 5" stroke="#efdea2" stroke-width="3" fill="none"/>
        <path d="M18 101Q-1 92 2 69Q23 78 18 101ZM31 86Q37 62 56 53Q53 78 31 86ZM53 69Q35 54 38 36Q54 43 53 69ZM67 53Q71 27 91 22Q85 44 67 53Z" fill="#efdea2"/>
        <g fill="#e57a58"><circle cx="23" cy="48" r="7"/><circle cx="15" cy="51" r="4"/><circle cx="29" cy="40" r="4"/><circle cx="79" cy="85" r="6"/><circle cx="86" cy="81" r="4"/></g></g>`);
    }
    return '<rect width="100%" height="100%" fill="#163c3d"/>' + sprigs.join('');
}

function riverPanorama() {
    const peaks = [];
    for (let x = -90; x < atlasWidth; x += 136) {
        peaks.push(
            `<path d="M${x} 99l61-61 33 29 24-19 48 51Z" fill="#998f9e"/><path d="M${x + 39} 63l22-25 20 17-19-6-8 9-4-3Z" fill="#f8dab8"/>`
        );
    }
    const trees = [];
    for (let i = 0; i < 54; i++) {
        const x = i * 29 + 10 * Math.sin(i * 3);
        const y = 86 + 12 * Math.cos(i * 0.21);
        const h = 8 + 18 * Math.sin(i * 1.31) ** 2;
        trees.push(
            `<path d="M${x} ${y - h}l-5 ${h * 0.65}h2l-5 ${h * 0.35}h16l-5 ${-h * 0.35}h2Z"/>`
        );
    }
    return `<defs><linearGradient id="dawn" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#706883"/><stop offset=".52" stop-color="#e0aba1"/><stop offset="1" stop-color="#f4d9aa"/></linearGradient></defs>
    <rect width="100%" height="100%" fill="url(#dawn)"/><circle cx="820" cy="35" r="23" fill="#fee5b6"/>
    ${peaks.join('')}<path d="M0 84Q120 72 240 90T480 87T720 88T960 91T1200 82T1536 82V128H0Z" fill="#566977"/>
    <g fill="#314d51">${trees.join('')}</g>
    <path d="M0 101Q140 83 290 103T580 101T870 100T1160 101T1536 97V128H0Z" fill="#314d51"/>
    <path d="M0 122Q170 108 315 122T612 121T894 118T1220 119T1536 120" fill="none" stroke="#b4c7b7" stroke-width="4"/>
    <g fill="none" stroke="#3c4650" stroke-width="2"><path d="M719 30q5-2 10 3q4-6 12-6m-47 11q4-2 8 2q4-5 9-5"/></g>`;
}

export function bookEdgeUrl(finish: BookFinish) {
    const cached = urls.get(finish);
    if (cached) return cached;
    const designs: Record<BookFinish, () => string> = {
        natural: () => '<rect width="100%" height="100%" fill="#dfcfae"/>',
        sprinkled,
        stencil: gardenStencil,
        panorama: riverPanorama,
    };
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${atlasWidth}" height="${atlasHeight}" viewBox="0 0 ${atlasWidth} ${atlasHeight}" preserveAspectRatio="none">${designs[finish]()}</svg>`;
    const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    urls.set(finish, url);
    return url;
}
