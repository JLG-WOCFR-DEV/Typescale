// Lecture seule. Les fiches décrivent les dépendances, SUIVI enregistre l'avancement.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { argv } from 'node:process';

const directory = new URL('./', import.meta.url);
const read = file => readFileSync(new URL(file, directory), 'utf8');
const tasks = new Map();
const files = readdirSync(directory)
    .filter(name => /^\d+-.*\.md$/.test(name))
    .sort();
for (const file of files) {
    const lot = Number.parseInt(file, 10);
    for (const section of read(file)
        .split(/^<a id="/m)
        .slice(1)) {
        const anchor = section.split('"')[0];
        const header = section.match(/^## (\d+\.\d+) — (.+)$/m);
        assert(header, file + ' — titre introuvable pour ' + anchor);
        const [, id, title] = header;
        assert.equal(Number.parseInt(id, 10), lot, 'Lot incorrect pour ' + id);
        assert.equal(anchor, 'ticket-' + id.replace('.', '-'), 'Ancre incorrecte pour ' + id);
        assert(!tasks.has(id), 'Ticket en double ' + id);
        const prerequisites = section.match(/^\*\*Dépend de\*\* (.+)\.$/m);
        assert(
            prerequisites || section.includes('**Aucun prérequis.**'),
            'Prérequis absents ' + id
        );
        assert(section.includes('**Preuve attendue**'), 'Preuve attendue absente ' + id);
        tasks.set(id, {
            link: '[' + title + '](' + file + '#' + anchor + ')',
            deps: prerequisites ? prerequisites[1].split(', ') : [],
            fallback: section.includes('**Repli** — '),
        });
    }
}
const states = new Set(['À faire', 'En cours', 'À vérifier', 'Bloqué', 'Replié', 'Validé']);
const closed = new Set(['Replié', 'Validé']);
const ranks = new Set();
for (const row of read('SUIVI.md')
    .split('\n')
    .filter(line => /^\|\s*\d+\./.test(line))) {
    const [, id, link, deps, size, milestone, state, proof] = row
        .split('|')
        .map(cell => cell.trim());
    const task = tasks.get(id);
    assert(task && !task.state, 'Ligne inconnue ou en double ' + id);
    assert.equal(link, task.link, 'Titre ou lien différent ' + id);
    assert.equal(deps, task.deps.join(', ') || 'aucun prérequis', 'Dépendances différentes ' + id);
    assert(states.has(state), 'État inconnu ' + id);
    if (closed.has(state)) assert(proof && proof !== '—', 'Validation sans preuve ' + id);
    assert(['S', 'M', 'L'].includes(size), 'Taille inconnue ' + id);
    if (size === 'L' || state === 'Replié') assert(task.fallback, 'Repli absent ' + id);
    const rank = milestone.match(/^V(\d+) · (\d+)$/);
    assert(rank || milestone === 'Après', 'Jalon inconnu ' + id);
    assert(!rank || !ranks.has(milestone), 'Rang en double ' + milestone);
    ranks.add(milestone);
    Object.assign(task, {
        state,
        size,
        milestone,
        version: rank ? Number(rank[1]) : Infinity,
        rank: rank ? Number(rank[2]) : Infinity,
    });
}
const visited = new Set();
const visiting = new Set();
function visit(id) {
    if (visited.has(id)) return;
    assert(!visiting.has(id), 'Cycle ' + [...visiting, id].join(' → '));
    const task = tasks.get(id);
    assert(task?.state, 'Ticket inconnu ou absent du suivi ' + id);
    visiting.add(id);
    for (const dep of task.deps) visit(dep);
    visiting.delete(id);
    visited.add(id);
}
for (const id of tasks.keys()) visit(id);
const all = [...visited];
const before = (a, b) => a.version < b.version || (a.version === b.version && a.rank < b.rank);
for (const id of all) {
    const task = tasks.get(id);
    if (task.version === Infinity) continue;
    for (const dep of task.deps)
        assert(before(tasks.get(dep), task), 'Jalon incohérent, ' + id + ' dépend de ' + dep);
}
const completed = id => closed.has(tasks.get(id).state);
const inMilestone = version =>
    all
        .filter(id => tasks.get(id).version === version)
        .sort((a, b) => tasks.get(a).rank - tasks.get(b).rank);
const versions = [...new Set(all.map(id => tasks.get(id).version))]
    .filter(Number.isFinite)
    .sort((a, b) => a - b);
for (const version of versions)
    assert(inMilestone(version).length <= 10, 'Plus de dix tickets dans V' + version);

const plan = read('../../ROADMAP-NEON-OPUS.md');
assert(
    plan.includes(files.length + ' lots, ' + tasks.size + ' tickets'),
    'Total du plan à actualiser'
);
const describe = id => {
    const task = tasks.get(id);
    return id + ' [' + task.size + '] ' + task.link.split('](')[0].slice(1);
};
const show = (title, ids) => {
    if (ids.length) console.log([title, ...ids.map(id => '  ' + describe(id))].join('\n'));
};
const withState = state => all.filter(id => tasks.get(id).state === state);

console.log(
    files.length + ' lots, ' + tasks.size + ' tickets,',
    withState('Validé').length + ' validés,',
    withState('Replié').length + ' repliés'
);
show('À terminer avant d’ouvrir un autre ticket', withState('En cours'));
show('Bloqués', withState('Bloqué'));
show('Preuve attendue', withState('À vérifier'));

// Un essai humain en attente ne retient pas le jalon suivant une fois l’arbitrage rendu.
const settled = id => completed(id) || tasks.get(id).state === 'À vérifier';
const active = versions.find(version => !inMilestone(version).every(settled));
const ready = all.filter(id => {
    const task = tasks.get(id);
    return task.state === 'À faire' && task.deps.every(completed);
});
if (active === undefined) {
    const last = versions.at(-1);
    console.log(
        inMilestone(last).every(completed)
            ? 'Jalon V' + last + ' atteint. Arbitrer la suite avant de continuer.'
            : 'Jalon V' + last + ' réalisé, preuves encore attendues. Arbitrage au responsable.'
    );
} else {
    const ids = inMilestone(active);
    console.log('Jalon V' + active + ' —', ids.filter(completed).length + '/' + ids.length);
    show(
        'Disponibles, dans l’ordre',
        ids.filter(id => ready.includes(id))
    );
}
const frozen = ready.filter(id => tasks.get(id).version !== active);
if (frozen.length) console.log('Accessibles mais gelés —', frozen.join(', '));

if (argv[2]) {
    const target = argv[2];
    assert(tasks.has(target), 'Ticket inconnu ' + target);
    visited.clear();
    visit(target);
    console.log('Chemin vers ' + target);
    for (const id of visited) console.log('  ' + tasks.get(id).state + ' · ' + describe(id));
}
