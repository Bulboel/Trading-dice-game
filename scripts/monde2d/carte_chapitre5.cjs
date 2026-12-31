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
  const pan = () => { };   // les panneaux de destination sont posés par le moteur (histoire.json : « noms »), devant chaque sortie ouverte
  o.decor(O, cell, corps, solidesSup, pan);
  // arbres : rangées serrées sur la forêt seulement (jamais sur le chemin ni la clairière)
  const libre = (x, y) => cell(x, y) === 'f';
  for (let y = 56; y < H + 30; y += 22) { const row = (y / 22) | 0;
    for (let x = 4 + (row % 2) * 17; x < W + 10; x += 34) {
      const px = x + (R() - .5) * 14, py = y + (R() - .5) * 8;
      if (!libre(px, py) || !libre(px - 16, py - 26) || !libre(px + 16, py - 26) || !libre(px, py - 46) || !libre(px - 18, py) || !libre(px + 18, py)) continue;
      objets.push([(R() < (o.sapins ?? .38) ? 'sapin' : 'arbre-rond') + (o.sombre ? '-sombre' : ''), Math.round(px), Math.round(py), { t: 'arbre', b: 1, a: R() < .3 ? 1 : 0 }]);
    } }
  const carte = { nom: o.nom, groupe: o.groupe || ['kala', 'bolduc', 'jhimm'], titre: o.titre, sol: 'foret', T, largeur: W, hauteur: H, grille: g.map(r => r.join('')), chemins: o.chemins, spawn: o.spawn, porte: null, bumper: null,
    lim: [12, 44, W - 12, H - 2], solidesSup, objets, quete: o.quete, sorties: o.sorties }; if (o.herbe) carte.herbe = o.herbe; if (o.terre) carte.terre = o.terre;
  ecrire(id, carte); console.log(id.toUpperCase(), 'OK', objets.length, 'objets', ROWS + 'x' + COLS);
}
// petite scène posée en clairière, à 2 cases au moins du chemin (un objet qui tombe sur le chemin ou dans les arbres est rapproché de l'axe, case par case)
const scene = (O, cell, items, axe = 330) => items.forEach(([id, x, y, opt]) => {
  const ok = px => cell(px, y - 4) === '.' && cell(px - 8, y - 4) === '.' && cell(px + 8, y - 4) === '.' && ![-2, -1, 0, 1, 2].some(k => cell(px + k * T, y - 4) === 't' || cell(px, y - 4 + k * T) === 't');
  let px = x; for (let k = 0; k < 14 && !ok(px); k++) px += px < axe ? 8 : -8;
  if (!ok(px)) console.warn('  scène introuvable :', id, x, y); else O(id, px, y, opt) });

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
  sorties: [{ r: [270, 1100, 350, 1112], vers: 'collines-noires', depart: [980, 310], nom: 'Les collines noires : la ferme' }, { r: [270, 66, 350, 90], vers: 'ch5-kierzan', depart: [340, 596], nom: 'Kierzan' }] });

// ---------------------------------------------------------------- 3. Kierzan : village de fromagers serré autour d'une rue et d'une petite place ; on arrive du sud par le portail, la rue sort à l'est vers la route maudite
// RUINE : pièces du Kierzan ravagé. Tant que la planche n'est pas livrée (a(...) faux), on pose les pièces intactes ; sinon les ruines prennent leur place.
const RUINE = { 'maison-kz-guilde': 'kz-ruine-grande', 'maison-kz-chaumiere': 'kz-ruine-petite', 'kz-portail': 'kz-portail-casse', 'kz-muret': 'kz-muret-brise' };
const kz = id => (a(RUINE[id]) ? RUINE[id] : id);
foret('ch5-kierzan', { nom: 'Kierzan', titre: 'Chapitre 5 : Kierzan', cols: 34, rows: 31, spawn: [340, 596], groupe: ['kala', 'grimgors', 'bolduc'], quete: 'Entre dans le village.', sapins: .5,
  sol({ rect, ell }) {
    ell(17, 13.2, 15, 14.6, '.');
    rect(16, 9, 18, 30, 't');            // de la route jusqu'à la porte de la guilde, en passant par le portail
    rect(3, 12, 33, 14, 't');            // la rue d'ouest en est, qui sort vers la route maudite
    rect(16, 9, 18, 30, 't');
  },
  decor(O, cell, corps, sup, pan) {
    // rangée du nord, collée aux arbres : chaumière, guilde au centre (on y entre par la rue), cave à fromages
    O(kz('maison-kz-chaumiere'), 214, 196); O(kz('maison-kz-guilde'), 350, 202); O('maison-kz-cave', 488, 198);
    // contre la guilde : fromages empilés à gauche de la porte, chariot de lait à droite ; sous la chaumière : seau et tabouret ; sous la cave : l'étagère
    if (a('kz-tente-a')) { O('kz-tente-a', 64, 214); O('kz-tente-b', 128, 218) }   // les tentes des survivants (partie 6)
    O('kz-fromages', 292, 228); O(a('kz-charrette-cassee') ? 'kz-charrette-cassee' : 'kz-chariot', 414, 232); O('seau-tabouret', 168, 226); O('kz-etagere', 540, 232);
    // rangée du sud, de l'autre côté de la rue : le pressoir et une seconde chaumière, retournée
    O('maison-kz-pressoir', 196, 394);
    // contre le pressoir : fromages et étagère ; au bout de la rangée nord : abreuvoir et botte de foin
    O('kz-etagere', 120, 392); O('kz-fromages', 250, 418); O('abreuvoir', 424, 440);   // l'est du village reste dégagé : le feu de camp de la nuit (partie 7)
    // l'enceinte et son portail (le passage reste libre au milieu)
    for (const x of [276, 220, 164]) O(kz('kz-muret'), x, 470, { n: 1 });
    for (const x of [404, 460]) O(kz('kz-muret'), x, 470, { n: 1 });
    O(kz('kz-portail'), 340, 472, { n: 1 });
    if (a('kz-braise')) { O('kz-braise', 626, 232, { n: 1 }); if (a('kz-fumee')) O('kz-fumee', 626, 208, { n: 1 }) }   // le village a brûlé : braises et fumée au bout de la rangée nord
  },
  chemins: [{ pts: [[340, 620], [340, 200]], l: 50 }, { pts: [[60, 270], [680, 270]], l: 50 }],
  sorties: [{ r: [300, 606, 380, 620], vers: 'ch5-route', depart: [310, 110], nom: 'La route de Mirrhol' }, { r: [650, 244, 680, 296], vers: 'ch5-mirrhol', depart: [310, 960], nom: 'La route maudite de Mirrhol' }] });

