// Chapitre 5 : la ferme des collines, la route de Mirrhol, Kierzan (village des fromagers), la route maudite, les bois des ogres.
// node scripts/monde2d/carte_chapitre5.cjs   (autonome : n'écrit que cartes/ch5-*.json ; pièces et sols viennent de lancer_ch5.py)
// Règles de Jo : chemins droits, arbres infranchissables (zone de marche délimitée), petites scènes logiques adossées, rien au milieu du chemin, une famille de teintes par lieu.
// Kierzan RAVAGÉ : la planche n'existe pas encore. Quand ses pièces (kz-ruine, kz-portail-casse, kz-muret-brise, kz-tente-brulee, kz-fumee…) seront dans sprites.json,
// elles remplacent d'elles-mêmes les pièces intactes marquées « ravage » ci-dessous (voir RUINE) : aucune image de remplacement n'est fabriquée.
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..', '..', 'assets', 'monde2d', 'cartes'), ecrire = (id, c) => fs.writeFileSync(path.join(dir, id + '.json'), JSON.stringify(c));
const SP = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'assets', 'monde2d', 'sprites.json'))).pieces;
const a = id => !!SP[id];                       // la pièce existe-t-elle ?
const dim = id => [SP[id].bw / 4 - 4, SP[id].bh / 4 - 4];
const T = 20;
let seed = 5; const R = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

// cartes de forêt : grille f (forêt, infranchissable) . (clairière) t (chemin de terre)
function foret(id, o) {
  const COLS = o.cols, ROWS = o.rows, W = COLS * T, H = ROWS * T, g = Array.from({ length: ROWS }, () => Array(COLS).fill('f'));
  const rect = (c0, r0, c1, r1, ch) => { for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (g[r]?.[c] !== undefined) g[r][c] = ch };
  const ell = (cc, rr, rx, ry, ch) => { for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (((c + .5 - cc) / rx) ** 2 + ((r + .5 - rr) / ry) ** 2 < 1) g[r][c] = ch };
  o.sol({ rect, ell });
  const objets = [], solidesSup = [], O = (i, x, y, opt) => objets.push(opt ? [i, Math.round(x), Math.round(y), opt] : [i, Math.round(x), Math.round(y)]);
  const cell = (x, y) => g[Math.floor(y / T)]?.[Math.floor(x / T)];
  // corps : obstacle rectangulaire sous un bâtiment qui n'en a pas de natif (x, y = pied ; frac = part de la hauteur)
  const corps = (id, x, y, frac = .5, marge = 6) => { const [w, h] = dim(id); solidesSup.push([Math.round(x - w / 2 + marge), Math.round(y - h * frac), Math.round(x + w / 2 - marge), Math.round(y)]) };
  const panneaux = [], pan = (x, y, texte) => { O('panneau', x, y); panneaux.push({ x: Math.round(x), y: Math.round(y), texte }) };   // panneau de destination : emplacement et texte (le panneau commun les lira)
  o.decor(O, cell, corps, solidesSup, pan);
  // arbres : rangées serrées sur la forêt seulement (jamais sur le chemin ni la clairière)
  const libre = (x, y) => cell(x, y) === 'f';
  for (let y = 56; y < H + 30; y += 22) { const row = (y / 22) | 0;
    for (let x = 4 + (row % 2) * 17; x < W + 10; x += 34) {
      const px = x + (R() - .5) * 14, py = y + (R() - .5) * 8;
      if (!libre(px, py) || !libre(px - 16, py - 26) || !libre(px + 16, py - 26) || !libre(px, py - 46) || !libre(px - 18, py) || !libre(px + 18, py)) continue;
      objets.push([R() < (o.sapins ?? .38) ? 'sapin' : 'arbre-rond', Math.round(px), Math.round(py), { t: 'arbre', b: 1, a: R() < .3 ? 1 : 0 }]);
    } }
  const carte = { nom: o.nom, groupe: o.groupe || ['kala', 'bolduc', 'jhimm'], titre: o.titre, sol: 'foret', T, largeur: W, hauteur: H, grille: g.map(r => r.join('')), chemins: o.chemins, spawn: o.spawn, porte: null, bumper: null,
    lim: [12, 44, W - 12, H - 2], solidesSup, panneaux, objets, quete: o.quete, sorties: o.sorties }; if (o.herbe) carte.herbe = o.herbe; if (o.terre) carte.terre = o.terre;
  ecrire(id, carte); console.log(id.toUpperCase(), 'OK', objets.length, 'objets', ROWS + 'x' + COLS);
}
// petite scène posée en clairière, à 2 cases au moins du chemin (un objet qui tombe sur le chemin ou dans les arbres est rapproché de l'axe, case par case)
const scene = (O, cell, items, axe = 330) => items.forEach(([id, x, y, opt]) => {
  const ok = px => cell(px, y - 4) === '.' && cell(px - 8, y - 4) === '.' && cell(px + 8, y - 4) === '.' && ![-2, -1, 0, 1, 2].some(k => cell(px + k * T, y - 4) === 't' || cell(px, y - 4 + k * T) === 't');
  let px = x; for (let k = 0; k < 14 && !ok(px); k++) px += px < axe ? 8 : -8;
  if (!ok(px)) console.warn('  scène introuvable :', id, x, y); else O(id, px, y, opt) });

