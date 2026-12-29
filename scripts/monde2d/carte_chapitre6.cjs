// Chapitre 6 : le domaine d'Erevan. Cartes bâties d'après le tableau /mnt/project-files/monde2d/chapitres-6-7-tableau.md (une carte par lieu du texte, reliées à pied).
// node scripts/monde2d/carte_chapitre6.cjs   (images : python3 scripts/monde2d/lancer_ch6_7.py ch6)
// Chaque entrée et chaque sortie porte un panneau (champ `panneaux` : x, y, t = nom de la destination) ; le fil « Intégrer le monde 2D au jeu » en fait le panneau commun.
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..', '..', 'assets', 'monde2d', 'cartes'), ecrire = (id, c) => fs.writeFileSync(path.join(dir, id + '.json'), JSON.stringify(c));
const recaler = require('./recaler.cjs');
const GROUPE = ['kala', 'jhimm', 'grimgors'];   // Bolduc mène (histoire.json : heros), Bosco n'a pas de planche de marche
const COUPES = { 'ch6-domaine': [480, 680], 'ch6-champignons': [660, 820], 'ch6-fromage': [450, 590], 'ch6-arene': [420, 740], 'ch6-champ': [660, 780] };
const ay = (id, y) => { const c = COUPES[id]; return c && y > c[1] ? y - (c[1] - c[0]) : y };   // ordonnée dans la carte coupée
const dep = (id, [x, y]) => [x, ay(id, y)];
const LIBRE = /^(egide-pied|escalier|stele|torche|meule-maison|champi-metal-geant|panneau|statue-archere|oeil|pont|drone|rampe|barriere|echelle|banniere)/;
const SOLIDES_N = /^(egide-pied|escalier-egide|meule-maison|pont-lumiere|rampe)/;   // posés sans obstacle propre : leurs obstacles sont dessinés à la main
// ---------------------------------------------------------------- cartes à grille de roche (comme carte_chapitre3.cjs) : 'f' mur, 'm' sol de marche
function carteRoche(id, o) {
  const T = 20, W = o.cols * T; let H = o.rows * T; const g = Array.from({ length: o.rows }, () => Array(o.cols).fill('f'));
  const rect = (c0, r0, c1, r1) => { for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (g[r]?.[c] !== undefined) g[r][c] = 'm' };
  const eau = (c0, r0, c1, r1) => { for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (g[r]?.[c] !== undefined) g[r][c] = 'e' };
  o.sol(rect, eau);
  const objets = [], solidesSup = [], panneaux = [];
  const O = (i, x, y, opt) => objets.push(opt ? [i, Math.round(x), Math.round(y), opt] : [i, Math.round(x), Math.round(y)]);
  const S = (i, x, y, opt = {}) => O(i, x, y, { t: 'sol', n: 1, ...opt });
  const P = (x, y, t) => { O('panneau', x, y); panneaux.push({ x: Math.round(x), y: Math.round(y), t }) };
  o.decor(O, S, solidesSup, P);
  const cp = COUPES[id];
  if (cp) {   // on retire la bande [y0, y1] (trop de couloir vide) : rangées, objets, panneaux et obstacles en dessous remontent
    const d = cp[1] - cp[0], r0 = cp[0] / T, r1 = cp[1] / T, dec = y => y > cp[1] ? y - d : y;
    g.splice(r0, r1 - r0); const ok = y => y <= cp[0] || y > cp[1];
    for (let i = objets.length - 1; i >= 0; i--) { if (!ok(objets[i][2])) objets.splice(i, 1); else objets[i][2] = dec(objets[i][2]) }
    for (let i = panneaux.length - 1; i >= 0; i--) { if (!ok(panneaux[i].y)) panneaux.splice(i, 1); else panneaux[i].y = dec(panneaux[i].y) }
    solidesSup.forEach(r => { r[1] = dec(r[1]); r[3] = dec(r[3]) });
    o.sorties.forEach(q => { q.r[1] = dec(q.r[1]); q.r[3] = dec(q.r[3]) }); o.spawn[1] = dec(o.spawn[1]); H -= d; o.rows -= d / T;
  }
  const carte = { nom: o.nom, titre: o.nom, T, sol: 'foret', roche: o.roche, eauSol: o.eauSol, bergeEau: o.bergeEau, faceW: o.faceW, largeur: W, hauteur: H, grille: g.map(r => r.join('')), chemins: [], groupe: o.groupe || GROUPE, spawn: o.spawn, porte: null, bumper: null,
    lim: [12, 20, W - 12, H - 2], solidesSup, objets, quete: o.quete, sorties: o.sorties, panneaux };
  recaler(carte, o.exceptions || LIBRE);
  ecrire(id, carte); console.log(id.toUpperCase(), 'OK', objets.length, 'objets');
}
// intérieur d'une image : sol de marche en bas
const salle = (id, nom, quete, lim, solides, sorties, panneaux, spawn = [192, 200], objets = []) => ecrire(id, { nom, titre: nom, sol: 'fond', fond: id, T: 20, largeur: 384, hauteur: 216, grille: [], spawn, porte: null, bumper: null, lim, solidesSup: solides, objets, quete, sorties, groupe: GROUPE, panneaux });
// ---------------------------------------------------------------- 1. les bois de la route de Mirrhol : une clairière, un pique-nique, la voix d'Erevan (parties 1 à 3)
{
  const T = 20, COLS = 24, ROWS = 36, W = COLS * T, H = ROWS * T, g = Array.from({ length: ROWS }, () => Array(COLS).fill('f'));
  const rect = (c0, r0, c1, r1, ch) => { for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) g[r][c] = ch };
  const ell = (cc, rr, rx, ry, ch) => { for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (((c + .5 - cc) / rx) ** 2 + ((r + .5 - rr) / ry) ** 2 < 1) g[r][c] = ch };
  ell(12, 15, 8, 8.5, '.'); rect(11, 0, 12, 35, 't'); rect(10, 11, 13, 20, 't');   // clairière ; chemin droit du sud au nord
  const objets = [], O = (i, x, y, o) => objets.push(o ? [i, Math.round(x), Math.round(y), o] : [i, Math.round(x), Math.round(y)]), panneaux = [], P = (x, y, t) => { O('panneau', x, y); panneaux.push({ x, y, t }) };
  let s = 5; const R = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const cell = (x, y) => g[Math.floor(y / T)]?.[Math.floor(x / T)], libre = (x, y) => cell(x, y) === 'f';
  for (let y = 40; y < H + 30; y += 22) for (let x = 4 + (((y / 22) | 0) % 2) * 17; x < W + 10; x += 34) {
    const px = x + (R() - .5) * 14, py = y + (R() - .5) * 8;
    if (![[0, 0], [-16, -26], [16, -26], [0, -46], [-18, 0], [18, 0]].every(([a, b]) => libre(px + a, py + b))) continue;
    O(R() < .62 ? 'arbre-rond' : 'sapin', px, py, { t: 'arbre', b: 1, a: R() < .3 ? 1 : 0 });
  }
  // le pique-nique : un feu de camp et un panier côte à côte, des bottes de foin pour s'asseoir ; Bosco guette dans l'arbre du fond
  O('campement', 140, 340); O('panier-champis', 176, 350); O('foin-botte', 108, 366); O('sac-cuir', 150, 376);
  O('arbre', 350, 214, { t: 'arbre', b: 1 }); O('fougere', 322, 222, { n: 1 }); O('champignons-rouges', 380, 226, { n: 1 });
  O('souche', 92, 262); O('mures', 116, 276, { n: 1 }); O('rocher-gros', 408, 380); O('herbe-haute', 386, 392, { n: 1 });
  P(214, 690, 'Route de Mirrhol'); P(268, 110, 'Grotte du domaine d’Erevan');
  ecrire('ch6-bois', { nom: 'Les bois de la route de Mirrhol', titre: 'Les bois de la route de Mirrhol', groupe: GROUPE, sol: 'foret', T, largeur: W, hauteur: H, grille: g.map(r => r.join('')), chemins: [{ pts: [[240, H], [240, 0]], l: 50 }], spawn: [240, H - 30], porte: null, bumper: null,
    lim: [12, 20, W - 12, H - 2], solidesSup: [], objets, quete: 'Retrouve le groupe dans la clairière.', panneaux,
    sorties: [{ r: [220, 6, 260, 20], vers: 'ch6-domaine', depart: dep('ch6-domaine', [250, 960]), nom: 'Grotte du domaine d’Erevan' }] });
  console.log('CH6-BOIS OK');
}
// ---------------------------------------------------------------- 2. le domaine d'Erevan : immense grotte, sentier droit jusqu'au talon de la statue d'Égide (partie 4)
carteRoche('ch6-domaine', { nom: 'Le domaine d’Erevan', roche: 'domaine', faceW: 110, cols: 26, rows: 50, spawn: [250, 960], quete: 'Suis le sentier jusqu’à la statue d’Égide.',
  sol(rect) { rect(3, 6, 22, 15); rect(10, 16, 14, 49) },
  decor(O, S, solides, P) {
    O('egide-pied', 207, 196, { n: 1 }); solides.push([125, 150, 236, 196], [270, 150, 292, 196]);   // le talon d'Égide ; la petite porte reste libre
    O('torche-egide', 228, 206); O('torche-egide', 282, 206);
    O('roche-bleue-grosse', 92, 300); O('roche-bleue-petite', 120, 306); O('stalagmites', 420, 296); O('stalagmite', 394, 306);
    O('cristaux-bleus', 292, 640); O('roche-bleue-petite', 276, 650); O('stalagmites', 208, 470); O('roche-bleue-grosse', 288, 330 + 380);
    O('torche-egide', 206, 840); O('torche-egide', 294, 560);
    P(222, 986, 'Bois de la route de Mirrhol'); P(298, 208, 'Talon d’Égide : la porte');
  },
  sorties: [{ r: [212, 992, 288, 1000], vers: 'ch6-bois', depart: [240, 40], nom: 'Bois de la route de Mirrhol' }, { r: [242, 178, 264, 192], vers: 'ch6-pied', depart: [200, 410], nom: 'Talon d’Égide' }] });