// ---------------------------------------------------------------- 4. la route maudite de Mirrhol : sol et arbres sombres comme les collines noires, chemin droit du sud au nord
const SOMBRE = { herbe: 'collines', terre: 'terre-sombre', sombre: true, sapins: .8 };
foret('ch5-mirrhol', { nom: 'La route maudite de Mirrhol', titre: 'Chapitre 5 : la route maudite', cols: 30, rows: 50, spawn: [310, 960], ...SOMBRE, groupe: ['jhimm', 'grimgors', 'bolduc'], quete: 'Suis la route maudite.',
  sol({ rect, ell }) {
    rect(14, 3, 16, 49, 't');
    ell(15.5, 34, 6.4, 4.2, '.'); ell(15.5, 14, 6.4, 4.2, '.');
    rect(14, 3, 16, 49, 't');
  },
  decor(O, cell) {
    scene(O, cell, [['souche', 196, 700], ['champignons-bruns', 222, 692, { n: 1 }], ['rocher-gros', 430, 706], ['fougere', 458, 696, { n: 1 }]]);
    scene(O, cell, [['tronc', 200, 300], ['rocher-petit', 428, 304], ['herbe-haute', 454, 294, { n: 1 }]]);
  },
  chemins: [{ pts: [[310, 990], [310, 60]], l: 50 }],
  sorties: [{ r: [270, 980, 350, 992], vers: 'ch5-kierzan', depart: [640, 270], nom: 'Kierzan' }, { r: [270, 66, 350, 90], vers: 'ch6-bois', depart: [240, 660], nom: 'Les bois de la route de Mirrhol' }] });

// ---------------------------------------------------------------- 5. raccords avec les cartes des autres chapitres (sans rien effacer d'autre ; à lancer APRÈS carte_chapitre4.cjs et carte_chapitre6.cjs)
const lireSi = id => { try { return JSON.parse(fs.readFileSync(path.join(dir, id + '.json'))) } catch { return null } };
{ const c = lireSi('collines-noires');   // la ferme des collines (chapitre 4) : sa route continue à l'est vers la route de Mirrhol
  if (c) { c.sorties = (c.sorties || []).filter(q => q.vers !== 'ch5-route'); c.sorties.push({ r: [1000, 280, 1040, 340], vers: 'ch5-route', depart: [310, 1080], nom: 'La route de Mirrhol : Kierzan' }); ecrire('collines-noires', c); console.log('COLLINES-NOIRES : sortie est -> route de Mirrhol') } else console.warn('collines-noires absente') }
{ const c = lireSi('ch6-bois');   // les bois de la route de Mirrhol : lieu du combat final du chapitre 5 et du camp du chapitre 6 (une seule carte)
  if (c) { c.sorties = (c.sorties || []).filter(q => q.vers !== 'ch5-mirrhol'); c.sorties.push({ r: [200, 700, 280, 718], vers: 'ch5-mirrhol', depart: [310, 100], nom: 'La route maudite de Mirrhol' });
    if (!c.sombre) { c.herbe = SOMBRE.herbe; c.terre = SOMBRE.terre; c.sombre = true; c.objets.forEach(q => { if (/^(sapin|arbre-rond)$/.test(q[0])) q[0] += '-sombre'; else if (q[0] === 'arbre') q[0] = 'arbre-rond-sombre' }) }
    c.objets.forEach(q => { if (/^(campement|panier-champis|foin-botte|sac-cuir)$/.test(q[0])) q[3] = { ...(q[3] || {}), des: 'c6p1' } });   // le camp du pique-nique n'existe qu'à partir de la partie 1 du chapitre 6 (option `des` du moteur)
    ecrire('ch6-bois', c); console.log('CH6-BOIS : sortie sud -> route maudite, famille sombre') } else console.warn('ch6-bois absente (carte du chapitre 6 pas encore fusionnée)') }
