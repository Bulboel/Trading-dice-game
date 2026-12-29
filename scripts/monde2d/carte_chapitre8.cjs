// Chapitre 8 : le campement, le rêve d'Orcus, la route de neige, la route de brume, le village de Mirrhol, l'auberge, la pierre d'Aliam, la grotte des ombres.
// node scripts/monde2d/carte_chapitre8.cjs   (après lancer_ch8_9.py pour les images). Tableau de référence : monde2d-histoire/tableau-chapitres-8-9.md
// Règles de Jo : chemins droits, une seule famille de teintes par lieu, objets adossés ou en petites scènes, rien au milieu d'un passage, panneau de destination à chaque entrée et sortie.
const A = require('./aide_cartes.cjs'), recaler = require('./recaler.cjs');
const BORD_NEIGE = [232, 224, 208];
const O = (objets, id, x, y, opt) => objets.push(opt ? [id, Math.round(x), Math.round(y), opt] : [id, Math.round(x), Math.round(y)]);
const base = (nom, G, objets, extra) => ({ nom, titre: nom, T: 20, sol: 'foret', largeur: G.W, hauteur: G.H, grille: G.g.map(r => r.join('')), groupe: ['kala', 'jhimm', 'grimgors'], porte: null, bumper: null, solidesSup: [], objets, ...extra });
const NEIGE = { herbe: 'neige', terre: 'neige_chemin', bord: BORD_NEIGE, particules: 'neige' };
const SAPINS = [['ne-sapin', 6], ['ne-sapin-petit', 4]];

