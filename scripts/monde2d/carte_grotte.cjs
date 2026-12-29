// La grotte des jumeaux à explorer : cavernes arrondies bleu-gris, mare, bosquet de champignons lumineux, salle de cristaux, recoins avec trésors, raccourci, salle finale (tunnel vers la grotte des jumeaux).
// node scripts/monde2d/carte_grotte.cjs
const fs = require('fs'), path = require('path');
const T = 20, COLS = 46, ROWS = 42, W = COLS * T, H = ROWS * T;
const g = Array.from({ length: ROWS }, () => Array(COLS).fill('f'));
const blob = (cc, rr, rx, ry) => { for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (((c + .5 - cc) / rx) ** 2 + ((r + .5 - rr) / ry) ** 2 < 1) g[r][c] = 'm' };
const boyau = (pts, rad) => { for (let i = 0; i < pts.length - 1; i++) { const [a, b] = pts[i], [c, d] = pts[i + 1], n = Math.ceil(Math.hypot(c - a, d - b) * 3); for (let k = 0; k <= n; k++) { const x = a + (c - a) * k / n, y = b + (d - b) * k / n; blob(x, y, rad, rad) } } };
blob(9, 35, 6, 4);       // A entrée
blob(22, 27, 7.5, 5);    // B caverne de la mare
blob(8, 17, 6.5, 4.5);   // C bosquet lumineux
blob(35, 22, 6.5, 5);    // D salle de cristaux
blob(31, 8, 9, 4.2);     // E salle finale
blob(40, 36, 4, 3);      // F recoin sud-est
blob(23, 11, 3.2, 2.6);  // G petit recoin central
boyau([[9, 35], [14, 32], [18, 29]], 1.7);     // A → B
boyau([[24, 27], [30, 25], [33, 23]], 1.7);    // B → D
boyau([[35, 22], [34, 16], [32, 11]], 1.7);    // D → E
boyau([[9, 33], [7, 26], [8, 18]], 1.7);       // A → C
boyau([[8, 17], [10, 8], [16, 6], [24, 6.5]], 1.6);   // C → E par le nord (raccourci)
boyau([[34, 12], [36, 8], [26, 7]], 1.6);
boyau([[22, 23], [23, 17], [23, 12]], 1.5);    // B → G
boyau([[28, 31], [34, 35], [38, 36]], 1.5);    // B → F
boyau([[9, 38], [9, 41]], 1.6);                // sortie
const sp = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'assets', 'monde2d', 'sprites.json'))).pieces;
const objets = [], solidesSup = []; const o = (id, x, y, opt) => objets.push(opt ? [id, Math.round(x), Math.round(y), opt] : [id, Math.round(x), Math.round(y)]);
const sol = (id, x, y, opt = {}) => o(id, x, y, { t: 'sol', n: 1, ...opt });
const dim = id => { const d = sp[id]; return [d.bw / 4 - 4, d.bh / 4 - 4] };
const trou = (id, x, y) => { sol(id, x, y); const [w, h] = dim(id); solidesSup.push([x - w / 2 + 8, y - h + 8, x + w / 2 - 8, y - 6]) };
// A : entrée, quelques roches contre la paroi
o('roche-bleue-grosse', 120, 750); o('stalagmites', 210, 712); o('champignons-lumineux', 80, 700, { n: 1 }); o('roche-bleue-petite', 150, 770);
// B : caverne de la mare : la mare au nord, un campement abandonné au sud
trou('mare-grotte', 440, 520); o('champignons-lumineux', 392, 466, { n: 1 }); o('cristal-turquoise', 500, 470); o('squelette-assis', 520, 604); o('sacoche', 560, 600); o('fiole-etoiles', 540, 576, { n: 1 });
o('stalagmite', 588, 548); o('roche-bleue-petite', 572, 574); sol('flaque-acide', 450, 612);
// C : bosquet lumineux (champignons, fougères), coffre dans le fond
o('champignons-verts', 118, 322, { n: 1 }); o('lampadaire-champi', 188, 330); o('coffre-ferme', 96, 318); o('stalagmites', 100, 396); o('roche-bleue-grosse', 186, 400);
sol('pieces-cuivre', 150, 368);
// raccourci nord : cristal et plateforme de bois
o('cristal-turquoise', 190, 120); o('plateforme-bois', 330, 130);
// D : salle de cristaux
o('cristal-turquoise', 650, 392); o('cristal-turquoise', 756, 400); o('cristaux-bleus', 720, 472); o('roche-bleue-grosse', 664, 484); o('coffre-or', 744, 330); sol('pieces-cuivre', 700, 350);
o('stalagmites', 640, 340);
// E : salle finale, tunnel entre deux colonnes de cristaux
o('tunnel-roche-grotte', 610, 108); o('cristal-turquoise', 536, 120); o('cristal-turquoise', 684, 120);
o('champignons-lumineux', 520, 190, { n: 1 }); o('roche-bleue-petite', 710, 190); o('dague-runes', 650, 168, { n: 1 }); o('corde-poteaux', 520, 150);
// G : petit recoin central
o('sac-cuir', 456, 176); o('fiole-etoiles', 480, 204, { n: 1 }); o('champignons-lumineux', 420, 200, { n: 1 });
// F : recoin sud-est
o('coffre-ferme', 800, 690); o('cristaux-bleus', 844, 720); o('squelette-allonge', 790, 744, { f: 1 }); sol('cle-argent', 780, 724, { n: 1 });
const recaler = require('./recaler.cjs');
const carte = {
  nom: 'La grotte des jumeaux — cavernes', titre: 'Chapitre 1 : la grotte', T, sol: 'foret', roche: 'grotte', largeur: W, hauteur: H, grille: g.map(r => r.join('')), groupe: ['kala', 'bolduc', 'jordan'],
  spawn: [180, 800], porte: null, bumper: null, lim: [12, 40, W - 12, H - 2], solidesSup, objets, quete: 'Explore la grotte : suis la lueur, au fond.',
  sorties: [{ r: [150, H - 10, 210, H], vers: 'bois-tendre', depart: [580, 372] }, { r: [588, 124, 632, 142], vers: 'grotte', depart: [192, 190] }],
};
recaler(carte); fs.writeFileSync(path.join(__dirname, '..', '..', 'assets', 'monde2d', 'cartes', 'grotte-galeries.json'), JSON.stringify(carte)); console.log('GROTTE OK', objets.length, 'objets');
