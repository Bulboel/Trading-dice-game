// Contrôle des cartes à chemins : objet posé sur un chemin, ou toit/ombre d'un bâtiment qui recouvre le chemin d'un autre. node scripts/monde2d/verifier_cartes.cjs
const fs = require('fs'), path = require('path'), dir = path.join(__dirname, '..', '..', 'assets', 'monde2d'), P = JSON.parse(fs.readFileSync(path.join(dir, 'sprites.json'))).pieces;
let total = 0;
for (const f of fs.readdirSync(path.join(dir, 'cartes'))) {
  const c = JSON.parse(fs.readFileSync(path.join(dir, 'cartes', f))); if (!c.chemins) continue;
  for (const [id, x, y, op] of c.objets) {
    const d = P[id]; if (!d || (op && (op.t === 'sol' || op.n || op.t === 'arbre'))) continue;
    const w = (d.bw - 2 * d.bord) / 4, h = (d.bh - 2 * d.bord) / 4, grand = h > 40, bx0 = x - w / 2, bx1 = x + w / 2, by0 = y - h, by1 = y;
    for (const { pts, l } of c.chemins) for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], sx0 = Math.min(x0, x1) - l / 2, sx1 = Math.max(x0, x1) + l / 2, sy0 = Math.min(y0, y1) - l / 2, sy1 = Math.max(y0, y1) + l / 2;
      const propre = Math.hypot(x1 - x, y1 - y) < 14 || Math.hypot(x0 - x, y0 - y) < 14;   // le chemin qui arrive au seuil de ce bâtiment
      const zy0 = grand ? by0 + h * .15 : by1 - 14;   // un grand bâtiment : tout le corps ; un petit objet : son pied
      if (!propre && bx1 - 6 > sx0 && bx0 + 6 < sx1 && by1 - 4 > sy0 && zy0 < sy1 - 2) { console.log(c.nom, '—', id, Math.round(x), Math.round(y), 'recouvre ou touche un chemin'); total++ }
    }
  }
}
console.log(total, 'défaut(s)');