// ---------------------------------------------------------------- 1. la ferme des collines (chapitre 5, partie 1)
foret('ch5-ferme', { nom: 'La ferme des collines', titre: 'Chapitre 5 : la ferme des collines', cols: 34, rows: 27, spawn: [340, 500], groupe: ['kala', 'jhimm', 'bolduc'], quete: 'Rejoins l’hôtesse, devant la ferme.', sapins: .3,
  sol({ rect, ell }) {
    ell(17, 14, 14, 11, '.');
    rect(16, 13, 18, 26, 't');           // le chemin de la ferme, depuis le sud
    rect(16, 12, 33, 14, 't');           // puis vers l'est : la route de Mirrhol
    rect(16, 13, 18, 26, 't');
  },
  decor(O, cell, corps, sup, pan) {
    // au fond, adossés aux arbres : la grange à gauche, la maison de ferme à droite
    O('grange', 190, 150); corps('grange', 190, 150, .55);
    O('cabane', 500, 152);
    // devant la grange : mangeoire, foin et les vaches
    O('mangeoire', 282, 168); O('foin-botte', 100, 168, { n: 1 });
    scene(O, cell, [['vache-profil', 150, 205], ['veau', 218, 214], ['vache-face', 262, 214]], 340);
    // devant la maison : la fermière trait son lait, poules et fourche contre le poteau
    scene(O, cell, [['seau-tabouret', 452, 196], ['poule', 482, 206], ['poule', 506, 214], ['fourche-poteau', 560, 184]], 340);
    // au sud-est : le potager et l'épouvantail ; au sud-ouest : la charrette de foin
    scene(O, cell, [['potager', 470, 372], ['epouvantail', 560, 392]], 340);
    scene(O, cell, [['charrette', 170, 392], ['foin-tas', 118, 404], ['abreuvoir', 232, 438]], 340);
    pan(296, 500, 'Collines noires'); pan(630, 232, 'Route de Mirrhol : Kierzan');
  },
  chemins: [{ pts: [[350, 540], [350, 270]], l: 50 }, { pts: [[350, 270], [680, 270]], l: 50 }],
  sorties: [{ r: [652, 242, 680, 298], vers: 'ch5-route', depart: [310, 1080] }] });

// ---------------------------------------------------------------- 2. la route de Mirrhol : chemin droit du sud au nord, trois clairières (hibou, embuscade, arrivée)
foret('ch5-route', { nom: 'La route de Mirrhol', titre: 'Chapitre 5 : la route de Mirrhol', cols: 30, rows: 56, spawn: [310, 1080], groupe: ['kala', 'bolduc', 'grimgors'], quete: 'Suis la route, vers le nord.',
  sol({ rect, ell }) {
    rect(14, 3, 16, 55, 't');
    ell(15.5, 44, 6.4, 4.2, '.'); ell(15.5, 27, 6.4, 4.2, '.'); ell(15.5, 11, 6.4, 4.2, '.');
    rect(14, 3, 16, 55, 't');
  },
  decor(O, cell, corps, sup, pan) {
    scene(O, cell, [['tronc', 190, 900], ['champignons-bruns', 214, 892, { n: 1 }], ['rocher-gros', 430, 906], ['fougere', 458, 896, { n: 1 }]]);
    scene(O, cell, [['rocher-petit', 200, 556], ['herbe-haute', 178, 548, { n: 1 }], ['souche', 430, 562], ['mures', 458, 552]]);
    scene(O, cell, [['tronc', 206, 252], ['fougere', 232, 240, { n: 1 }], ['rocher-gros', 424, 258], ['herbe-haute', 452, 248, { n: 1 }]]);
    pan(262, 1070, 'La ferme des collines'); pan(364, 96, 'Kierzan');
  },
  chemins: [{ pts: [[310, 1110], [310, 60]], l: 50 }],
  sorties: [{ r: [270, 1100, 350, 1112], vers: 'ch5-ferme', depart: [640, 270] }, { r: [270, 66, 350, 90], vers: 'ch5-kierzan', depart: [400, 580] }] });

