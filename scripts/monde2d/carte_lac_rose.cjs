// La rive du lac rose (parties 11 et 12 du chapitre I) : lac rose au nord, rive de sable presque beige, bosquet de cerisiers où le groupe campe, forêt tout autour.
// node scripts/monde2d/carte_lac_rose.cjs   ->   assets/monde2d/cartes/lac-rose.json
// Grille : 'f' forêt (infranchissable), '.' herbe, 't' chemin, 's' sable, 'r' eau rose (infranchissable).
const fs = require('fs'), path = require('path');
const T = 20, COLS = 32, ROWS = 47, W = COLS * T, H = ROWS * T;
const g = Array.from({ length: ROWS }, () => Array(COLS).fill('f'));
const ell = (cc, rr, rx, ry, ch) => { for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (((c + .5 - cc) / rx) ** 2 + ((r + .5 - rr) / ry) ** 2 < 1) g[r][c] = ch };
const rect = (c0, r0, c1, r1, ch) => { for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (g[r]?.[c] !== undefined) g[r][c] = ch };
let seed = 23; const R = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
// prairie, bosquet à l'EST (le texte : « le petit bosquet à l'est »), rive de sable, lac
ell(16, 30, 11.5, 11, '.'); ell(24.6, 29.5, 4.2, 4.6, '.'); rect(13, 40, 18, 46, '.');
ell(16, 14.5, 14.6, 8.2, 's');
ell(16.5, 8.2, 12.2, 6.6, 'r');
// chemins droits (règle de Jo : tracés simples, horizontaux ou verticaux) : du sud (arrivée du temple) jusqu'à la rive, avec une branche vers le bosquet
const chemins = [{ pts: [[320, H], [320, 340]], l: 44 }, { pts: [[320, 600], [490, 600]], l: 36 }];
const cell = (x, y) => g[Math.floor(y / T)]?.[Math.floor(x / T)];
const sp = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'assets', 'monde2d', 'sprites.json'))).pieces;
const objets = []; const o = (id, x, y, opt) => objets.push(opt ? [id, Math.round(x), Math.round(y), opt] : [id, Math.round(x), Math.round(y)]);
// --- le bosquet : cerisiers autour du coin où l'on dort, fleurs, pierre plate
o('cerisier-rose', 544, 540); o('cerisier-rose', 468, 534); o('cerisier-rose', 550, 656);
o('fleurs-roses', 570, 640, { n: 1 }); o('fleurs-roses', 414, 650, { n: 1 }); o('pierre-plate', 414, 646, { n: 1 }); o('champignons-rouges', 520, 700, { n: 1 });
// --- rive : ponton qui avance dans l'eau, barque, filet, roseaux et nénuphars
o('ponton-lac', 344, 322); o('barque-rive', 452, 336); o('filet', 240, 336); o('bois-flotte', 500, 346, { n: 1 });
o('roseaux', 560, 330, { n: 1 }); o('roseaux', 96, 232, { n: 1 });
o('nenuphars', 250, 200, { n: 1 }); o('nenuphar-fleur', 430, 150, { n: 1 }); o('nenuphars', 380, 250, { n: 1 }); o('nenuphar-fleur', 300, 120, { n: 1 });
// --- prairie : quelques fleurs et un panneau contre la lisière, jamais sur le chemin
// un coin de sous-bois contre la lisière est : souche, fougère, champignons ensemble ; un massif de fleurs sur la prairie
o('souche', 140, 690); o('fougere', 172, 700, { n: 1 }); o('champignons-rouges', 110, 704, { n: 1 }); o('fleurs-roses', 190, 580, { n: 1 });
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
