// La mine de Berdésa à explorer : entrée, couloirs à rails, salle-carrefour, salle ouest au coffre, salle de l'est (campement), recoins avec trésors, raccourci, grande salle du fond (tunnel vers l'éboulis).
// node scripts/monde2d/carte_mine.cjs
const fs = require('fs'), path = require('path');
const T = 20, COLS = 48, ROWS = 40, W = COLS * T, H = ROWS * T;
const g = Array.from({ length: ROWS }, () => Array(COLS).fill('f'));
const salle = (c0, r0, c1, r1) => { for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) g[r][c] = 'm' };
// salles
salle(19, 31, 29, 36);   // A entrée
salle(17, 20, 33, 25);   // B carrefour
salle(3, 16, 9, 26);     // C ouest : coffre
salle(15, 4, 35, 11);    // E grande salle du fond
salle(39, 14, 45, 26);   // D est : campement
salle(40, 5, 45, 9);     // F recoin nord-est
salle(12, 28, 18, 32);   // G recoin sud-ouest
salle(31, 32, 37, 35);   // H recoin sud-est
// couloirs
salle(24, 26, 26, 30); salle(9, 21, 16, 23); salle(34, 21, 38, 23); salle(24, 12, 26, 19);
salle(5, 9, 6, 15); salle(5, 6, 14, 7); salle(42, 10, 43, 13); salle(15, 26, 16, 27); salle(30, 33, 30, 34); salle(24, 37, 26, 39);
const sp = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'assets', 'monde2d', 'sprites.json'))).pieces;
const objets = [], solidesSup = []; const o = (id, x, y, opt) => objets.push(opt ? [id, Math.round(x), Math.round(y), opt] : [id, Math.round(x), Math.round(y)]);
const sol = (id, x, y, opt = {}) => o(id, x, y, { t: 'sol', n: 1, ...opt });   // pièce posée à plat, sous les héros
const dim = id => { const d = sp[id]; return [d.bw / 4 - 4, d.bh / 4 - 4] };
const trou = (id, x, y) => { sol(id, x, y); const [w, h] = dim(id); solidesSup.push([x - w / 2 + 6, y - h + 6, x + w / 2 - 6, y - 4]) };
// A : entrée. Outils et caisses dans les coins, torches de chaque côté de l'ouverture, rails qui partent vers le nord
o('torche-murale', 458, 640); o('torche-murale', 542, 640);
o('tonneau-pioches', 400, 730); o('caisse-minerai', 436, 732); o('wagon-minerai', 566, 734); o('panneau-mine', 590, 700);
for (let y = 700; y >= 520; y -= 36) sol('rail-pose', 500, y);
// couloir sud-nord : poutres de soutien
o('lanterne-mine', 464, 590); o('lanterne-mine', 536, 590);   // v603 : posées contre les parois, le couloir reste franchissable
// B : carrefour à rails, lanternes, caisse et tonneau contre les murs
sol('rail-bifurcation', 500, 484); o('torche-murale', 410, 432); o('torche-murale', 592, 432);
o('caisse-croix', 664, 510); o('tonneau', 352, 508); o('cristal-bleu', 654, 440, { n: 1 }); o('tas-pierres', 372, 440);
// couloir ouest
o('lanterne-mine', 238, 440);
// C : salle ouest, coffre contre le mur du fond
o('coffre-ferme', 92, 372); o('cristaux-bleus', 168, 372); o('torche-murale', 128, 352); o('sacoche', 86, 528); o('tas-pierres', 170, 532); sol('pieces-cuivre', 138, 456, { n: 1 });
// couloir nord (raccourci) : lanterne à mi-chemin
o('lanterne-mine', 118, 250); o('lanterne-mine', 250, 150);
// couloir du carrefour vers la grande salle
for (let y = 470 - 0; y >= 270; y -= 36) if (y < 380) sol('rail-pose', 500, y);
o('torche-murale', 470, 330); o('torche-murale', 532, 330);
// E : grande salle du fond : tunnel (vers l'éboulis) entre deux torches, gouffre à l'ouest, trésors dans les coins
o('tunnel-roche', 510, 142); o('torche-murale', 440, 118); o('torche-murale', 580, 118);
trou('gouffre', 372, 206); o('poutres-cassees', 424, 232, { n: 1 });
o('coffre-or', 688, 120); sol('pieces-cuivre', 650, 124); o('cristaux-bleus', 326, 118); o('fiole-etoiles', 338, 232, { n: 1 });
o('wagon-minerai', 640, 232); o('caisse-minerai', 684, 234); o('dague-runes', 610, 214, { n: 1 });
// D : salle de l'est, campement abandonné
o('campement', 842, 352); sol('squelette-allonge', 836, 478); o('cle-argent', 884, 492, { n: 1 }); o('sacoche', 800, 520); o('lanterne-mine', 818, 420);
o('torche-murale', 876, 300);
// F : recoin nord-est, un aventurier assis contre la paroi
o('squelette-assis', 868, 190, { f: 1 }); o('sacoche', 818, 182); o('sac-cuir', 836, 142); o('pendentif-colibri', 858, 196, { n: 1 });
// G : recoin sud-ouest
o('fiole-etoiles', 272, 604, { n: 1 }); o('caisse-croix', 340, 636); o('tonneau', 300, 640); o('cristal-jaune', 262, 646, { n: 1 });
// H : recoin sud-est
o('tas-or', 690, 690); o('caisse-minerai', 650, 688); o('poutres-cassees', 716, 678, { n: 1 });
const recaler = require('./recaler.cjs');
const carte = {
  nom: 'La mine de Berdésa', titre: 'Chapitre 1 : la mine', T, sol: 'foret', roche: 'mine', largeur: W, hauteur: H, grille: g.map(r => r.join('')), groupe: ['bolduc', 'grimgors', 'jhimm'],
  spawn: [500, 724], porte: null, bumper: null, lim: [12, 40, W - 12, H - 2], solidesSup, objets, quete: 'Explore la mine : les mineurs sont au fond.',
  sorties: [{ r: [470, H - 10, 530, H], vers: 'berdesa', depart: [320, 176] }, { r: [488, 140, 532, 156], vers: 'mine', depart: [192, 190] }],
};
recaler(carte); fs.writeFileSync(path.join(__dirname, '..', '..', 'assets', 'monde2d', 'cartes', 'mine-galeries.json'), JSON.stringify(carte)); console.log('MINE OK', objets.length, 'objets');
