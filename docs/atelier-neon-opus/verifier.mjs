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
        });
    }
}
const states = new Set(['À faire', 'En cours', 'À vérifier', 'Bloqué', 'Validé']);
for (const row of read('SUIVI.md')
    .split('\n')
    .filter(line => /^\|\s*\d+\./.test(line))) {
    const [, id, link, deps, state, proof] = row.split('|').map(cell => cell.trim());
    const task = tasks.get(id);
    assert(task && !task.state, 'Ligne inconnue ou en double ' + id);
    assert.equal(link, task.link, 'Titre ou lien différent ' + id);
    assert.equal(deps, task.deps.join(', ') || 'aucun prérequis', 'Dépendances différentes ' + id);
    assert(states.has(state), 'État inconnu ' + id);
    if (state === 'Validé') assert(proof && proof !== '—', 'Validation sans preuve ' + id);
    task.state = state;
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
const completed = id => tasks.get(id).state === 'Validé';
const ready = [...visited].filter(id => {
    const task = tasks.get(id);
    return task.state === 'À faire' && task.deps.every(completed);
});
const plan = read('../../ROADMAP-NEON-OPUS.md');
assert(
    plan.includes(files.length + ' lots, ' + tasks.size + ' tickets'),
    'Total du plan à actualiser'
);
console.log(
    files.length,
    'lots,',
    tasks.size,
    'tickets,',
    [...visited].filter(completed).length,
    'validés'
);
console.log('Disponibles —', ready.join(', ') || 'aucun');
if (argv[2]) {
    const target = argv[2];
    assert(tasks.has(target), 'Ticket inconnu ' + target);
    visited.clear();
    visit(target);
    for (const id of visited) {
        const task = tasks.get(id);
        console.log(id, task.state, task.link.split('](')[0].slice(1));
    }
}
