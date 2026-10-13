// Research artifact only; does not alter the Anatomy room or its verified annotations.
// Run with the repository's Portly workflow. Node >= 22.18 for type stripping.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { URL } from 'node:url';
import { log } from 'node:console';
import { ANATOMY_TERMS } from '../../src/data/anatomy.ts';
import { ANATOMY_ANNOTATION_REGISTRY } from '../../src/data/anatomy-annotations.ts';

const require = createRequire(import.meta.url);
const { create } = require('fontkit');
const output = new URL('./anatomy-variations-2026-10-11.html', import.meta.url);
const names = {
    'eb-garamond': 'EB Garamond',
    'libre-baskerville': 'Libre Baskerville',
    'bodoni-moda': 'Bodoni Moda',
    'roboto-slab': 'Roboto Slab',
    jost: 'Jost',
    'source-sans-3': 'Source Sans 3',
    'source-serif-4': 'Source Serif 4',
    inter: 'Inter',
    fraunces: 'Fraunces',
    'libre-franklin': 'Libre Franklin',
};
const faceNames = {
    garamond: 'EB Garamond',
    baskerville: 'Libre Baskerville',
    didot: 'Bodoni Moda',
    slab: 'Roboto Slab',
    futura: 'Jost',
    frutiger: 'Source Sans 3',
    gill: 'Source Sans 3',
    times: 'Source Serif 4',
    helvetica: 'Inter',
};
const terms = {
    stem: 'Aste',
    bowl: 'Panse',
    serif: 'Empattement',
    shoulder: 'Épaule',
    terminal: 'Terminaison',
    crossbar: 'Barre',
    ear: 'Oreille',
    loop: 'Boucle',
    tail: 'Queue',
    counter: 'Contrepoinçon',
    aperture: 'Ouverture',
    sidebearing: 'Approche',
    ascender: 'Hampe',
    descender: 'Jambage inférieur',
    baseline: 'Ligne de base',
    xheight: 'Hauteur d’x',
    capheight: 'Hauteur de capitale',
};
const sources = {
    culture: {
        label: 'Ministère de la Culture · Anatomie de la lettre',
        url: 'https://garamond.culture.gouv.fr/fr/anatomie-de-la-lettre',
        note: 'Vocabulaire français et coexistence de plusieurs terminologies.',
    },
    mono: {
        label: 'Monotype / Fontsmith · Typographic terms',
        url: 'https://www.monotype.com/resources/typographic-terms',
        note: 'Raccord, terminaison, ouverture, liaison, queue et dépassement optique.',
    },
    nbr: {
        label: 'NBR Type · Anatomie de la typographie',
        url: 'https://noirblancrouge.com/fr/anatomie-de-la-typographie/',
        note: 'Formes des barres, épaules, terminaisons et différences de contraste.',
    },
    jost: {
        label: 'indestructible type · Jost',
        url: 'https://indestructibletype.com/Jost.html',
        note: 'Le créateur distingue Jost de Futura et décrit son a alternatif à un étage.',
    },
    fraunces: {
        label: 'Undercase Type · Fraunces',
        url: 'https://fraunces.undercase.xyz/',
        note: 'Les axes SOFT, opsz et WONK modifient le dessin ; WONK substitue notamment h, n et m au-delà des petits corps optiques.',
    },
};
const cache = new Map();
function specimen(name, chars, options = {}) {
    const style = options.italic ? 'italic' : 'normal';
    const modulePath = `@fontsource/${name}/files/${name}-latin-400-${style}.woff2`;
    if (!cache.has(modulePath)) {
        const bytes = readFileSync(require.resolve(modulePath));
        cache.set(modulePath, {
            font: create(bytes),
            sha256: createHash('sha256').update(bytes).digest('hex'),
        });
    }
    const entry = cache.get(modulePath);
    const font = entry.font;
    const run = font.layout(chars);
    if (run.glyphs.some(g => g.id === 0)) throw new Error(`Missing glyph in ${name}: ${chars}`);
    let advance = 0;
    const paths = run.glyphs.map((g, i) => {
        const position = run.positions[i];
        const value = {
            id: g.id,
            x: advance + position.xOffset,
            y: position.yOffset,
            d: g.path.toSVG(),
        };
        advance += position.xAdvance;
        return value;
    });
    return {
        name: names[name] + (options.italic ? ' italique' : ''),
        chars,
        label: options.label ?? '',
        file: modulePath,
        sha256: entry.sha256,
        upm: font.unitsPerEm,
        xHeight: font.xHeight,
        capHeight: font.capHeight,
        advance,
        paths,
        features: font.availableFeatures,
    };
}
const s = specimen;
const studies = [
    {
        id: 'empattements',
        title: 'Un empattement, plusieurs constructions',
        scale: 'cap',
        sources: ['mono'],
        prompt: 'Suivre le raccord entre l’aste et la base. Comparer la finesse, la largeur et la courbure de l’empattement, puis son absence.',
        integration:
            'Enrichir les trois comparaisons existantes sur I par une vue simultanée à quatre fontes.',
        specimens: [
            s('eb-garamond', 'I'),
            s('bodoni-moda', 'I'),
            s('roboto-slab', 'I'),
            s('inter', 'I'),
        ],
    },
    {
        id: 'g',
        title: 'Le g : panse, liaison, boucle, oreille',
        scale: 'x',
        sources: ['mono', 'culture'],
        prompt: 'Suivre le trajet du trait depuis la panse jusqu’au bas de la lettre. Distinguer les deux étages de Garamond et Baskerville du dessin à un étage de Jost ; observer séparément l’oreille et la liaison.',
        integration:
            'Priorité : annoter les variations des notions Oreille et Boucle, puis comparer les quatre dessins.',
        specimens: [
            s('eb-garamond', 'g'),
            s('libre-baskerville', 'g'),
            s('source-sans-3', 'g'),
            s('jost', 'g'),
        ],
    },
    {
        id: 'queues',
        title: 'Le Q : où commence et où sort la queue ?',
        scale: 'cap',
        sources: ['mono'],
        prompt: 'Comparer le départ du trait par rapport à la contreforme, son franchissement du contour et son extension sous la ligne de base.',
        integration:
            'Le Q de Bodoni Moda est déjà proposé comme variation mais sa queue n’a pas d’annotation vérifiée. Ajouter EB Garamond à la comparaison Bodoni / Fraunces existante.',
        specimens: [
            s('eb-garamond', 'Q'),
            s('libre-baskerville', 'Q'),
            s('bodoni-moda', 'Q'),
            s('fraunces', 'Q'),
        ],
    },
    {
        id: 'terminaisons',
        title: 'Terminaisons : arrondir, effiler, couper',
        scale: 'x',
        sources: ['mono', 'culture'],
        prompt: 'Regarder l’extrémité supérieure du a et la sortie du r. Nommer la forme effectivement observée : ronde, effilée ou coupée. Ne pas appliquer un seul type de terminaison à toute la famille.',
        integration:
            'Nouvelle étude : les exemples c, s et f actuels changent à la fois de lettre et de fonte. Garder ar constant isole mieux les différences de dessin.',
        specimens: [
            s('eb-garamond', 'ar'),
            s('bodoni-moda', 'ar'),
            s('source-serif-4', 'ar'),
            s('inter', 'ar'),
        ],
    },
    {
        id: 'ouvertures',
        title: 'c et e : le passage vers l’extérieur',
        scale: 'x',
        sources: ['mono'],
        prompt: 'Comparer les extrémités du c, puis le passage sous la barre du e. Séparer l’ouverture de la taille du blanc intérieur.',
        integration:
            'Compléter les deux études c et e par une série commune : hauteur d’x et caractères identiques.',
        specimens: [
            s('eb-garamond', 'ce'),
            s('libre-baskerville', 'ce'),
            s('source-sans-3', 'ce'),
            s('inter', 'ce'),
        ],
    },
    {
        id: 'epaules',
        title: 'n et m : courbes et raccords',
        scale: 'x',
        sources: ['nbr'],
        prompt: 'Observer le sommet de l’épaule, la hauteur du raccord à l’aste et la répétition du rythme dans m.',
        integration:
            'Nouvelle étude : rétablir le m de Source Serif 4 déjà prévu et comparer le même n dans plusieurs fontes.',
        specimens: [
            s('eb-garamond', 'nm'),
            s('libre-baskerville', 'nm'),
            s('source-serif-4', 'nm'),
            s('jost', 'nm'),
        ],
    },
    {
        id: 'barres',
        title: 'La position des barres',
        scale: 'cap',
        sources: ['nbr'],
        prompt: 'Comparer la hauteur des traverses de A et H dans chaque fonte, puis d’une fonte à l’autre. Le contour des capitales reste à hauteur égale par défaut.',
        integration:
            'Nouvelle étude : prolonger l’exemple de A déjà présent avec une comparaison de la même lettre.',
        specimens: [
            s('eb-garamond', 'AH'),
            s('libre-baskerville', 'AH'),
            s('bodoni-moda', 'AH'),
            s('jost', 'AH'),
        ],
    },
    {
        id: 'contraste',
        title: 'o : contraste et orientation',
        scale: 'x',
        sources: ['nbr'],
        prompt: 'Repérer les portions les plus fines et les plus épaisses. Comparer leur position autour de l’ovale sans confondre contraste, graisse et chasse.',
        integration: 'Nouvelle étude transversale : relier la panse, le délié et l’axe du dessin.',
        specimens: [
            s('eb-garamond', 'o'),
            s('libre-baskerville', 'o'),
            s('bodoni-moda', 'o'),
            s('inter', 'o'),
        ],
    },
    {
        id: 'a',
        title: 'Le a : vérifier le dessin, pas le nom de référence',
        scale: 'x',
        sources: ['jost'],
        prompt: 'Comparer le romain et l’italique d’EB Garamond : la construction change. Le Jost romain embarqué a deux étages ; il ne remplace pas un Futura pour montrer un a à un étage.',
        integration:
            'Le créateur annonce un a alternatif, mais le WOFF2 latin installé de Jost expose seulement kern et tnum. Pour une alternative, il faut un fichier qui la contient et un moteur qui applique sa fonction OpenType.',
        specimens: [s('eb-garamond', 'a'), s('eb-garamond', 'a', { italic: true }), s('jost', 'a')],
    },
    {
        id: 'proportions',
        title: 'Même corps, hauteurs différentes',
        scale: 'em',
        sources: ['culture'],
        prompt: 'À corps identique, comparer les proportions de H, x et h. Passer à hauteur d’x égale pour voir ce que la normalisation masque.',
        integration:
            'Nouvelle étude métrique commune : relier hauteur d’x, capitale et hampe. Les chiffres ci-dessous proviennent des fichiers.',
        specimens: [
            s('eb-garamond', 'Hxh'),
            s('libre-baskerville', 'Hxh'),
            s('source-sans-3', 'Hxh'),
            s('inter', 'Hxh'),
        ],
    },
];
const variants = ANATOMY_TERMS.flatMap(t =>
    t.examples.filter(e => e.role === 'variant').map(e => ({ term: t.id, ...e }))
);
const registered = variants.filter(e =>
    ANATOMY_ANNOTATION_REGISTRY.some(
        a => a.term === e.term && a.faceId === e.faceId && a.glyph === e.char
    )
);
const hidden = ANATOMY_TERMS.map(t => ({
    term: terms[t.id],
    ...t.examples.find(e => e.id === 'variantB'),
}));
const jost = studies.find(t => t.id === 'a').specimens[2];
if (jost.features.some(f => /^(ss|cv|salt|aalt)/.test(f)))
    throw new Error('Jost feature inventory changed; recheck research conclusion');