// ---------------------------------------------------------------- 3. le pied d'Égide : grande pièce sombre, six stèles (partie 5, duel)
carteRoche('ch6-pied', { nom: 'Le pied de la statue', roche: 'grotte', faceW: 100, cols: 20, rows: 22, spawn: [200, 410], quete: 'Avance jusqu’au bumper, au centre de la salle.',
  sol(rect) { rect(3, 4, 16, 17); rect(9, 18, 10, 21) },
  decor(O, S, solides, P) {
    O('escalier-egide', 200, 140, { n: 1 });
    [76, 104, 132, 268, 296, 324].forEach(x => O('stele-egide', x, 130));   // trois stèles de chaque côté de l'escalier : elles s'ouvrent au combat
    O('torche-egide', 160, 138); O('torche-egide', 240, 138);
    O('chevalier-egide', 92, 340); O('chevalier-egide', 308, 340); O('dalle-egide', 84, 250);
    P(160, 420, 'Domaine d’Erevan'); P(240, 160, 'Escalier : l’intérieur de la jambe');
  },
  sorties: [{ r: [182, 428, 218, 440], vers: 'ch6-domaine', depart: [253, 214], nom: 'Domaine d’Erevan' }, { r: [180, 118, 220, 132], vers: 'ch6-jambe', depart: [140, 516], nom: 'L’intérieur de la jambe' }] });
