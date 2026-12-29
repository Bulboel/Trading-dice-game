// Fabrique la carte de Dassom (quartier des primes) : une GRILLE de cases de 20 unités + une liste d'objets.
// node scripts/monde2d/carte_dassom.cjs   ->   assets/monde2d/cartes/dassom.json
// Grille : '.' herbe, 'p' chemin pavé, 'P' place pavée.  Pour un autre lieu : copier ce fichier et changer les rectangles et les objets.
const fs = require('fs'), path = require('path');
const T = 20, COLS = 36, ROWS = 58, W = COLS * T, H = ROWS * T;
const g = Array.from({ length: ROWS }, () => Array(COLS).fill('.'));
const rect = (c0, r0, c1, r1, ch) => { for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (g[r]?.[c] !== undefined) g[r][c] = ch };
// place devant la taverne, chemin central, embranchements vers chaque maison
rect(11, 14, 24, 19, 'P');
rect(16, 20, 19, ROWS - 1, 'p');
const MAISONS = [ // id, centre x, pied y, miroir
  ['maison-rouge', 150, 280, 0], ['maison-violette', 570, 280, 1],
  ['maison-turquoise', 150, 620, 0],
  ['maison-violette', 150, 920, 0], ['maison-turquoise', 590, 960, 1],
];
for (const [, cx, b] of MAISONS) {
  const c0 = Math.round((cx - 30) / T), c1 = c0 + 2, r0 = Math.round(b / T), west = cx < W / 2;
  rect(c0, r0, c1, r0 + 1, 'p');                              // petit chemin qui sort de la porte
  rect(west ? c0 : 16, r0 + 2, west ? 19 : c1, r0 + 4, 'p');  // branche jusqu'au chemin central
}
// plan d'eau de forme irrégulière à l'est, un petit cours d'eau qui en sort vers le sud, un pont et un sentier qui le traverse
// bassin : deux ellipses qui se chevauchent ; rivière qui serpente (droite seulement au niveau du pont)
for (let r = 20; r < 36; r++) for (let c = 20; c < 35; c++) { const e1 = ((c + .5 - 27.5) / 5.2) ** 2 + ((r + .5 - 29) / 5.4) ** 2, e2 = ((c + .5 - 30.2) / 3.2) ** 2 + ((r + .5 - 26.6) / 2.7) ** 2; if (e1 < 1 || e2 < 1) g[r][c] = 'e' }
for (let r = 33; r < 48; r++) { const off = r < 41 ? Math.round(Math.sin((r - 33) * .8) * 1.4) : r > 43 ? Math.round(Math.sin((r - 44) * .8 + 1) * 1.4) : 0; for (const c of [22 + off, 23 + off]) g[r][c] = (r >= 41 && r <= 43) ? 'q' : 'e' }
rect(20, 41, 21, 43, 'p'); rect(24, 41, 25, 49, 'p');
rect(6, 16, 11, 18, 'p'); rect(24, 16, 29, 18, 'p');
rect(2, 17, 5, 18, 'p'); rect(30, 17, 33, 18, 'p');   // deux sorties de part et d'autre de la place : brumes féeriques à l'ouest, palais à l'est // (les deux premières maisons rejoignent la place)
const rows = g.map(r => r.join(''));
const objets = [];
const o = (id, x, y, opt) => objets.push(opt ? [id, x, y, opt] : [id, x, y]);
// bâtiments
o('taverne', 360, 270, { t: 'taverne' });
for (const [id, cx, b, f] of MAISONS) o(id, cx, b, f ? { f: 1 } : undefined);
// place : puits, étal, bancs, tonneaux, jardinières le long de la façade
// le puits a son petit jardin à l'ouest du chemin (adossé aux maisons), l'étal fait un coin marché au bord est de la place
o('puits', 250, 486); o('fleurs-rouges', 218, 500); o('fleurs-jaunes', 284, 502); o('buisson', 222, 462); o('buisson', 280, 462); o('banc', 250, 524);
o('etal-fruits', 472, 392); o('caisse', 430, 400); o('tonneau', 410, 402); o('caisse', 506, 398); o('banc', 262, 392);
o('jardiniere', 296, 288); o('jardiniere', 424, 288, { f: 1 });
o('lampadaire', 236, 308, { a: 1 }); o('lampadaire', 484, 308, { a: 1 });
// chemin central
for (const y of [480, 640, 800, 960, 1120]) { o('lampadaire', 306, y, { a: 1 }); o('lampadaire', 414, y, { a: 1 }); }
o('banc', 540, 746); o('jardiniere', 290, 860); o('jardiniere', 430, 1000, { f: 1 });
// petits terrains devant chaque maison : jardinières de chaque côté de la porte
for (const [, cx, b, f] of MAISONS) { o('jardiniere', cx - 58, b + 12); o('jardiniere', cx + 58, b + 12, { f: 1 }); }
// jardins devant chaque maison : deux haies qui encadrent le chemin de la porte, des fleurs, un buisson
MAISONS.forEach(([, cx, b], i) => {
  o('haie-h', cx - 70, b + 40); o('haie-h', cx + 70, b + 40, { f: 1 });
  o(i % 2 ? 'fleurs-jaunes' : 'fleurs-rouges', cx - 92, b + 4); o(i % 2 ? 'fleurs-rouges' : 'fleurs-jaunes', cx + 92, b + 4);
  o('buisson', cx - 112, b - 6); o('buisson', cx + 112, b - 6);
});
// place : fleurs, panneaux aux carrefours, potager clôturé, buissons autour du plan d'eau
o('fleurs-rouges', 236, 330); o('fleurs-jaunes', 484, 332); o('panneau', 446, 430); o('panneau', 276, 728);
o('potager', 262, 810); [235, 277, 303].forEach(x => o('cloture', x, 838)); o('buisson', 436, 470); o('buisson', 452, 720); o('fleurs-jaunes', 672, 470); o('fleurs-rouges', 672, 716);
o('buisson', 640, 472); o('buisson', 500, 722); 
// pont sur le cours d'eau, posé au sol (dessiné avant les personnages)
o('pont', 460, 884, { t: 'sol' });
// berges : buissons et fleurs en alternance autour de l'eau
{ let n = 0; for (let r = 0; r < ROWS; r++) for (let cc = 0; cc < COLS; cc++) if (g[r][cc] === 'e') for (const [dc, dr] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
  const v = g[r + dr]?.[cc + dc]; if (v !== '.') continue; if ((n++) % 2) continue;
  const x = cc * T + T / 2 + dc * (T / 2 + 9), y = r * T + T / 2 + dr * (T / 2) + (dr > 0 ? 14 : dr < 0 ? -2 : 8);
  o(['buisson', 'fleurs-rouges', 'fleurs-jaunes', 'buisson'][n % 4 | 0], Math.round(x), Math.round(y)); } }