const audit = {
    date: '2026-10-11',
    terms: ANATOMY_TERMS.length,
    totalExamples: ANATOMY_TERMS.reduce((n, t) => n + t.examples.length, 0),
    variants: variants.length,
    registeredVariants: registered.length,
    registry: ANATOMY_ANNOTATION_REGISTRY.length,
    hiddenVariants: hidden,
};
const escape = value =>
    String(value)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;');
const links = ids =>
    ids
        .map(
            id =>
                `<a href="${sources[id].url}" target="_blank" rel="noreferrer">${escape(sources[id].label)}</a>`
        )
        .join(' · ');
function plate(sp, scale) {
    const numerator = scale === 'em' ? 145 : scale === 'cap' ? 110 : 75;
    const denominator = scale === 'em' ? sp.upm : scale === 'cap' ? sp.capHeight : sp.xHeight;
    const factor = numerator / denominator;
    const left = (340 - sp.advance * factor) / 2;
    return `<svg viewBox="0 0 340 230" role="img" aria-label="${escape(sp.chars + ' · ' + sp.name + ' ' + sp.label)}"><line x1="12" x2="328" y1="165" y2="165" stroke="currentColor" opacity=".2"/><g transform="translate(${left} 165) scale(${factor} ${-factor})">${sp.paths.map(p => `<path d="${p.d}" transform="translate(${p.x} ${p.y})"/>`).join('')}</g></svg>`;
}
const plex = readFileSync(
    require.resolve('@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff2')
).toString('base64');
const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Anatomie — Recherche sur les variations</title><style>
@font-face{font-family:Plex;src:url(data:font/woff2;base64,${plex}) format('woff2');font-weight:400;font-display:swap}*{box-sizing:border-box}body{margin:0;background:#e6e3db;color:#12110e;font-family:Plex,system-ui,sans-serif;line-height:1.5}main{max-width:1440px;margin:auto;padding:32px}header{border-bottom:1px solid #12110e55;padding-bottom:26px}.eyebrow{font-size:12px;text-transform:uppercase;letter-spacing:.16em;color:#625e56}h1{font-size:clamp(32px,5vw,62px);font-weight:400;line-height:1.08;letter-spacing:-.035em;margin:16px 0}h2{font-size:25px;line-height:1.2;font-weight:400;margin:0 0 14px}p{max-width:84ch;margin:12px 0}.intro{font-size:19px;max-width:65ch}.audit{display:flex;gap:36px;flex-wrap:wrap;margin:26px 0}.audit span{display:block;color:#625e56;font-size:14px}.audit strong{font-weight:400;font-size:38px}.note{border-left:3px solid #9a1730;padding-left:16px}a{color:inherit;text-underline-offset:4px}a:hover{color:#9a1730}.controls{display:flex;gap:20px;flex-wrap:wrap;align-items:end;padding:22px 0}label{display:grid;gap:6px;font-size:14px}select{font:inherit;min-height:44px;border:1px solid #625e56;padding:8px 36px 8px 10px;background:transparent;color:inherit;border-radius:0}a:focus-visible,select:focus-visible,summary:focus-visible{outline:2px solid #9a1730;outline-offset:4px}section.study{padding:30px 0 35px;border-top:1px solid #12110e44}.study .index{display:block;color:#625e56;font-size:13px;letter-spacing:.12em;margin-bottom:12px}.specimens{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));margin:20px 0 0;border-top:1px solid #12110e33;border-bottom:1px solid #12110e33}figure{margin:0;padding:0 16px 16px;border-right:1px solid #12110e33;min-width:0}figure:last-child{border:0}svg{width:100%;height:auto;display:block;fill:currentColor}figcaption{font-size:15px}.meta{display:block;color:#625e56;font-size:12px;margin-top:5px;overflow-wrap:anywhere}.sources{font-size:13px;color:#625e56}.integration{font-size:14px;color:#3c3933}details{margin:18px 0}summary{cursor:pointer;min-height:44px;padding:10px 0}table{border-collapse:collapse;width:100%;font-size:14px}td,th{text-align:left;padding:10px 8px;border-bottom:1px solid #12110e33}footer{border-top:1px solid #12110e55;padding-top:26px;margin-top:24px}footer li{margin:12px 0}code{font-size:12px;overflow-wrap:anywhere}[hidden]{display:none!important}@media(max-width:900px){.specimens{grid-template-columns:repeat(2,minmax(0,1fr))}figure:nth-child(2n){border-right:0}figure:nth-child(n+3){border-top:1px solid #12110e33}}@media(max-width:520px){main{padding:20px}.controls{display:grid}.controls select{width:100%}.audit{gap:22px}.specimens{grid-template-columns:1fr}figure{border-right:0;border-top:1px solid #12110e33}figure:first-child{border-top:0}svg{max-width:330px;margin:auto}.intro{font-size:17px}}@media print{.controls{display:none}section.study{break-inside:avoid}.specimens{grid-template-columns:repeat(4,minmax(0,1fr))}body{background:white}main{padding:0}}
</style></head><body><main><header><div class="eyebrow">Atelier · Anatomie · Recherche du 11 octobre 2026</div><h1>Une lettre.<br>Plusieurs constructions.</h1><p class="intro">Dix planches pour compléter les variations du cours. Les dessins proviennent des fichiers de fontes installés dans le projet ; les références documentent le vocabulaire et les intentions des créateurs.</p><div class="audit"><div><strong>${audit.totalExamples}</strong><span>exemples prévus</span></div><div><strong>${hidden.length}</strong><span>variations masquées</span></div><div><strong>${variants.length - registered.length}</strong><span>variations sans annotation</span></div></div><p class="note">Le manque vient d’abord de la couverture du cours : la seconde variation de chaque notion est filtrée à l’affichage. Le registre de repères contient ${audit.registry} exemples canoniques, tous en EB Garamond. Les ${variants.length} variations n’y sont pas enregistrées.</p><details><summary>Voir les 17 variations déjà prévues mais masquées</summary><table><thead><tr><th>Notion</th><th>Caractère</th><th>Fichier utilisé</th></tr></thead><tbody>${hidden.map(e => `<tr><td>${e.term}</td><td>${e.char}</td><td>${faceNames[e.faceId] ?? e.faceId}</td></tr>`).join('')}</tbody></table><p class="meta">Constat de code : src/data/anatomy.ts ; src/lib/anatomy-selection.ts, studyExamplesFor ; src/data/anatomy-annotations.ts. Le filtre est également couvert par un test : sa suppression doit être un choix pédagogique explicite.</p></details></header><div class="controls"><label>Planche<select id="study"><option value="all">Toutes les comparaisons</option>${studies.map((t, i) => `<option value="${t.id}">${String(i + 1).padStart(2, '0')} · ${t.title}</option>`).join('')}</select></label><label>Échelle des contours<select id="scale"><option value="recommended">Adaptée à la comparaison</option><option value="em">Corps identique</option><option value="x">Hauteur d’x égale</option><option value="cap">Hauteur de capitale égale</option></select></label></div><div id="plates">${studies.map((t, i) => `<section class="study" id="${t.id}" data-study="${t.id}"><span class="index">${String(i + 1).padStart(2, '0')} / ${studies.length} · <span class="scale-label">${t.scale === 'em' ? 'Corps identique' : t.scale === 'x' ? 'Hauteur d’x égale' : 'Hauteur de capitale égale'}</span></span><h2>${t.title}</h2><p>${t.prompt}</p><div class="specimens">${t.specimens.map((sp, j) => `<figure data-index="${j}"><div class="drawing">${plate(sp, t.scale)}</div><figcaption>${sp.name}${sp.label ? ' · ' + sp.label : ''}<span class="meta">${sp.chars} · x ${((100 * sp.xHeight) / sp.upm).toFixed(1)} % em · H ${((100 * sp.capHeight) / sp.upm).toFixed(1)} % em</span></figcaption></figure>`).join('')}</div><p class="integration">${t.integration}</p><p class="sources">Référence : ${links(t.sources)}.</p></section>`).join('')}</div><footer><h2>Ce que cette recherche établit</h2><ol><li>Rétablir la seconde variation ne suffit pas : il faut isoler et vérifier les parties anatomiques sur chaque contour précis.</li><li>Prioriser les queues de Q, les terminaisons et le g : ces formes offrent des différences visibles et évitent une série de variantes presque identiques.</li><li>Compléter ensuite avec épaules, barres, contraste et proportions. Les dix planches combinent prolongements des comparaisons existantes et nouvelles études ; elles ne sont pas dix ajouts intégrés.</li><li>Identifier la fonte et la coupe réelles. Un substitut de Futura, Didot ou Helvetica ne garantit pas leur anatomie. Une police locale doit être validée séparément.</li></ol><p class="note">Planche de recherche, non intégrée au cours. Les contours et les métriques sont extraits des fichiers ; les zones anatomiques rouges restent à vérifier avant intégration. Les sources n’attribuent pas toutes les formes montrées à ces fontes : les comparaisons sont des propositions éditoriales fondées sur leurs contours.</p><h2>Références consultées</h2><ul>${Object.values(
    sources
)
    .map(
        ref =>
            `<li><a href="${ref.url}" target="_blank" rel="noreferrer">${ref.label}</a><br><span class="meta">${ref.note}</span></li>`
    )
    .join(
        ''
    )}</ul><details><summary>Fichiers, empreintes et méthode</summary><p>Fontkit lit chaque WOFF2 et compose les signes avec ses fonctions par défaut. Le corps est normalisé par unitsPerEm ; les autres modes par les métriques xHeight et capHeight. La graisse des fichiers statiques est 400. Aucun fichier de police locale de l’utilisateur n’est inclus. Les fontes affichées sont les fontes OFL déjà installées ; aucun fichier complet de spécimen supplémentaire n’est embarqué.</p><p>L’interface incorpore IBM Plex Sans, sous SIL Open Font License. </p><pre style="white-space:pre-wrap;font-size:12px">${escape(readFileSync(require.resolve('@fontsource/ibm-plex-sans/LICENSE'), 'utf8'))}</pre><p></p>${[...cache].map(([path, value]) => `<p><code>${path}<br>SHA-256 ${value.sha256}</code></p>`).join('')}</details></footer></main><script type="application/json" id="research-data">${JSON.stringify(studies).replaceAll('<', '\\u003c')}</script><script>
const studies=JSON.parse(document.getElementById('research-data').textContent);
const labels={em:'Corps identique',x:'Hauteur d’x égale',cap:'Hauteur de capitale égale'};
document.getElementById('study').addEventListener('change',event=>{document.querySelectorAll('.study').forEach(section=>section.hidden=event.target.value!=='all'&&section.dataset.study!==event.target.value)});
document.getElementById('scale').addEventListener('change',event=>{studies.forEach(study=>{const section=document.getElementById(study.id);const mode=event.target.value==='recommended'?study.scale:event.target.value;section.querySelector('.scale-label').textContent=labels[mode];section.querySelectorAll('figure').forEach((figure,index)=>{const sp=study.specimens[index];const factor=(mode==='em'?145:mode==='cap'?110:75)/(mode==='em'?sp.upm:mode==='cap'?sp.capHeight:sp.xHeight);figure.querySelector('svg > g').setAttribute('transform','translate('+((340-sp.advance*factor)/2)+' 165) scale('+factor+' '+(-factor)+')')})})});
</script></body></html>`;
writeFileSync(output, html);
writeFileSync(
    new URL('./anatomy-variations-2026-10-11.json', import.meta.url),
    JSON.stringify({ audit, sources, studies }, null, 2) + '\n'
);
log(
    JSON.stringify(
        {
            output: output.pathname,
            audit: { ...audit, hiddenVariants: hidden.length },
            studies: studies.length,
            specimens: studies.reduce((n, t) => n + t.specimens.length, 0),
        },
        null,
        2
    )
);