// ---------------------------------------------------------------- 3. Kierzan : village de fromagers serré autour d'une petite place ; on arrive du sud (route de Mirrhol), le portail ferme l'enceinte, la sortie est mène à la route maudite
// RUINE : pièces du Kierzan ravagé. Tant que la planche n'est pas livrée (a(...) faux), on pose les pièces intactes ; sinon les ruines prennent leur place.
const RUINE = { 'maison-kz-guilde': 'kz-ruine-grande', 'maison-kz-chaumiere': 'kz-ruine-petite', 'kz-portail': 'kz-portail-casse', 'kz-muret': 'kz-muret-brise' };
const kz = id => (a(RUINE[id]) ? RUINE[id] : id);
foret('ch5-kierzan', { nom: 'Kierzan', titre: 'Chapitre 5 : Kierzan', cols: 40, rows: 31, spawn: [400, 596], groupe: ['kala', 'grimgors', 'bolduc'], quete: 'Entre dans le village.', sapins: .5,
  sol({ rect, ell }) {
    ell(20, 15.5, 18, 13.4, '.');
    rect(19, 8, 21, 30, 't');            // de la route jusqu'à la place, en passant par le portail
    rect(6, 15, 39, 17, 't');            // la rue d'ouest en est, qui sort vers la route maudite
    rect(19, 8, 21, 30, 't');
  },
  decor(O, cell, corps, sup, pan) {
    // rangée du nord, contre les arbres : chaumière, guilde au centre, cave à fromages ; le pressoir à l'ouest
    O(kz('maison-kz-chaumiere'), 250, 200); O(kz('maison-kz-guilde'), 400, 206); O('maison-kz-cave', 552, 202);
    O('maison-kz-pressoir', 132, 262);
    // devant la guilde : fromages empilés et chariot de lait, de chaque côté de la porte
    O('kz-fromages', 340, 238); O('kz-chariot', 470, 246);
    // sud-ouest et sud-est : petites scènes de travail contre l'enceinte
    scene(O, cell, [['kz-etagere', 140, 420], ['kz-fromages', 186, 438], ['seau-tabouret', 222, 436]], 400);
    scene(O, cell, [['abreuvoir', 610, 432], ['foin-botte', 660, 446, { n: 1 }]], 400);
    // l'enceinte et son portail (le passage reste libre au milieu)
    for (const x of [344, 288, 232]) O(kz('kz-muret'), x, 478, { n: 1 });
    for (const x of [456, 512, 568]) O(kz('kz-muret'), x, 478, { n: 1 });
    O(kz('kz-portail'), 400, 480, { n: 1 });
    pan(352, 560, 'Route de Mirrhol'); pan(742, 290, 'Route maudite de Mirrhol');
    if (a('kz-fumee')) O('kz-fumee', 400, 190, { n: 1 });
  },
  chemins: [{ pts: [[400, 620], [400, 330]], l: 50 }, { pts: [[130, 330], [800, 330]], l: 50 }],
  sorties: [{ r: [360, 606, 440, 620], vers: 'ch5-route', depart: [310, 100] }, { r: [774, 304, 800, 356], vers: 'ch5-mirrhol', depart: [310, 960] }] });

// ---------------------------------------------------------------- 4. la route maudite de Mirrhol : sol sombre, sapins, chemin droit du sud au nord
foret('ch5-mirrhol', { nom: 'La route maudite de Mirrhol', titre: 'Chapitre 5 : la route maudite', cols: 30, rows: 50, spawn: [310, 960], herbe: 'herbe_maudite', sapins: .8, groupe: ['jhimm', 'grimgors', 'bolduc'], quete: 'Suis la route maudite.',
  sol({ rect, ell }) {
    rect(14, 3, 16, 49, 't');
    ell(15.5, 34, 6.4, 4.2, '.'); ell(15.5, 14, 6.4, 4.2, '.');
    rect(14, 3, 16, 49, 't');
  },
  decor(O, cell, corps, sup, pan) {
    scene(O, cell, [['souche', 196, 700], ['champignons-bruns', 222, 692, { n: 1 }], ['rocher-gros', 430, 706], ['fougere', 458, 696, { n: 1 }]]);
    scene(O, cell, [['tronc', 200, 300], ['rocher-petit', 428, 304], ['herbe-haute', 454, 294, { n: 1 }]]);
    pan(262, 940, 'Kierzan'); pan(364, 96, 'Les bois des ogres');
  },
  chemins: [{ pts: [[310, 990], [310, 60]], l: 50 }],
  sorties: [{ r: [270, 980, 350, 992], vers: 'ch5-kierzan', depart: [740, 340] }, { r: [270, 66, 350, 90], vers: 'ch5-bois', depart: [400, 570] }] });

// ---------------------------------------------------------------- 5. les bois des ogres : clairière sombre, le chemin y mène droit
foret('ch5-bois', { nom: 'Les bois de la route de Mirrhol', titre: 'Chapitre 5 : les bois des ogres', cols: 40, rows: 30, spawn: [400, 570], herbe: 'herbe_maudite', sapins: .8, groupe: ['jhimm', 'grimgors', 'kala'], quete: 'Avance, avec prudence.',
  sol({ rect, ell }) {
    ell(20, 12, 15, 8.6, '.'); rect(19, 12, 21, 29, 't'); rect(8, 11, 32, 13, 't');
    rect(19, 12, 21, 29, 't');
  },
  decor(O, cell, corps, sup, pan) {
    scene(O, cell, [['tronc', 160, 190], ['champignons-rouges', 186, 182, { n: 1 }], ['rocher-gros', 630, 196], ['fougere', 604, 188, { n: 1 }], ['souche', 300, 160], ['mures', 500, 160]], 400);
    pan(352, 578, 'Route maudite de Mirrhol');
  },
  chemins: [{ pts: [[400, 600], [400, 250]], l: 50 }, { pts: [[160, 250], [640, 250]], l: 50 }],
  sorties: [{ r: [360, 596, 440, 608], vers: 'ch5-mirrhol', depart: [310, 100] }] });
