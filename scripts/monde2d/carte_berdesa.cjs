// Berdésa : village de bois et de plâtre au bord du lac, la mine au nord.  node scripts/monde2d/carte_berdesa.cjs
// Grille : 'f' forêt (infranchissable), '.' herbe, 't' chemin de terre, 'm' sol rocheux de la mine, 'e' lac.
const fs = require('fs'), path = require('path');
const T = 20, COLS = 32, ROWS = 47, W = COLS * T, H = ROWS * T;
const g = Array.from({ length: ROWS }, () => Array(COLS).fill('f'));
const rect = (c0, r0, c1, r1, ch) => { for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (g[r]?.[c] !== undefined) g[r][c] = ch };
const ell = (cc, rr, rx, ry, ch) => { for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (((c + .5 - cc) / rx) ** 2 + ((r + .5 - rr) / ry) ** 2 < 1) g[r][c] = ch };
rect(14, 16, 17, 18, 't');   // passage entre le village et la mine (sans lui, la forêt coupe la route de la mine)
rect(13, 45, 18, 46, '.');   // ouverture au sud : arrivée et sortie vers le Bois Tendre (sans elle, le bas de la carte est bouché par la forêt)
let seed = 11; const R = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
rect(4, 18, 28, 44, '.'); ell(16, 10.5, 10, 6.2, 'm'); ell(24.6, 41.9, 4.6, 4.2, 'e'); ell(22.4, 44.4, 3.0, 2.1, 'e'); ell(26.6, 39.2, 2.4, 1.9, 'e');
const marque = (cx, cy, rad) => { for (let r = Math.floor(cy - rad - 1); r <= cy + rad + 1; r++) for (let c = Math.floor(cx - rad - 1); c <= cx + rad + 1; c++) if (Math.hypot(c + .5 - cx, r + .5 - cy) < rad) { if (g[r]?.[c] === '.') g[r][c] = 't'; else if (g[r]?.[c] === 'f') g[r][c] = 'm' } };
const cr = (p0, p1, p2, p3, t) => [0, 1].map(k => .5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t * t * t));
// la rue principale ondule doucement du sud jusqu'à l'entrée de la mine, en s'amincissant
const PTS = [[16, 46], [16, 8.3]], main = [];
for (let i = 0; i < PTS.length - 1; i++) for (let t = 0; t < 1; t += .04) { const p = cr(PTS[Math.max(i - 1, 0)], PTS[i], PTS[i + 1], PTS[Math.min(i + 2, PTS.length - 1)], t); main.push(p); marque(p[0], p[1], p[1] < 13 ? 1.05 : 1.3) }
// petit chemin droit de la rue jusqu'à une porte (x, y en unités du monde)
const chemins = []; const spur = (x, y, l = 26, bas = 36) => { const tx = x / T, ty = (y + bas) / T; let b = main[0]; for (const p of main) if (Math.hypot(p[0] - tx, p[1] - ty) < Math.hypot(b[0] - tx, b[1] - ty)) b = p;
  // le chemin quitte la rue, longe la façade puis monte droit vers le seuil (perpendiculaire) et s'y arrête
  chemins.push({ pts: [[16 * T, y + bas], [x, y + bas], [x, y]], l });
  for (let t = 0; t <= 1; t += .03) marque(b[0] + (tx - b[0]) * t, b[1] + (ty - b[1]) * t, .8); for (let t = 0; t <= 1; t += .1) marque(tx, ty - (bas / T) * t, .8) };