// ---------------------------------------------------------------- 4. l'intérieur de la jambe : escaliers, couloir lumineux, alcôves tentantes (début de la partie 6)
carteRoche('ch6-jambe', { nom: 'L’intérieur de la jambe d’Égide', roche: 'grotte', faceW: 100, cols: 14, rows: 30, spawn: [140, 516], quete: 'Monte jusqu’à la salle d’armes.',
  sol(rect) { rect(4, 4, 9, 26) },
  decor(O, S, solides, P) {
    O('escalier-egide', 140, 140, { n: 1 });
    [[96, 270], [96, 440], [184, 350], [184, 500]].forEach(([x, y]) => O('stele-egide-ouverte', x, y));   // les alcôves, deux à gauche, deux à droite
    O('tas-or', 122, 286); O('coffre-or', 160, 512);                                                   // de quoi tenter Bosco
    O('torche-egide', 96, 210); O('torche-egide', 184, 290); O('torche-egide', 96, 370); O('torche-egide', 184, 430); O('torche-egide', 96, 500);
    P(104, 534, 'Pied de la statue'); P(176, 170, 'Salle d’armes');
  },
  sorties: [{ r: [100, 530, 180, 538], vers: 'ch6-pied', depart: [200, 150], nom: 'Pied de la statue' }, { r: [118, 118, 162, 132], vers: 'ch6-salle-armes', depart: [192, 200], nom: 'Salle d’armes' }] });
