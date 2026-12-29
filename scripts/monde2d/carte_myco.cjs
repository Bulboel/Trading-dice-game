// Le quartier des myconides : grande caverne verte, cinq maisons-champignons autour d'une place avec puits, potager lumineux, chemins de terre clairs, recoins aux plantes et trésors.
// node scripts/monde2d/carte_myco.cjs
const fs = require('fs'), path = require('path');
const T = 20, COLS = 46, ROWS = 42, W = COLS * T, H = ROWS * T;
const g = Array.from({ length: ROWS }, () => Array(COLS).fill('f'));
const blob = (cc, rr, rx, ry) => { for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (((c + .5 - cc) / rx) ** 2 + ((r + .5 - rr) / ry) ** 2 < 1) g[r][c] = 'm' };
const boyau = (pts, rad) => { for (let i = 0; i < pts.length - 1; i++) { const [a, b] = pts[i], [c, d] = pts[i + 1], n = Math.ceil(Math.hypot(c - a, d - b) * 3); for (let k = 0; k <= n; k++) blob(a + (c - a) * k / n, b + (d - b) * k / n, rad, rad) } };
blob(23, 22, 16, 11);     // grande caverne du village
blob(23, 36, 6, 4);       // entrée (escalier) au sud
blob(5, 14, 4.5, 4);      // recoin ouest : plantes carnivores
blob(41, 13, 4.5, 4);     // recoin nord-est : spirale de spores, trésor
blob(40, 33, 4, 3.2);     // recoin sud-est
boyau([[23, 32], [23, 36], [23, 41]], 1.8);
boyau([[23, 12], [23, 4]], 1.8);   // sortie nord : vers les cavernes profondes (chapitre II)
boyau([[9, 16], [14, 19]], 1.7); boyau([[37, 15], [34, 18]], 1.7); boyau([[37, 31], [33, 28]], 1.7);
const sp = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'assets', 'monde2d', 'sprites.json'))).pieces;
const objets = [], solidesSup = []; const o = (id, x, y, opt) => objets.push(opt ? [id, Math.round(x), Math.round(y), opt] : [id, Math.round(x), Math.round(y)]);
const sol = (id, x, y, opt = {}) => o(id, x, y, { t: 'sol', n: 1, ...opt });
// chemins de terre : de l'entrée à la place, puis un petit chemin droit jusqu'au seuil de chaque maison (arrivée perpendiculaire)
const chemins = [{ pts: [[460, 840], [460, 700], [452, 600], [440, 520]], l: 40 }, { pts: [[330, 540], [440, 540], [560, 540]], l: 30 }];
const maison = (id, x, y) => { o(id, x, y); chemins.push({ pts: [[x, y + 40], [x, y + 4]], l: 24 }); chemins.push({ pts: [[x, y + 40], [x < 440 ? x + 80 : x - 80, y + 62], [x < 440 ? 380 : 500, 540]], l: 22 }) };
maison('champi-orange', 240, 336); maison('champi-haute', 440, 286); maison('champi-rouge', 650, 336); maison('champi-brune', 270, 506); maison('champi-bleue', 630, 500);
// place : puits, étal de champignons, potager, plantes lumineuses autour (jamais au milieu du passage)
o('puits-champi', 440, 440); o('panier-champis', 392, 452); o('myconide-rouge', 500, 466); o('myconide-orange', 410, 420);
o('potager-myco', 356, 628, {}); o('lampadaire-champi', 296, 596); o('lampadaire-champi', 596, 590); o('champignons-verts', 560, 640, { n: 1 }); o('clochettes-bleues', 420, 664, { n: 1 });
o('fougere-lumineuse', 146, 400); o('fougere-lumineuse', 760, 420); o('lianes-lumineuses', 410, 168, { n: 1 }); o('lianes-lumineuses', 520, 168, { n: 1 });
o('champignons-verts', 190, 580, { n: 1 }); o('clochettes-bleues', 710, 560, { n: 1 }); o('champignons-verts', 740, 280, { n: 1 });
// entrée
o('lampadaire-champi', 400, 740); o('lampadaire-champi', 520, 740); o('clochettes-bleues', 540, 790, { n: 1 }); o('champignons-verts', 380, 790, { n: 1 });
// recoin ouest : plante carnivore gardant un coffre
o('plante-carnivore', 92, 330); o('coffre-ferme', 130, 340); o('champignons-verts', 70, 270, { n: 1 }); sol('flaque-acide', 100, 300);
// recoin nord-est : spirale de spores, coffre doré
o('spirale-spores', 820, 250, { n: 1 }); o('coffre-or', 850, 296); o('fiole-etoiles', 800, 300, { n: 1 });
// recoin sud-est
o('sac-cuir', 800, 680); o('clochettes-bleues', 830, 650, { n: 1 }); o('pendentif-colibri', 780, 690, { n: 1 });
const recaler = require('./recaler.cjs');
const carte = {
  nom: 'Le quartier des myconides', titre: 'Chapitre 1 : le quartier des myconides', T, sol: 'foret', roche: 'myco', largeur: W, hauteur: H, grille: g.map(r => r.join('')), chemins, groupe: ['kala', 'bolduc', 'jhimm'],
  spawn: [460, 800], porte: null, bumper: null, lim: [12, 40, W - 12, H - 2], solidesSup, objets, quete: 'Parle aux myconides.',
  sorties: [{ r: [430, H - 10, 490, H], vers: 'escalier', depart: [192, 150] }, { r: [430, 40, 490, 60], vers: 'cavernes', depart: [460, 740] }],
};
recaler(carte); fs.writeFileSync(path.join(__dirname, '..', '..', 'assets', 'monde2d', 'cartes', 'myconides.json'), JSON.stringify(carte)); console.log('MYCO OK', objets.length, 'objets');