// ------------------------------------------------------------ 8.1 Le campement : une clairière de forêt, la tente, le feu, deux troncs pour s'asseoir ; la forêt se referme tout autour ; le sentier part au nord
{
  const G = A.grille(22, 28), R = A.rng(81), objets = [];
  G.ell(11, 17, 8.4, 7.6, '.'); G.rect(10, 0, 12, 10, 't');
  O(objets, 'campement', 168, 292); O(objets, 'tronc', 270, 318); O(objets, 'souche', 300, 296); O(objets, 'sac-cuir', 112, 318, { n: 1 }); O(objets, 'sacoche', 232, 286, { n: 1 });
  O(objets, 'rocher-petit', 336, 392); O(objets, 'fougere', 90, 360, { n: 1 }); O(objets, 'champignons-bruns', 322, 352, { n: 1 });
  A.arbres(G, objets, R, [['arbre-rond', 6], ['sapin', 4]]);
  A.ecrire('ch8-campement', base('Le campement', G, objets, { spawn: [220, 452], lim: [12, 20, G.W - 12, G.H - 24], quete: 'Le camp est monté : approche-toi du feu.', voile: { c: 'rgb(255,196,150)', mode: 'multiply' },
    panneaux: [{ x: 286, y: 196, texte: 'Route de Mirrhol', d: 'n' }, { x: 104, y: 302, texte: 'La tente', d: 'n' }],
    sorties: [{ r: [200, 0, 260, 24], vers: 'ch8-route-neige', depart: [190, 770], nom: 'Route de Mirrhol' }, { r: [112, 250, 128, 290], vers: 'ch8-reve', depart: [192, 142], nom: 'La tente' }] }));
  A.controle('ch8-campement', G, objets);
}
// ------------------------------------------------------------ 8.2 Le rêve partagé (le cauchemar passé au violet) : une plate-forme de pierre ; Orcus et Caleïzis y complotent
{
  const objets = [];
  A.ecrire('ch8-reve', { nom: 'Le rêve partagé', titre: 'Le rêve partagé', sol: 'fond', fond: 'reve-orcus', T: 20, largeur: 384, hauteur: 216, grille: [], spawn: [192, 140], porte: null, bumper: null, lim: [110, 126, 276, 158], solidesSup: [], objets, quete: 'Approche-toi des deux ombres qui parlent.', groupe: ['kala', 'jhimm', 'grimgors'],
    panneaux: [{ x: 150, y: 152, texte: 'Le camp', d: 's' }],
    sorties: [{ r: [150, 156, 234, 158], vers: 'ch8-campement', depart: [168, 312], nom: 'Le camp' }] });
  console.log('CH8-REVE OK');
}
// ------------------------------------------------------------ 8.3 Vers Mirrhol : la route de neige, tout droit puis un décroché ; une clairière où l'on joue aux dés
{
  const G = A.grille(20, 40), R = A.rng(83), objets = [];
  G.rect(8, 28, 10, 39, 't'); G.rect(8, 26, 14, 28, 't'); G.rect(12, 0, 14, 28, 't');
  G.rect(3, 12, 10, 24, '.'); G.rect(15, 5, 18, 12, '.'); G.rect(2, 30, 6, 36, '.'); G.rect(11, 17, 11, 19, '.'); G.rect(7, 32, 7, 34, '.');
  // la clairière de la partie : une pierre, des bûches, une flaque gelée, une congère, un panneau
  O(objets, 'ne-rocher', 72, 330); O(objets, 'ne-bois', 80, 436); O(objets, 'ne-glace', 100, 394, { n: 1 }); O(objets, 'ne-congere', 160, 470, { n: 1 }); O(objets, 'ne-buisson', 52, 420);
  O(objets, 'ne-arbre-mort', 360, 190); O(objets, 'ne-buisson', 330, 226); O(objets, 'ne-congere', 292, 112, { n: 1 });
  O(objets, 'ne-rocher', 54, 700); O(objets, 'ne-buisson', 100, 716);
  A.arbres(G, objets, R, SAPINS);
  A.ecrire('ch8-route-neige', base('Vers Mirrhol', G, objets, { ...NEIGE, spawn: [180, 770], lim: [12, 20, G.W - 12, G.H - 4], quete: 'Suis la route : la neige commence.',
    panneaux: [{ x: 234, y: 786, texte: 'Le campement', d: 's' }, { x: 340, y: 40, texte: 'La route de Mirrhol', d: 'n' }],
    sorties: [{ r: [160, 788, 220, G.H], vers: 'ch8-campement', depart: [230, 40], nom: 'Le campement' }, { r: [240, 0, 300, 24], vers: 'ch8-route-brume', depart: [200, 690], nom: 'La route de Mirrhol' }] }));
  A.controle('ch8-route-neige', G, objets);
}
// ------------------------------------------------------------ 8.4 La route de Mirrhol : brume épaisse, silhouettes d'ombres ; Matrick attend au milieu du chemin
{
  const G = A.grille(20, 36), R = A.rng(84), objets = [];
  G.rect(9, 0, 11, 35, 't'); G.rect(3, 19, 8, 26, '.'); G.rect(12, 8, 17, 14, '.');
  O(objets, 'ne-arbre-mort', 70, 470); O(objets, 'ne-rocher', 330, 268); O(objets, 'ne-buisson', 300, 290); O(objets, 'ne-panneau', 262, 640);
  O(objets, 'al-brume', 80, 520, { t: 'sol', n: 1 }); O(objets, 'al-brume', 330, 200, { t: 'sol', n: 1 }); O(objets, 'al-brume', 70, 150, { t: 'sol', n: 1 }); O(objets, 'al-brume', 340, 590, { t: 'sol', n: 1 });
  A.arbres(G, objets, R, SAPINS);
  A.ecrire('ch8-route-brume', base('La route de Mirrhol', G, objets, { ...NEIGE, spawn: [200, 690], lim: [12, 20, G.W - 12, G.H - 4], quete: 'La brume est épaisse : avance vers Matrick.', voile: { c: 'rgba(190,175,230,.26)' },
    panneaux: [{ x: 150, y: 706, texte: 'Vers Mirrhol : la neige', d: 's' }, { x: 150, y: 40, texte: 'Le village de Mirrhol', d: 'n' }],
    sorties: [{ r: [180, 708, 240, G.H], vers: 'ch8-route-neige', depart: [270, 30], nom: 'Retour : la neige' }, { r: [180, 0, 240, 24], vers: 'mirrhol', depart: [230, 640], nom: 'Le village de Mirrhol' }] }));
  A.controle('ch8-route-brume', G, objets);
}

