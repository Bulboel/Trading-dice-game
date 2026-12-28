// Berdésa : village de bois au bord du lac, avec la mine au nord.  node scripts/monde2d/carte_berdesa.cjs
// Grille : 'f' forêt (infranchissable), '.' herbe, 't' chemin de terre, 'm' sol rocheux de la mine, 'e' lac.
const fs = require('fs'), path = require('path');
const T = 20, COLS = 32, ROWS = 50, W = COLS * T, H = ROWS * T;
const g = Array.from({ length: ROWS }, () => Array(COLS).fill('f'));
const rect = (c0, r0, c1, r1, ch) => { for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (g[r]?.[c] !== undefined) g[r][c] = ch };
const ell = (cc, rr, rx, ry, ch) => { for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (((c + .5 - cc) / rx) ** 2 + ((r + .5 - rr) / ry) ** 2 < 1) g[r][c] = ch };
let seed = 11; const R = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
rect(3, 19, 29, 46, '.'); ell(16, 11.5, 10, 6.3, 'm'); ell(24.5, 32, 5.2, 6.2, 'e');
const PTS = [[15.5, 52], [15.5, 46], [14.5, 40], [16, 34], [17, 28], [15.8, 22], [16, 17], [16, 13]];
const cr = (p0, p1, p2, p3, t) => [0, 1].map(k => .5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t * t * t));
for (let i = 0; i < PTS.length - 1; i++) for (let t = 0; t < 1; t += .04) {
  const [cx, cy] = cr(PTS[Math.max(i - 1, 0)], PTS[i], PTS[i + 1], PTS[Math.min(i + 2, PTS.length - 1)], t);
  for (let r = Math.floor(cy - 2); r <= cy + 2; r++) for (let c = Math.floor(cx - 2); c <= cx + 2; c++) if (g[r]?.[c] !== undefined && Math.hypot(c + .5 - cx, r + .5 - cy) < 1.6) g[r][c] = 't';
}
const rows = g.map(r => r.join(''));
const cell = (x, y) => g[Math.floor(y / T)]?.[Math.floor(x / T)];
const sp = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'assets', 'monde2d', 'sprites.json'))).pieces;
const objets = []; const o = (id, x, y, opt) => objets.push(opt ? [id, Math.round(x), Math.round(y), opt] : [id, Math.round(x), Math.round(y)]);
// --- la mine : entrée dans la roche, outils et wagon groupés de chaque côté, jamais au milieu du passage
const EX = 320, EY = 152;
o('entree-mine', EX, EY); o('torche-murale', EX - 72, EY + 4); o('torche-murale', EX + 72, EY + 4);
o('rack-outils', 196, 186); o('tonneau-pioches', 160, 200); o('tas-pierres', 150, 238);
o('wagon-minerai', 450, 208); o('tas-or', 492, 244); o('caisse-minerai', 512, 196); o('panneau-mine', 410, 232);
o('cristal-bleu', 120, 250, { n: 1 }); o('cristal-jaune', 530, 262, { n: 1 });
// --- village : deux cabanes de bois côté ouest, linge de pêche et fleurs ; le lac à l'est avec ponton, barque et filet
o('cabane', 120, 600); o('cabane', 130, 770); o('cerisier-rose', 210, 700); o('fleurs-roses', 76, 690, { n: 1 }); o('fleurs-roses', 190, 640, { n: 1 });
o('ponton-lac', 414, 590); o('filet', 380, 676); o('barque-rive', 398, 730);
o('roseaux', 436, 780, { n: 1 }); o('roseaux', 560, 520, { n: 1 }); o('roseaux', 590, 760, { n: 1 });
o('nenuphars', 500, 600, { n: 1 }); o('nenuphar-fleur', 548, 680, { n: 1 }); o('nenuphars', 470, 700, { n: 1 });
o('pierre-plate', 560, 470, { n: 1 }); o('bois-flotte', 440, 800, { n: 1 });
o('panneau', 290, 860); o('buisson', 90, 900); o('fleurs-jaunes', 540, 880, { n: 1 });
// --- arbres autour
const libre = (x, y) => cell(x, y) === 'f';
for (let y = 36; y < H + 30; y += 22) { const row = (y / 22) | 0;
  for (let x = 4 + (row % 2) * 17; x < W + 10; x += 34) { const px = x + (R() - .5) * 14, py = y + (R() - .5) * 8;
    if (!libre(px, py) || !libre(px - 16, py - 26) || !libre(px + 16, py - 26) || !libre(px, py - 46) || !libre(px - 18, py) || !libre(px + 18, py)) continue;
    o(R() < .62 ? 'arbre-rond' : 'sapin', px, py, { t: 'arbre', b: 1, a: R() < .3 ? 1 : 0 }) } }
const e = sp['entree-mine'], ch = (e.bh - 2 * e.bord) / 4;   // hauteur de l'entrée en unités du monde
const carte = {
  nom: 'Berdésa — la mine', titre: 'Chapitre 1 : Berdésa', T, sol: 'foret', largeur: W, hauteur: H, grille: rows, groupe: ['kala', 'jhimm', 'grimgors'],
  spawn: [310, H - 24], porte: null, bumper: null, lim: [12, 40, W - 12, H - 2], solidesSup: [], objets,
  quete: 'Des mineurs sont en danger : entre dans la mine.',
  sorties: [{ r: [270, H - 8, 350, H], vers: 'bois-tendre', depart: [60, 372] }, { r: [EX - 12, EY - ch * .5 - 2, EX + 12, EY - ch * .5 + 24], vers: 'mine', depart: [192, 204] }],
};
fs.writeFileSync(path.join(__dirname, '..', '..', 'assets', 'monde2d', 'cartes', 'berdesa.json'), JSON.stringify(carte)); console.log('BERDESA OK', objets.length, 'objets');
