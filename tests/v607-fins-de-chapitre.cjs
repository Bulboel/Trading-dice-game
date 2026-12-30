// v607 : entre deux parties consécutives dont le lieu change, on doit pouvoir aller de l'une à l'autre en 2D
// (une sortie dessinée, un lien de histoire.json, ou un « apres » qui y conduit) ; sinon le joueur reste bloqué (fin du chapitre VII, v606).
const fs = require('fs'), path = require('path'), assert = require('assert'); const R = path.join(__dirname, '..'), M = R + '/assets/monde2d/';
global.window = {}; eval(fs.readFileSync(R + '/assets/story-data-v193.js', 'utf8'));
const ordre = window.HACKENIA_STORY.filter(q => !q.optional).map(q => q.id);
const J = f => JSON.parse(fs.readFileSync(M + f, 'utf8')), H = J('histoire.json'), H13 = J('histoire-ch13.json');
const P = { ...H.parties, ...H13.parties }, liens = [...H.liens, ...(H13.liens || [])], adj = {};
for (const f of fs.readdirSync(M + 'cartes')) { const n = f.replace('.json', ''), c = J('cartes/' + f); for (const s of c.sorties || []) (adj[n] ??= new Set()).add(s.vers) }
for (const l of liens) (adj[l.de] ??= new Set()).add(l.vers);
const atteint = (a, b) => { const vu = new Set([a]), f = [a]; while (f.length) { const x = f.pop(); for (const y of adj[x] || []) if (!vu.has(y)) { vu.add(y); f.push(y) } } return vu.has(b) };
const ids = ordre.filter(i => P[i] && !P[i].a_venir), mauvais = [];
for (let i = 0; i + 1 < ids.length; i++) { const a = P[ids[i]], b = P[ids[i + 1]]; if (a.lieu === b.lieu || atteint(a.lieu, b.lieu)) continue; if (a.apres && (a.apres.lieu === b.lieu || atteint(a.apres.lieu, b.lieu))) continue;
  if ((a.suite || []).some(s => s.lieu === b.lieu || atteint(s.lieu, b.lieu))) continue; mauvais.push(ids[i] + ' (' + a.lieu + ') → ' + ids[i + 1] + ' (' + b.lieu + ')') }
assert.deepStrictEqual(mauvais, [], 'passages sans chemin entre deux parties :\n' + mauvais.join('\n'));
console.log('v607 fins de chapitre ok :', ids.length - 1, 'enchaînements de parties, chacun a un chemin ou un « apres »');