const cell = (x, y) => g[Math.floor(y / T)]?.[Math.floor(x / T)];
const sp = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'assets', 'monde2d', 'sprites.json'))).pieces;
const objets = []; const o = (id, x, y, opt) => objets.push(opt ? [id, Math.round(x), Math.round(y), opt] : [id, Math.round(x), Math.round(y)]);
// --- la mine : entrée dans la roche, torches de chaque côté, outils et wagon groupés sur les côtés (jamais sur la route)
const EX = 320, EY = 152;
o('entree-mine', EX, EY); o('torche-murale', EX - 72, EY + 4); o('torche-murale', EX + 72, EY + 4);
o('rack-outils', 190, 190); o('tonneau-pioches', 154, 206); o('tas-pierres', 150, 240);
o('wagon-minerai', 470, 205); o('tas-or', 512, 240); o('caisse-minerai', 520, 196); o('panneau-mine', 412, 226);
o('cristal-bleu', 120, 262, { n: 1 }); o('cristal-jaune', 536, 270, { n: 1 });
// --- village de mineurs : cabanes variées (taille, sens, décalage) le long de la rue, chacune avec son chemin qui s'arrête au seuil
o('cabane', 138, 540); spur(138, 546);
o('cabane-simple', 164, 722, { f: 1 }); spur(164, 726);
o('cabane', 130, 878, { f: 1 }); spur(130, 850, 26, 60);
o('cabane', 508, 470, { f: 1 }); spur(508, 476);
// dépôt de minerai au nord-ouest, contre la roche
o('wagon-minerai', 112, 402); o('caisse-minerai', 166, 408); o('tas-or', 214, 404); o('rack-outils', 262, 398);
o('puits', 396, 604); o('etal-fruits', 398, 404); o('banc', 262, 656); o('tonneau', 438, 462); o('caisse', 440, 494);
o('charrette', 418, 622 - 6);
// jardin clôturé sur ses quatre côtés (portillon côté rue)
o('potager', 505, 662); o('cloture-h', 462, 626); o('cloture-h', 506, 626); o('cloture-h', 550, 626); o('cloture-v', 436, 668); o('cloture-v', 576, 668);
o('cloture-h', 462, 690); o('portillon', 504, 690); o('cloture-h', 547, 690); spur(504, 694, 22, 32);
o('cerisier-rose', 244, 812); o('fleurs-roses', 226, 500, { n: 1 }); o('fleurs-roses', 98, 776, { n: 1 }); o('fleurs-jaunes', 96, 620, { n: 1 });
// lac à l'est : ponton, barque, filet, roseaux, nénuphars
o('ponton-lac', 408, 790); o('barque-rive', 402, 850);
o('roseaux', 432, 880, { n: 1 }); o('roseaux', 568, 704, { n: 1 }); o('roseaux', 578, 856, { n: 1 });
o('nenuphars', 492, 770, { n: 1 }); o('nenuphar-fleur', 540, 816, { n: 1 }); o('nenuphars', 476, 836, { n: 1 });
o('pierre-plate', 560, 735, { n: 1 }); o('bois-flotte', 470, 892, { n: 1 });
o('panneau', 280, 900); o('buisson', 96, 880, { n: 1 }); o('fleurs-jaunes', 330, 905, { n: 1 });
// --- arbres autour
const libre = (x, y) => cell(x, y) === 'f';
for (let y = 36; y < H + 60; y += 22) { const row = (y / 22) | 0;
  for (let x = 4 + (row % 2) * 17; x < W + 10; x += 34) { const px = x + (R() - .5) * 14, py = y + (R() - .5) * 8;
    if (!libre(px, py) || !libre(px - 16, py - 26) || !libre(px + 16, py - 26) || !libre(px, py - 46) || !libre(px - 18, py) || !libre(px + 18, py)) continue;
    o(R() < .62 ? 'arbre-rond' : 'sapin', px, py, { t: 'arbre', b: 1, a: R() < .3 ? 1 : 0 }) } }
// rideau d'arbres le long du bord sud (laisse l'ouverture de la rue)
for (const [yy, dx] of [[946, 0], [930, 16]]) for (let x = 10 + dx; x < W; x += 32) { if (x > 262 && x < 358) continue; o(R() < .6 ? 'arbre-rond' : 'sapin', x + (R() - .5) * 8, yy, { t: 'arbre', b: 1 }) }
// --- contrôle : objets qui se recouvrent, ou posés sur le chemin
const box = ([id, x, y]) => { const d = sp[id]; if (!d) return null; const w = d.bw / 4 - 4, h = d.bh / 4 - 4; return [x - w / 2, y - h, x + w / 2, y] };
for (let i = objets.length - 1; i >= 0; i--) { const [id, x, y, op] = objets[i]; if (op && op.t === 'arbre' && y > 880 && x > 70 && x < 266) objets.splice(i, 1) }   // le sentier de la chaumière du bas reste visible
const gros = objets.filter(p => !(p[3] && (p[3].t === 'arbre'))); let alertes = 0;
for (let i = 0; i < gros.length; i++) { const A = box(gros[i]); if (!A) continue;
  if (!gros[i][3]?.n && cell(gros[i][1], gros[i][2]) === 't' && !/panneau|portillon|entree|torche|cabane|grange/.test(gros[i][0])) { console.log('SUR LE CHEMIN', gros[i].slice(0, 3)); alertes++ }
  for (let j = i + 1; j < gros.length; j++) { const B = box(gros[j]); if (!B || gros[i][3]?.n || gros[j][3]?.n) continue;
    const ox = Math.min(A[2], B[2]) - Math.max(A[0], B[0]), oy = Math.min(A[3], B[3]) - Math.max(A[1], B[1]);
    if (ox > 6 && oy > 6 && !/cloture|portillon|potager|entree|torche|cristal/.test(gros[i][0] + gros[j][0])) { console.log('RECOUVRE', gros[i].slice(0, 3), gros[j].slice(0, 3)); alertes++ } } }
console.log(alertes, 'alerte(s)');
const e = sp['entree-mine'], ch = (e.bh - 2 * e.bord) / 4;   // hauteur de l'entrée en unités du monde
chemins.unshift({ pts: main.filter((_, i) => i % 2 === 0).map(p => [p[0] * T, p[1] * T]), l: 44 });
const carte = {
  nom: 'Berdésa — la mine', titre: 'Chapitre 1 : Berdésa', T, sol: 'foret', largeur: W, hauteur: H, grille: g.map(r => r.join('')), chemins, groupe: ['grimgors', 'jhimm', 'kala'],
  spawn: [310, H - 24], porte: null, bumper: null, lim: [12, 40, W - 12, H - 2], solidesSup: [], objets,
  quete: 'Des mineurs sont en danger : entre dans la mine.',
  sorties: [{ r: [270, H - 8, 350, H], vers: 'bois-tendre', depart: [60, 372] }, { r: [EX - 12, EY - ch * .5 - 2, EX + 12, EY - ch * .5 + 24], vers: 'mine-galeries', depart: [500, 722] }],
};
fs.writeFileSync(path.join(__dirname, '..', '..', 'assets', 'monde2d', 'cartes', 'berdesa.json'), JSON.stringify(carte)); console.log('BERDESA OK', objets.length, 'objets');
