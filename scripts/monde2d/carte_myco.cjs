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
// chemins de terre : tracés droits, horizontaux ou verticaux, angles nets (le héros marche en ligne droite)
const chemins = [{ pts: [[460, 840], [460, 326]], l: 40 }, { pts: [[240, 440], [650, 440]], l: 30 }, { pts: [[270, 590], [630, 590]], l: 30 }];
const maison = (id, x, y, ligne) => { o(id, x, y); chemins.push({ pts: [[x, ligne], [x, y + 4]], l: 24 }) };
maison('champi-orange', 240, 336, 440); maison('champi-haute', 460, 286, 440); maison('champi-rouge', 650, 336, 440); maison('champi-brune', 270, 506, 590); maison('champi-bleue', 630, 500, 590);
// place : puits, étal de champignons et myconides de part et d'autre de l'axe, jamais sur un chemin
o('puits-champi', 360, 500); o('panier-champis', 320, 530); o('myconide-rouge', 540, 506); o('myconide-orange', 404, 530);
o('potager-myco', 330, 700, {}); o('lampadaire-champi', 392, 640); o('lampadaire-champi', 540, 640); o('champignons-verts', 560, 700, { n: 1 }); o('clochettes-bleues', 400, 700, { n: 1 });
o('fougere-lumineuse', 146, 400); o('fougere-lumineuse', 760, 420); o('lianes-lumineuses', 410, 168, { n: 1 }); o('lianes-lumineuses', 520, 168, { n: 1 });
o('champignons-verts', 190, 580, { n: 1 }); o('clochettes-bleues', 710, 560, { n: 1 }); o('champignons-verts', 740, 280, { n: 1 });
// entrée
o('lampadaire-champi', 400, 760); o('lampadaire-champi', 520, 760); o('clochettes-bleues', 540, 800, { n: 1 }); o('champignons-verts', 380, 800, { n: 1 });
// recoin ouest : plante carnivore gardant un coffre
o('plante-carnivore', 92, 330); o('coffre-ferme', 130, 340); o('champignons-verts', 70, 270, { n: 1 }); sol('flaque-acide', 100, 300);
// recoin nord-est : spirale de spores, coffre doré
o('spirale-spores', 820, 250, { n: 1 }); o('coffre-or', 850, 296); o('fiole-etoiles', 800, 300, { n: 1 });
// recoin sud-est
o('sac-cuir', 800, 680); o('clochettes-bleues', 830, 650, { n: 1 }); o('pendentif-colibri', 780, 690, { n: 1 });
const recaler = require('./recaler.cjs');
const carte = {
  nom: 'Le quartier des myconides', titre: 'Chapitre 2 : le quartier des myconides', T, sol: 'foret', roche: 'myco', largeur: W, hauteur: H, grille: g.map(r => r.join('')), chemins, groupe: ['kala', 'bolduc', 'jhimm'],
  spawn: [460, 800], porte: null, bumper: null, lim: [12, 40, W - 12, H - 2], solidesSup, objets, quete: 'Parle aux myconides.',
  sorties: [{ r: [430, H - 10, 490, H], vers: 'escalier', depart: [192, 150] }, { r: [430, 40, 490, 60], vers: 'cavernes', depart: [460, 740] }],
};
recaler(carte); { let al = 0; for (const [id, x, y, op] of objets) { if (op && (op.t === 'sol' || op.n)) continue; for (const { pts, l } of chemins) for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], dx = Math.max(Math.min(x0, x1) - l / 2 - 8 - x, 0, x - Math.max(x0, x1) - l / 2 - 8), dy = Math.max(Math.min(y0, y1) - 6 - y, 0, y - Math.max(y0, y1) - 6); if (x > Math.min(x0, x1) - l / 2 - 10 && x < Math.max(x0, x1) + l / 2 + 10 && y > Math.min(y0, y1) - 4 && y < Math.max(y0, y1) + 10 && !/^champi-/.test(id)) { console.log('SUR LE CHEMIN', id, x, y); al++ } } } console.log(al, 'alerte(s)') } fs.writeFileSync(path.join(__dirname, '..', '..', 'assets', 'monde2d', 'cartes', 'myconides.json'), JSON.stringify(carte)); console.log('MYCO OK', objets.length, 'objets');
