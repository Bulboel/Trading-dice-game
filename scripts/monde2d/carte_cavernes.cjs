// Les cavernes profondes (chapitre II, partie 7) : roche vert-gris, couloirs humides, grande caverne à la mare centrale, camp abandonné de l'autre côté, recoins aux trésors.
// node scripts/monde2d/carte_cavernes.cjs
const fs = require('fs'), path = require('path');
const T = 20, COLS = 46, ROWS = 42, W = COLS * T, H = ROWS * T;
const g = Array.from({ length: ROWS }, () => Array(COLS).fill('f'));
const blob = (cc, rr, rx, ry) => { for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (((c + .5 - cc) / rx) ** 2 + ((r + .5 - rr) / ry) ** 2 < 1) g[r][c] = 'm' };
const boyau = (pts, rad) => { for (let i = 0; i < pts.length - 1; i++) { const [a, b] = pts[i], [c, d] = pts[i + 1], n = Math.ceil(Math.hypot(c - a, d - b) * 3); for (let k = 0; k <= n; k++) blob(a + (c - a) * k / n, b + (d - b) * k / n, rad, rad) } };
blob(23, 37, 6, 3.6);     // A entrée (par le quartier des myconides)
blob(10, 27, 5, 4);       // B salle des lianes
blob(26, 16, 15, 10);     // C grande caverne : la mare au centre
blob(41, 6, 4, 3.4);      // D recoin nord-est : trésor
blob(40, 33, 4.4, 3.4);   // E recoin sud-est
boyau([[23, 38], [23, 41]], 1.7);                 // sortie vers les myconides
boyau([[23, 36], [16, 30], [10, 27]], 1.8);       // A → B
boyau([[12, 25], [16, 22], [20, 19]], 1.8);       // B → C
boyau([[23, 34], [27, 28], [27, 22]], 1.8);       // A → C (raccourci)
boyau([[34, 12], [39, 8], [41, 6]], 1.7);         // C → D
boyau([[30, 24], [36, 30], [40, 33]], 1.7);       // C → E
const sp = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'assets', 'monde2d', 'sprites.json'))).pieces;
const objets = [], solidesSup = []; const o = (id, x, y, opt) => objets.push(opt ? [id, Math.round(x), Math.round(y), opt] : [id, Math.round(x), Math.round(y)]);
const sol = (id, x, y, opt = {}) => o(id, x, y, { t: 'sol', n: 1, ...opt });
const dim = id => { const d = sp[id]; return [d.bw / 4 - 4, d.bh / 4 - 4] };
const trou = (id, x, y) => { sol(id, x, y); const [w, h] = dim(id); solidesSup.push([x - w / 2 + 8, y - h + 8, x + w / 2 - 8, y - 6]) };
// C : la mare au centre, le ver y plonge ; le camp abandonné sur la rive est
trou('mare-large', 500, 380); o('ver-geant', 500, 340);
o('campement', 690, 380); o('squelette-assis', 640, 420); o('squelette-allonge', 730, 430, { f: 1 }); o('sacoche', 600, 396, { n: 1 }); sol('flaque-acide', 560, 400);
o('stalagmites', 330, 250); o('roche-bleue-grosse', 370, 400); o('champignons-lumineux', 330, 330, { n: 1 });
// A / B : salle des lianes, entrée
o('lianes-lumineuses', 150, 520, { n: 1 }); o('lianes-lumineuses', 250, 520, { n: 1 }); o('plante-carnivore', 80, 580); o('fougere-lumineuse', 200, 590);
o('stalagmites', 380, 720); o('roche-bleue-petite', 540, 730); o('champignons-lumineux', 560, 700, { n: 1 });
// D : trésor
o('coffre-ferme', 800, 130); o('sac-cuir', 840, 150, { n: 1 }); sol('pieces-cuivre', 780, 150);
// E : recoin sud-est
o('coffre-or', 780, 650); o('cristaux-bleus', 840, 690); sol('cle-argent', 760, 690, { n: 1 });
const recaler = require('./recaler.cjs');
const carte = {
  nom: 'Les cavernes profondes', titre: 'Chapitre 2 : les cavernes profondes', T, sol: 'foret', roche: 'caverne', largeur: W, hauteur: H, grille: g.map(r => r.join('')), chemins: [], groupe: ['kala', 'bolduc', 'grimgors'],
  spawn: [460, 740], porte: null, bumper: null, lim: [12, 40, W - 12, H - 2], solidesSup, objets, quete: 'Avance dans les cavernes, vers la mare.',
  sorties: [{ r: [430, H - 10, 490, H], vers: 'myconides', depart: [460, 110] }],
};
recaler(carte); fs.writeFileSync(path.join(__dirname, '..', '..', 'assets', 'monde2d', 'cartes', 'cavernes.json'), JSON.stringify(carte)); console.log('CAVERNES OK', objets.length, 'objets');