// ---------------------------------------------------------------- 5. la salle d'armes d'Égide : le vieux maître d'armes et ses quatre chevaliers (suite de la partie 6)
salle('ch6-salle-armes', 'La salle d’armes d’Égide', 'Approche du vieux maître d’armes.', [22, 168, 362, 206], [], [{ r: [150, 200, 234, 208], vers: 'ch6-jambe', depart: [140, 150], nom: 'L’intérieur de la jambe' }, { r: [358, 168, 384, 206], vers: 'ch6-champignons', depart: dep('ch6-champignons', [240, 890]), nom: 'Lueur d’Erevan' }],
  [{ x: 60, y: 206, t: 'Escalier de la jambe' }, { x: 352, y: 206, t: 'Lueur d’Erevan : les champignons de métal' }], [192, 200], [['panneau', 60, 206], ['panneau', 352, 206]]);
// ---------------------------------------------------------------- 6. les champignons de métal : sentier jusqu'à la meule géante (début de la partie 7)
carteRoche('ch6-champignons', { nom: 'Les champignons de métal', roche: 'domaine', faceW: 110, cols: 24, rows: 46, spawn: [240, 890], quete: 'Suis le sentier jusqu’à la meule de fromage.',
  sol(rect) { rect(9, 16, 14, 44); rect(4, 22, 19, 31); rect(5, 3, 18, 15) },
  decor(O, S, solides, P) {
    O('meule-maison', 223, 196, { n: 1 }); solides.push([160, 150, 228, 196], [256, 150, 286, 196]);
    O('cristaux-metal', 134, 250); O('champi-metal-trio', 352, 252);
    O('champi-metal-lampe', 188, 840); O('champi-metal-lampe', 292, 840); O('champi-metal-lampe', 188, 360); O('champi-metal-lampe', 292, 360);
    O('champi-metal-trio', 122, 590); O('cristaux-metal', 142, 620); O('fougere-rouille', 96, 570, { n: 1 });
    O('champi-metal-geant', 372, 560); O('engrenage-rouille', 370, 628); S('cercle-champis-metal', 250, 540);
    O('fougere-rouille', 330, 330, { n: 1 });
    P(198, 905, 'Salle d’armes d’Égide'); P(300, 220, 'La meule géante');
  },
  sorties: [{ r: [200, 904, 280, 914], vers: 'ch6-salle-armes', depart: [330, 190], nom: 'Salle d’armes d’Égide' }, { r: [232, 178, 254, 192], vers: 'ch6-fromage', depart: dep('ch6-fromage', [220, 740]), nom: 'La meule géante' }] });
// ---------------------------------------------------------------- 7. dans la meule géante : bleu d'Auvergne, couloirs, pièce des huit meules (fin de la partie 7)
carteRoche('ch6-fromage', { nom: 'Dans la meule géante', roche: 'fromage', faceW: 130, cols: 22, rows: 40, spawn: [220, 740], quete: 'Remets les huit meules dans l’ordre d’affinage.',
  sol(rect) { rect(6, 32, 15, 37); rect(10, 18, 12, 31); rect(5, 5, 16, 17); rect(10, 1, 11, 4) },
  decor(O, S, solides, P) {
    O('myconide-orange', 176, 668); O('myconide-rouge', 264, 668); O('ver-blanc', 140, 730);
    O('rack-meules', 134, 150); O('rack-meules', 326, 150); O('meule-roulante', 186, 168); O('meule-roulante', 250, 170);
    O('vers-blancs', 128, 310); O('barriere-fromage', 300, 330);
    P(268, 752, 'Champignons de métal'); P(274, 140, 'Arène des meules');
  },
  sorties: [{ r: [180, 750, 260, 758], vers: 'ch6-champignons', depart: [243, 214], nom: 'Champignons de métal' }, { r: [204, 24, 236, 36], vers: 'ch6-arene', depart: dep('ch6-arene', [200, 1050]), nom: 'L’arène des meules' }] });
