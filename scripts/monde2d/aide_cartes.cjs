// Outils communs aux cartes des chapitres 8 et 9 (grille de forêt ou de neige, arbres sur les cases 'f', écriture du JSON, contrôles).
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..', 'assets', 'monde2d');
const sp = JSON.parse(fs.readFileSync(path.join(ROOT, 'sprites.json'))).pieces;
exports.dim = id => [(sp[id].bw - 2 * sp[id].bord) / 4, (sp[id].bh - 2 * sp[id].bord) / 4];
exports.grille = (cols, rows, ch = 'f') => {
  const g = Array.from({ length: rows }, () => Array(cols).fill(ch));
  const api = { g, cols, rows, T: 20, W: cols * 20, H: rows * 20,
    rect(c0, r0, c1, r1, v) { for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (g[r]?.[c] !== undefined) g[r][c] = v; return api },
    ell(cc, rr, rx, ry, v) { for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (((c + .5 - cc) / rx) ** 2 + ((r + .5 - rr) / ry) ** 2 < 1) g[r][c] = v; return api },
    cell(x, y) { return g[Math.floor(y / 20)]?.[Math.floor(x / 20)] } };
  return api;
};
exports.rng = seed => { let s = seed; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296) };
// arbres serrés sur les cases 'f' (rangées décalées), jamais sur un passage ; ids = [[id, poids], ...]
exports.arbres = (G, objets, R, ids, opt = {}) => {
  const libre = (x, y) => G.cell(x, y) === 'f', tot = ids.reduce((a, b) => a + b[1], 0), pas = opt.pas || 34, ligne = opt.ligne || 22;
  const choisir = () => { let r = R() * tot; for (const [id, w] of ids) { if ((r -= w) < 0) return id } return ids[0][0] };
  for (let y = 36; y < G.H + 60; y += ligne) { const row = (y / ligne) | 0;
    for (let x = 4 + (row % 2) * 17; x < G.W + 10; x += pas) { const px = x + (R() - .5) * 14, py = y + (R() - .5) * 8;
      if (!libre(px, py) || !libre(px - 16, py - 26) || !libre(px + 16, py - 26) || !libre(px, py - 46) || !libre(px - 18, py) || !libre(px + 18, py)) continue;
      objets.push([choisir(), Math.round(px), Math.round(py), { t: 'arbre', b: 1 }]) } }
};
exports.ecrire = (id, c) => { delete c.panneaux; fs.writeFileSync(path.join(ROOT, "cartes", id + ".json"), JSON.stringify(c)) };   // les panneaux de sortie sont posés par le moteur (histoire.json « noms »)
// contrôle : un objet (non marqué n) dont le pied tombe sur un chemin 't' ou dans l'eau = mal placé
exports.controle = (id, G, objets) => { let n = 0; for (const p of objets) { if (p[3]?.t === 'arbre' || p[3]?.n) continue; const c = G.cell(p[1], p[2] - 2); if (c === 't' && !/panneau|lanterne|lampadaire/.test(p[0])) { console.log(id, 'MAL PLACÉ', p.slice(0, 3), c); n++ } } console.log(id.toUpperCase(), 'OK', objets.length, 'objets,', n, 'alerte(s)') };
