// v603 — le monde 2D suit la narration : chaque partie a un objectif court, un lieu ouvert au bon moment, et un chemin
// du lieu de la partie précédente jusqu'à celui-ci qui ne traverse que des lieux déjà ouverts (aucun lieu « d'avance »).
const fs = require('fs'), path = require('path'), assert = require('assert');
const R = path.join(__dirname, '..') + '/'; global.window = {}; eval(fs.readFileSync(R + 'assets/story-data-v193.js', 'utf8'));
const parts = window.HACKENIA_STORY, H = JSON.parse(fs.readFileSync(R + 'assets/monde2d/histoire.json', 'utf8'));
const carte = l => JSON.parse(fs.readFileSync(R + `assets/monde2d/cartes/${l}.json`, 'utf8'));
const ordre = id => parts.findIndex(p => p.id === id);
const ouvert = (l, F) => { const o = H.ouvre[l]; if (!o) return true; const a = ordre(o[0]), b = o[1] ? ordre(o[1]) : -1; assert(a >= 0, 'ouvre : partie inconnue ' + o[0]); return a <= F && (b < 0 || F < b) };
const voisins = l => [...(carte(l).sorties || []), ...(H.liens || []).filter(q => q.de === l)].map(q => q.vers).filter(v => !(H.ecartes || []).includes(l + '>' + v));
let n = 0, prec = null, chap = 0;
for (const p of parts) {
  const d = H.parties[p.id]; if (!d || p.optional) continue;
  assert(d.objectif && d.objectif.length <= 80, `${p.id} : objectif court manquant ou trop long (${(d.objectif || '').length})`);
  assert(H.noms[d.lieu], `${d.lieu} : nom de panneau manquant`);
  const F = ordre(p.id);
  assert(ouvert(d.lieu, F), `${p.id} : son lieu ${d.lieu} n'est pas ouvert à ce moment`);
  if (prec && prec.lieu !== d.lieu && p.chapter === chap) {   // d'un chapitre à l'autre, l'histoire téléporte (portail du lac, retour au palais)   // chemin du lieu de la partie précédente (ou de son « apres ») jusqu'au lieu de celle-ci, en ne passant que par des lieux ouverts
    const depart = (prec.apres && prec.apres.lieu) || prec.lieu, vu = new Set([depart]), file = [depart]; let ok = depart === d.lieu;
    while (file.length && !ok) { const l = file.shift(); for (const v of voisins(l)) { if (vu.has(v) || !ouvert(v, F)) continue; vu.add(v); if (v === d.lieu) ok = true; file.push(v) } }
    assert(ok, `${p.id} : aucun chemin de ${depart} à ${d.lieu} par des lieux ouverts`);
  }
  prec = d; chap = p.chapter; n++;
}
for (const [l, o] of Object.entries(H.ouvre)) { assert(H.noms[l], l + ' : nom manquant'); if (o[1]) assert(ordre(o[1]) > ordre(o[0]), l + ' : fermeture avant ouverture') }
// la porte de Dassom est au nord : seule sortie vers le Bois Tendre, l'ancienne porte du sud est fermée
const dassom = carte('dassom'), porte = dassom.sorties.filter(s => s.vers === 'bois-tendre');
assert(porte.length === 1 && porte[0].r[1] < 400, 'la porte du Bois Tendre doit être au nord de Dassom');
assert(H.parties.c1p1.lieu === 'bois-tendre' && H.parties.c1p1.y > 1350, 'la partie 1 se joue à l’entrée du Bois Tendre, devant la porte nord');
console.log('v603 fidélité ok :', n, 'parties, objectifs, ouverture des lieux et chemins vérifiés');
require('./v609-parties-presentes.cjs');