// jardin du nord-est et du milieu-est : haies, fleurs, second potager
o('haie-h', 548, 416); o('haie-h', 620, 416, { f: 1 }); o('fleurs-jaunes', 584, 432); o('buisson', 660, 424); o('buisson', 520, 430);
o('potager', 616, 800); [572, 614, 656].forEach(x => o('cloture', x, 826)); o('panneau', 678, 812);
o('fleurs-rouges', 404, 1040); o('fleurs-jaunes', 440, 1046);
// remparts au sud : porte alignée avec le chemin, pans de mur, tours
const SUD = H;
o('rempart-porte', 360, SUD, { a: 1, t: 'rempart' });
[100, 176, 252].forEach((x, i) => o('rempart-mur', x, SUD, i % 2 ? { f: 1, t: 'rempart' } : { t: 'rempart' }));
[468, 544, 620].forEach((x, i) => o('rempart-mur', x, SUD, i % 2 ? { t: 'rempart' } : { f: 1, t: 'rempart' }));
o('rempart-tour', 32, SUD, { a: 1, t: 'rempart' }); o('rempart-tour', 688, SUD, { a: 1, f: 1, t: 'rempart' });
// bordure dense d'arbres (décor non traversable : les limites de la carte sont dans "lim")
let s = 7; const ARB = () => (R() < .55 ? 'arbre-rond' : 'sapin'); const R = () => ((s = Math.imul(s ^ s >>> 15, 2246822507) + 374761393 >>> 0), (s ^ s >>> 13) / 4294967296 + .5) % 1;
for (let y = 70; y < SUD - 90; y += 40) { o(ARB(), 22 + R() * 8, y + R() * 10, { a: 1, t: 'arbre', b: 1, f: R() < .5 ? 1 : 0 }); o(ARB(), 58 + R() * 10, y + 20 + R() * 10, { a: 1, t: 'arbre', b: 1, f: R() < .5 ? 1 : 0 });
  o(ARB(), W - 22 - R() * 8, y + R() * 10, { a: 1, t: 'arbre', b: 1, f: R() < .5 ? 1 : 0 }); o(ARB(), W - 58 - R() * 10, y + 20 + R() * 10, { a: 1, t: 'arbre', b: 1, f: R() < .5 ? 1 : 0 }) }