// ---------------------------------------------------------------- 8. l'arène des meules : une pente creusée dans le fromage, les vers au fond (partie 8, duel)
carteRoche('ch6-arene', { nom: 'L’arène des meules', roche: 'fromage', faceW: 130, cols: 20, rows: 56, spawn: [200, 1050], quete: 'Avance jusqu’au bumper, en haut de la pente.',
  sol(rect) { rect(3, 46, 16, 55); rect(7, 12, 12, 45); rect(4, 4, 15, 11); rect(9, 1, 10, 3) },
  decor(O, S, solides, P) {
    O('rack-meules', 110, 975); O('rack-meules', 290, 975); O('meule-roulante', 170, 962); O('meule-roulante', 232, 966);
    for (let y = 300; y <= 860; y += 140) { O('echelle-fromage', 128, y, { n: 1 }); O('echelle-fromage', 272, y, { n: 1 }) }   // les rambardes le long de la pente
    O('ver-blanc', 130, 160); O('vers-blancs', 270, 170); O('vers-blancs', 112, 230); O('cuillere-fromage', 200, 170);
    P(104, 1068, 'La meule géante'); P(300, 150, 'Lueur d’Erevan : le champ de bataille');
  },
  sorties: [{ r: [160, 1090, 240, 1100], vers: 'ch6-fromage', depart: [220, 60], nom: 'La meule géante' }, { r: [182, 22, 218, 34], vers: 'ch6-champ', depart: dep('ch6-champ', [280, 1140]), nom: 'Lueur d’Erevan' }] });
// ---------------------------------------------------------------- 9. le champ de bataille d'Erevan : sentier, statue de l'archère, gouffre et pont de lumière, drones (parties 9 à 11)
carteRoche('ch6-champ', { nom: 'Le champ de bataille d’Erevan', roche: 'champ', eauSol: 'gouffre_champ', bergeEau: [60, 34, 54], faceW: 120, cols: 28, rows: 60, spawn: [280, 1140], quete: 'Suis le sentier jusqu’à la statue de l’archère.',
  sol(rect, eau) { rect(8, 40, 19, 57); rect(11, 26, 16, 39); rect(6, 20, 21, 31); eau(6, 14, 21, 19); rect(13, 14, 14, 19); rect(8, 5, 19, 13); rect(12, 1, 15, 4); rect(20, 7, 27, 10) },
  decor(O, S, solides, P) {
    O('epees-plantees', 178, 960); O('lances-plantees', 388, 930); O('banniere-rouge', 178, 860); O('banniere-violette', 384, 860); O('hache-souche', 190, 1090); O('boucliers-brises', 384, 1100); O('tambour-brise', 340, 1030);
    O('charrette-brisee', 148, 1010 + 130);
    O('statue-archere', 170, 604); O('oeil-geant', 285, 512);
    O('epees-plantees', 396, 600); O('lances-plantees', 130, 440);
    S('pont-lumiere', 280, 400, { n: 0 });
    [[266, 322], [296, 322]].forEach(() => 0);
    O('drone-pentagone', 200, 200, { n: 1 }); O('drone-pentagone', 280, 170, { n: 1 }); O('drone-pentagone', 360, 200, { n: 1 });
    O('banniere-rouge', 190, 120); O('banniere-violette', 380, 120);
    P(330, 1112, 'Lueur d’Erevan : l’arène des meules'); P(336, 180, 'Sentier vers les bois d’Erevan'); P(476, 224, 'L’épreuve de Grimgors');
  },
  sorties: [{ r: [240, 1150, 320, 1158], vers: 'ch6-arene', depart: [200, 60], nom: 'L’arène des meules' }, { r: [248, 22, 312, 34], vers: 'ch7-bois', depart: [250, 1040], nom: 'Les bois d’Erevan' }, { r: [540, 150, 556, 210], vers: 'ch7-grimgors', depart: [300, 190], nom: 'L’épreuve de Grimgors' }] });
