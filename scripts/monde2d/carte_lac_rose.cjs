// La rive du lac rose (parties 11 et 12 du chapitre I) : lac rose au nord, rive de sable presque beige, bosquet de cerisiers où le groupe campe, forêt tout autour.
// node scripts/monde2d/carte_lac_rose.cjs   ->   assets/monde2d/cartes/lac-rose.json
// Grille : 'f' forêt (infranchissable), '.' herbe, 't' chemin, 's' sable, 'r' eau rose (infranchissable).
const fs = require('fs'), path = require('path');
const T = 20, COLS = 32, ROWS = 47, W = COLS * T, H = ROWS * T;
const g = Array.from({ length: ROWS }, () => Array(COLS).fill('f'));
const ell = (cc, rr, rx, ry, ch) => { for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (((c + .5 - cc) / rx) ** 2 + ((r + .5 - rr) / ry) ** 2 < 1) g[r][c] = ch };
const rect = (c0, r0, c1, r1, ch) => { for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (g[r]?.[c] !== undefined) g[r][c] = ch };
let seed = 23; const R = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
// prairie, bosquet à l'ouest, rive de sable, lac
ell(16, 30, 11.5, 11, '.'); ell(7.4, 29.5, 4.2, 4.6, '.'); rect(13, 40, 18, 46, '.');
ell(16, 14.5, 14.6, 8.2, 's');
ell(16.5, 8.2, 12.2, 6.6, 'r');
const marque = (cx, cy, rad) => { for (let r = Math.floor(cy - rad - 1); r <= cy + rad + 1; r++) for (let c = Math.floor(cx - rad - 1); c <= cx + rad + 1; c++) if (g[r]?.[c] === '.' && Math.hypot(c + .5 - cx, r + .5 - cy) < rad) g[r][c] = 't' };
const cr = (p0, p1, p2, p3, t) => [0, 1].map(k => .5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t * t * t));
// chemin qui serpente du sud (arrivée du temple) jusqu'à la rive, avec une branche vers le bosquet
const PTS = [[15.5, 46], [15.8, 42], [14.4, 38], [16.6, 34], [15, 30], [16.4, 25.5], [16, 21.5]], main = [];
for (let i = 0; i < PTS.length - 1; i++) for (let t = 0; t < 1; t += .04) { const p = cr(PTS[Math.max(i - 1, 0)], PTS[i], PTS[i + 1], PTS[Math.min(i + 2, PTS.length - 1)], t); main.push(p); marque(p[0], p[1], 1.3) }
const branche = [[15, 30], [11.5, 29.2], [8.8, 29.8], [7.6, 30.6]]; for (let i = 0; i < branche.length - 1; i++) for (let t = 0; t < 1; t += .06) { const p = cr(branche[Math.max(i - 1, 0)], branche[i], branche[i + 1], branche[Math.min(i + 2, branche.length - 1)], t); marque(p[0], p[1], 1.0) }
const chemins = [{ pts: main.filter((_, i) => i % 2 === 0).map(p => [p[0] * T, p[1] * T]), l: 44 }, { pts: branche.map(p => [p[0] * T, p[1] * T]), l: 36 }];
const cell = (x, y) => g[Math.floor(y / T)]?.[Math.floor(x / T)];
const sp = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'assets', 'monde2d', 'sprites.json'))).pieces;
const objets = []; const o = (id, x, y, opt) => objets.push(opt ? [id, Math.round(x), Math.round(y), opt] : [id, Math.round(x), Math.round(y)]);
// --- le bosquet : cerisiers autour du coin où l'on dort, fleurs, pierre plate
o('cerisier-rose', 96, 540); o('cerisier-rose', 172, 534); o('cerisier-rose', 90, 656); o('cerisier-rose', 176, 662);
o('fleurs-roses', 70, 604, { n: 1 }); o('fleurs-roses', 212, 606, { n: 1 }); o('pierre-plate', 226, 646, { n: 1 }); o('champignons-rouges', 120, 700, { n: 1 });
// --- rive : ponton qui avance dans l'eau, barque, filet, roseaux et nénuphars
o('ponton-lac', 344, 322); o('barque-rive', 452, 336); o('filet', 240, 336); o('bois-flotte', 520, 372, { n: 1 }); o('pierre-plate', 172, 352, { n: 1 });
o('roseaux', 120, 300, { n: 1 }); o('roseaux', 560, 330, { n: 1 }); o('roseaux', 520, 250, { n: 1 }); o('roseaux', 96, 232, { n: 1 });
o('nenuphars', 250, 200, { n: 1 }); o('nenuphar-fleur', 430, 150, { n: 1 }); o('nenuphars', 380, 250, { n: 1 }); o('nenuphar-fleur', 300, 120, { n: 1 });
// --- prairie : quelques fleurs et un panneau contre la lisière, jamais sur le chemin
o('fleurs-roses', 450, 560, { n: 1 }); o('fleurs-roses', 500, 650, { n: 1 }); o('rocher-gros', 520, 600); o('souche', 468, 690); o('fougere', 430, 700, { n: 1 }); o('champignons-rouges', 506, 704, { n: 1 });
o('panneau', 396, 760);
// --- arbres : rangées serrées sur la forêt
const libre = (x, y) => cell(x, y) === 'f';
for (let y = 36; y < H + 60; y += 22) { const row = (y / 22) | 0;
  for (let x = 4 + (row % 2) * 17; x < W + 10; x += 34) { const px = x + (R() - .5) * 14, py = y + (R() - .5) * 8;
    if (!libre(px, py) || !libre(px - 16, py - 26) || !libre(px + 16, py - 26) || !libre(px, py - 46) || !libre(px - 18, py) || !libre(px + 18, py)) continue;
    o(R() < .62 ? 'arbre-rond' : 'sapin', px, py, { t: 'arbre', b: 1, a: R() < .3 ? 1 : 0 }) } }
for (const [yy, dx] of [[946, 0], [930, 16]]) for (let x = 10 + dx; x < W; x += 32) { if (x > 262 && x < 358) continue; o(R() < .6 ? 'arbre-rond' : 'sapin', x + (R() - .5) * 8, yy, { t: 'arbre', b: 1 }) }
// --- contrôle : objets sur le chemin ou dans l'eau
let alertes = 0; for (const p of objets) { if (p[3]?.t === 'arbre') continue; const c = cell(p[1], p[2]); if (!p[3]?.n && (c === 't' || c === 'r') && !/panneau|ponton/.test(p[0])) { console.log('MAL PLACÉ', p.slice(0, 3), c); alertes++ } }
console.log(alertes, 'alerte(s)');
const carte = {
  nom: 'La rive du lac rose', titre: 'La rive du lac rose', T, sol: 'foret', largeur: W, hauteur: H, grille: g.map(r => r.join('')), chemins, groupe: ['kala', 'grimgors', 'bolduc'],
  spawn: [310, H - 24], porte: null, bumper: null, lim: [12, 120, W - 12, H - 2], solidesSup: [], objets,
  quete: 'Le lac appelle… installe le camp au bosquet.',
  sorties: [{ r: [270, H - 8, 350, H], vers: 'temple', depart: [340, 194] }],
};
fs.writeFileSync(path.join(__dirname, '..', '..', 'assets', 'monde2d', 'cartes', 'lac-rose.json'), JSON.stringify(carte)); console.log('LAC ROSE OK', objets.length, 'objets');