for (let x = 90; x < W - 70; x += 40) { o(ARB(), x + R() * 10, 52 + R() * 8, { a: 1, t: 'arbre', b: 1, f: R() < .5 ? 1 : 0 }); if (x < 240 || x > 480) o(ARB(), x + 20, 80 + R() * 8, { a: 1, t: 'arbre', b: 1, f: R() < .5 ? 1 : 0 }) }
// bosquets sur l'herbe libre (tirage régulier, jamais sur un chemin, une maison ou un objet)
const pave = (x, y, m) => { for (let dy = -m; dy <= m; dy += 10) for (let dx = -m; dx <= m; dx += 10) { const c = Math.floor((x + dx) / T), r = Math.floor((y + dy) / T); if (rows[r]?.[c] && rows[r][c] !== '.') return true } return false };
const batiments = [[255, 30, 465, 275]].concat(MAISONS.map(([, cx, b]) => [cx - 66, b - 196, cx + 66, b + 70]));
for (let y = 130; y < SUD - 110; y += 38) for (let x = 90; x < W - 80; x += 38) {
  const px = x + R() * 22, py = y + R() * 22;
  if (pave(px, py, 46) || batiments.some(([a, b2, c, d]) => px > a - 30 && px < c + 30 && py > b2 - 10 && py < d + 30)) continue;
  if (objets.some(([, ox, oy, op]) => !(op && op.b) && Math.hypot(ox - px, oy - py) < 52)) continue;
  if (R() < .6) o(ARB(), Math.round(px), Math.round(py), { a: 1, t: 'arbre', f: R() < .5 ? 1 : 0 });
}
// aucun objet de berge ne doit cacher un banc
for (let i = objets.length - 1; i >= 0; i--) { const [id, x, y] = objets[i]; if ((id === 'buisson' || id.startsWith('fleurs')) && objets.some(([b, bx, by]) => b === 'banc' && Math.hypot(bx - x, by - y) < 40)) objets.splice(i, 1) }
for (let i = objets.length - 1; i >= 0; i--) { const [id, x, y] = objets[i]; if (y > 300 && y < 420 && (x < 100 || x > 620) && !/^(maison|taverne)/.test(id)) objets.splice(i, 1) }   // ouvre les deux sorties dans la lisière
const carte = {
  nom: 'Dassom — le quartier des primes', groupe: ['kala', 'bolduc', 'jhimm'], T, largeur: W, hauteur: H, grille: rows,
  spawn: [360, H - 12], porte: [360, 270], bumper: [360, 314], lim: [44, 96, W - 44, H - 2],
  solidesSup: [[0, H - 18, 343, H], [377, H - 18, W, H]],   // remparts : seul le passage de la porte reste ouvert
  objets,
  sorties: [{ r: [340, H - 12, 380, H], vers: 'bois-tendre', depart: [340, 1400] }, { r: [44, 340, 56, 380], vers: 'brumes', depart: [590, 600] }, { r: [664, 340, 676, 380], vers: 'palais-abords', depart: [326, 280] }],   // la porte de la ville mène au Bois Tendre
};
const sortie = path.join(__dirname, '..', '..', 'assets', 'monde2d', 'cartes', 'dassom.json');
fs.writeFileSync(sortie, JSON.stringify(carte)); console.log('CARTE OK', objets.length, 'objets', rows.length + 'x' + COLS);