// ------------------------------------------------------------ 8.5 Mirrhol : une rue droite entre une porte ouverte au sud et la route de la pierre au nord ; l'auberge à l'est, la maison de la cartographe à l'ouest ; un chemin vers l'est (Forfalla, chapitre 9)
{
  const G = A.grille(24, 34), R = A.rng(85), objets = [];
  G.rect(1, 3, 22, 30, '.'); G.rect(10, 0, 12, 33, 't'); G.rect(13, 27, 23, 28, 't'); G.rect(13, 21, 19, 22, 't');
  O(objets, 'mi-portail-g', 162, 642); O(objets, 'mi-portail-d', 298, 642);                       // la porte du village, ouverte au milieu de la rue
  O(objets, 'mi-tour', 64, 190); O(objets, 'mi-maison-a', 100, 330); O(objets, 'mi-cartographe', 98, 470);   // côté ouest, serrés, façades sur la rue
  O(objets, 'mi-maison-b', 380, 240); O(objets, 'mi-auberge', 372, 420);                          // côté est
  O(objets, 'mi-puits', 150, 570); O(objets, 'mi-lanterne', 186, 612); O(objets, 'mi-lanterne', 186, 300); O(objets, 'mi-lanterne', 186, 120);
  O(objets, 'ne-bois', 312, 456, { n: 1 }); O(objets, 'ne-congere', 420, 330, { n: 1 }); O(objets, 'ne-rocher', 60, 612); O(objets, 'ne-buisson', 96, 628); O(objets, 'ne-buisson', 420, 600);
  O(objets, 'ne-sapin-petit', 430, 100, { t: 'arbre' }); O(objets, 'ne-sapin-petit', 44, 90, { t: 'arbre' });
  A.arbres(G, objets, R, SAPINS);
  A.ecrire('mirrhol', base('Le village de Mirrhol', G, objets, { ...NEIGE, spawn: [230, 640], lim: [12, 10, G.W - 8, G.H - 4], quete: 'Mirrhol : suis Matrick jusqu’à l’auberge.', voile: { c: 'rgba(205,200,235,.12)' },
    panneaux: [{ x: 286, y: 668, texte: 'La route de la brume', d: 's' }, { x: 286, y: 46, texte: 'La pierre d’Aliam', d: 'n' }, { x: 412, y: 456, texte: 'L’auberge de Mirrhol', d: 'n' }, { x: 438, y: 538, texte: 'Route de Forfalla', d: 'e' }, { x: 60, y: 478, texte: 'Vanessa, cartographe', d: '-' }],
    sorties: [{ r: [200, 668, 260, G.H], vers: 'ch8-route-brume', depart: [210, 40], nom: 'La route de la brume' }, { r: [200, 0, 260, 24], vers: 'ch8-aliam', depart: [230, 770], nom: 'La pierre d’Aliam' },
      { r: [354, 424, 390, 442], vers: 'mirrhol-auberge', depart: [192, 200], nom: 'L’auberge de Mirrhol' }, { r: [470, 540, 480, 580], vers: 'ch9-route-forfalla', depart: [30, 770], nom: 'Route de Forfalla' }] }));
  A.controle('mirrhol', G, objets);
}
// ------------------------------------------------------------ 8.5 L'auberge de Mirrhol (fond d'une image) : comptoir à gauche, cheminée au fond, escalier à droite
{
  A.ecrire('mirrhol-auberge', { nom: 'L’auberge de Mirrhol', titre: 'L’auberge de Mirrhol', sol: 'fond', fond: 'auberge', T: 20, largeur: 384, hauteur: 216, grille: [], spawn: [192, 200], porte: null, bumper: null, lim: [12, 152, 372, 208], groupe: ['kala', 'jhimm', 'grimgors'],
    solidesSup: [[0, 100, 40, 180], [40, 100, 92, 164], [92, 100, 140, 150], [298, 100, 384, 166]], objets: [], quete: 'Un repas chaud : approche-toi de la cheminée.',
    panneaux: [{ x: 178, y: 206, texte: 'Mirrhol', d: 's' }],
    sorties: [{ r: [150, 205, 234, 216], vers: 'mirrhol', depart: [372, 446], nom: 'Mirrhol' }] });
  console.log('MIRRHOL-AUBERGE OK');
}
// ------------------------------------------------------------ 8.6 et 8.7 La pierre d'Aliam : sentier de brume, clairière du mégalithe, menhirs, bouche de la grotte à l'est
{
  const G = A.grille(24, 40), R = A.rng(86), objets = [];
  G.ell(12, 17, 10.5, 11, '.'); G.rect(10, 27, 12, 39, 't');
  O(objets, 'al-dolmen', 170, 246); O(objets, 'al-dalle', 172, 330, { t: 'sol', n: 1 }); O(objets, 'al-menhir', 78, 296); O(objets, 'al-menhir-petit', 112, 392); O(objets, 'al-grotte', 386, 252);
  O(objets, 'al-cairn', 52, 372); O(objets, 'al-menhir-petit', 398, 372); O(objets, 'al-brume', 262, 226, { t: 'sol', n: 1 }); O(objets, 'al-brume', 120, 470, { t: 'sol', n: 1 }); O(objets, 'al-brume', 352, 450, { t: 'sol', n: 1 });
  O(objets, 'ne-rocher', 330, 520); O(objets, 'ne-buisson', 372, 536);
  A.arbres(G, objets, R, SAPINS);
  A.ecrire('ch8-aliam', base('La pierre d’Aliam', G, objets, { ...NEIGE, spawn: [230, 770], lim: [12, 20, G.W - 12, G.H - 4], quete: 'La brume s’épaissit : avance vers la pierre.', voile: { c: 'rgba(190,175,230,.2)' },
    panneaux: [{ x: 280, y: 774, texte: 'Mirrhol', d: 's' }, { x: 340, y: 282, texte: 'La grotte des ombres', d: 'n' }],
    solidesSup: [], sorties: [{ r: [200, 780, 260, G.H], vers: 'mirrhol', depart: [230, 40], nom: 'Mirrhol' }, { r: [374, 256, 400, 272], vers: 'ch8-grotte-ombres', depart: [300, 600], nom: 'La grotte des ombres' }] }));
  A.controle('ch8-aliam', G, objets);
}
// ------------------------------------------------------------ 8.8 La grotte des ombres : un couloir et une très grande salle (roche grise teintée de violet)
{
  const cols = 30, rows = 32, G = A.grille(cols, rows, 'f'), objets = [];
  G.rect(13, 25, 16, 31, 'm'); G.rect(3, 5, 26, 24, 'm');
  const O2 = (id, x, y, opt) => objets.push(opt ? [id, Math.round(x), Math.round(y), opt] : [id, Math.round(x), Math.round(y)]);
  O2('stalagmites', 80, 200); O2('stalagmite', 530, 190); O2('stalagmites', 520, 400); O2('stalagmite', 70, 410); O2('cristaux-bleus', 110, 150, { n: 1 }); O2('al-brume', 150, 300, { t: 'sol', n: 1 }); O2('al-brume', 450, 280, { t: 'sol', n: 1 });
  O2('al-menhir', 300, 150); O2('stalagmite', 220, 446); O2('stalagmite', 380, 450);
  const carte = base('La grotte des ombres', G, objets, { sol: 'foret', roche: 'ombres', faceW: 120, particules: 'poussiere', spawn: [300, 610], lim: [12, 20, G.W - 12, G.H - 2], quete: 'La salle est immense : avance vers le gardien.', voile: { c: 'rgba(110,90,170,.16)' },
    panneaux: [{ x: 352, y: 612, texte: 'Sortie : la pierre d’Aliam', d: 's' }],
    sorties: [{ r: [250, 622, 330, 640], vers: 'ch8-aliam', depart: [386, 284], nom: 'La pierre d’Aliam' }] });
  recaler(carte, /^$/); A.ecrire('ch8-grotte-ombres', carte); A.controle('ch8-grotte-ombres', G, objets);
}
