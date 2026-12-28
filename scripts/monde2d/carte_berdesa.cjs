// Berdésa : village de bois et de plâtre au bord du lac, la mine au nord.  node scripts/monde2d/carte_berdesa.cjs
// Grille : 'f' forêt (infranchissable), '.' herbe, 't' chemin de terre, 'm' sol rocheux de la mine, 'e' lac.
const fs = require('fs'), path = require('path');
const T = 20, COLS = 32, ROWS = 46, W = COLS * T, H = ROWS * T;
const g = Array.from({ length: ROWS }, () => Array(COLS).fill('f'));
const rect = (c0, r0, c1, r1, ch) => { for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (g[r]?.[c] !== undefined) g[r][c] = ch };
const ell = (cc, rr, rx, ry, ch) => { for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (((c + .5 - cc) / rx) ** 2 + ((r + .5 - rr) / ry) ** 2 < 1) g[r][c] = ch };
let seed = 11; const R = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
rect(4, 18, 28, 42, '.'); ell(16, 10.5, 10, 6.2, 'm'); ell(24.5, 36.5, 4.2, 4.8, 'e');
const marque = (cx, cy, rad) => { for (let r = Math.floor(cy - rad - 1); r <= cy + rad + 1; r++) for (let c = Math.floor(cx - rad - 1); c <= cx + rad + 1; c++) if (g[r]?.[c] !== undefined && g[r][c] !== 'e' && Math.hypot(c + .5 - cx, r + .5 - cy) < rad) g[r][c] = 't' };
const cr = (p0, p1, p2, p3, t) => [0, 1].map(k => .5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t * t * t));
const PTS = [[15.5, 47], [15, 43], [12.5, 39.5], [14, 34.5], [18.5, 30.5], [15.5, 26], [12.8, 22.5], [15.5, 18.8], [16, 14], [16, 12]], main = [];
for (let i = 0; i < PTS.length - 1; i++) for (let t = 0; t < 1; t += .04) { const p = cr(PTS[Math.max(i - 1, 0)], PTS[i], PTS[i + 1], PTS[Math.min(i + 2, PTS.length - 1)], t); main.push(p); marque(p[0], p[1], 1.6) }
// petit chemin de la voie principale jusqu'à une porte (x, y en unités du monde) : il s'incurve un peu
const spur = (x, y, bow = 1.2) => { const tx = x / T, ty = y / T; let b = main[0]; for (const p of main) if (Math.hypot(p[0] - tx, p[1] - ty) < Math.hypot(b[0] - tx, b[1] - ty)) b = p;
  for (let t = 0; t <= 1; t += .03) marque(b[0] + (tx - b[0]) * t + Math.sin(Math.PI * t) * bow, b[1] + (ty - b[1]) * t, 1.05) };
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
// --- village : maisons des deux côtés de la rue (chacune a son petit chemin jusqu'à la porte), puits et étal près de la place, jardin clôturé
const maisons = [['cabane', 150, 470], ['maison-turquoise', 150, 626], ['cabane', 150, 790], ['maison-rouge', 500, 482]];
for (const [id, x, y] of maisons) { o(id, x, y); spur(x, y + 12, id === 'maison-rouge' ? -1.2 : 1.2) }
o('puits', 392, 420); o('etal-fruits', 222, 410); o('tonneau', 252, 436); o('caisse', 188, 418);
// jardin entièrement clôturé, avec portillon côté chemin
o('potager', 455, 560); o('cloture-h', 432, 530); o('cloture-h', 478, 530); o('cloture-v', 406, 558); o('cloture-v', 506, 558); o('cloture-h', 432, 586); o('portillon', 480, 586); spur(480, 600, -1.5);
o('cerisier-rose', 258, 560); o('fleurs-roses', 214, 596, { n: 1 }); o('fleurs-roses', 300, 700, { n: 1 }); o('jardiniere', 338, 640);
// lac à l'est : ponton, filet, barque, nénuphars
o('ponton-lac', 414, 706); o('filet', 380, 776); o('barque-rive', 398, 822);
o('roseaux', 436, 850, { n: 1 }); o('roseaux', 566, 640, { n: 1 }); o('roseaux', 574, 840, { n: 1 });
o('nenuphars', 500, 706, { n: 1 }); o('nenuphar-fleur', 546, 766, { n: 1 }); o('nenuphars', 470, 800, { n: 1 });
o('pierre-plate', 560, 612, { n: 1 }); o('bois-flotte', 452, 874, { n: 1 });
o('panneau', 280, 872); o('buisson', 100, 850, { n: 1 }); o('fleurs-jaunes', 530, 878, { n: 1 }); o('banc', 360, 520);
// --- arbres autour
const libre = (x, y) => cell(x, y) === 'f';
for (let y = 36; y < H + 30; y += 22) { const row = (y / 22) | 0;
  for (let x = 4 + (row % 2) * 17; x < W + 10; x += 34) { const px = x + (R() - .5) * 14, py = y + (R() - .5) * 8;
    if (!libre(px, py) || !libre(px - 16, py - 26) || !libre(px + 16, py - 26) || !libre(px, py - 46) || !libre(px - 18, py) || !libre(px + 18, py)) continue;
    o(R() < .62 ? 'arbre-rond' : 'sapin', px, py, { t: 'arbre', b: 1, a: R() < .3 ? 1 : 0 }) } }
const e = sp['entree-mine'], ch = (e.bh - 2 * e.bord) / 4;   // hauteur de l'entrée en unités du monde
const carte = {
  nom: 'Berdésa — la mine', titre: 'Chapitre 1 : Berdésa', T, sol: 'foret', largeur: W, hauteur: H, grille: g.map(r => r.join('')), groupe: ['grimgors', 'jhimm', 'kala'],
  spawn: [310, H - 24], porte: null, bumper: null, lim: [12, 40, W - 12, H - 2], solidesSup: [], objets,
  quete: 'Des mineurs sont en danger : entre dans la mine.',
  sorties: [{ r: [270, H - 8, 350, H], vers: 'bois-tendre', depart: [60, 372] }, { r: [EX - 12, EY - ch * .5 - 2, EX + 12, EY - ch * .5 + 24], vers: 'mine', depart: [192, 190] }],
};
fs.writeFileSync(path.join(__dirname, '..', '..', 'assets', 'monde2d', 'cartes', 'berdesa.json'), JSON.stringify(carte)); console.log('BERDESA OK', objets.length, 'objets');
