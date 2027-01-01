// Contrôle des cartes à grille (grottes, couloirs, forêts) : un objet debout (lampe, rocher, champignon…) ne doit pas se tenir au milieu d'un passage étroit,
// il se range contre la paroi. node scripts/monde2d/verifier_passages.cjs
const fs = require('fs'), path = require('path'), dir = path.join(__dirname, '..', '..', 'assets', 'monde2d');
const P = JSON.parse(fs.readFileSync(path.join(dir, 'sprites.json'))).pieces; let total = 0;
for (const f of fs.readdirSync(path.join(dir, 'cartes'))) {
  const c = JSON.parse(fs.readFileSync(path.join(dir, 'cartes', f))); if (!c.grille || c.fond || c.chemins?.length) continue; const T = c.T || 20, g = c.grille;
  const mur = (cc, r) => !g[r] || g[r][cc] === undefined || 'fer'.includes(g[r][cc]);
  for (const [id, x, y, op] of c.objets) {
    if (!P[id] || (op && (op.t === 'sol' || op.t === 'arbre' || op.n))) continue; const r = Math.floor((y - 2) / T), cc = Math.floor(x / T); if (mur(cc, r)) continue;
    let a = cc, b = cc; while (!mur(a - 1, r)) a--; while (!mur(b + 1, r)) b++;
    const larg = (b - a + 1) * T, gauche = x - a * T, droite = (b + 1) * T - x;
    if (/lampe|lanterne|torche|lampadaire/.test(id) && !id.includes('murale') && larg <= 170 && Math.min(gauche, droite) > 4) { console.log(f.replace('.json', ''), '—', id, Math.round(x), Math.round(y), 'au milieu d’un passage de', larg, 'de large'); total++ }
  }
}
console.log(total, 'défaut(s)'); if (total) process.exitCode = 1;
