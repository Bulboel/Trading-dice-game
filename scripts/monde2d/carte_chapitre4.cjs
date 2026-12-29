// Chapitre 4 : la route hors de Dassom, le Bois tendre à l'écart de la route, la grotte des montagnes, le ruisseau des Canours et son pont.
// node scripts/monde2d/carte_chapitre4.cjs   (à lancer APRÈS carte_dassom.cjs et carte_chapitre3.cjs : il ne change que la sortie sud de dassom.json, qui mène désormais à la route)
// Règles de Jo : chemins droits, arbres infranchissables (zone de marche délimitée), petites scènes logiques adossées, rien au milieu du chemin, une famille de teintes par lieu.
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..', '..', 'assets', 'monde2d', 'cartes'), lire = id => JSON.parse(fs.readFileSync(path.join(dir, id + '.json'))), ecrire = (id, c) => fs.writeFileSync(path.join(dir, id + '.json'), JSON.stringify(c));
const recaler = require('./recaler.cjs');
const T = 20;
let seed = 11; const R = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

// ---------------------------------------------------------------- cartes de forêt : grille f (forêt, infranchissable) . (clairière) t (chemin de terre) e (eau)
function foret(id, o) {
  const COLS = o.cols, ROWS = o.rows, W = COLS * T, H = ROWS * T, g = Array.from({ length: ROWS }, () => Array(COLS).fill('f'));
  const rect = (c0, r0, c1, r1, ch) => { for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (g[r]?.[c] !== undefined) g[r][c] = ch };
  const ell = (cc, rr, rx, ry, ch) => { for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (((c + .5 - cc) / rx) ** 2 + ((r + .5 - rr) / ry) ** 2 < 1) g[r][c] = ch };
  o.sol({ rect, ell });
  const objets = [], O = (i, x, y, opt) => objets.push(opt ? [i, Math.round(x), Math.round(y), opt] : [i, Math.round(x), Math.round(y)]);
  const cell = (x, y) => g[Math.floor(y / T)]?.[Math.floor(x / T)];
  const loin = (x, y, ch, d) => { for (let b = -d; b <= d; b++) for (let a = -d; a <= d; a++) if (g[Math.floor(y / T) + b]?.[Math.floor(x / T) + a] === ch) return false; return true };
  o.decor(O, cell);
  // arbres : rangées serrées sur la forêt seulement (jamais sur le chemin, l'eau ni les clairières) ; la couronne ne mord pas sur le sol de marche
  const libre = (x, y) => cell(x, y) === 'f';
  for (let y = 56; y < H + 30; y += 22) { const row = (y / 22) | 0;
    for (let x = 4 + (row % 2) * 17; x < W + 10; x += 34) {
      const px = x + (R() - .5) * 14, py = y + (R() - .5) * 8;
      if (!libre(px, py) || !libre(px - 16, py - 26) || !libre(px + 16, py - 26) || !libre(px, py - 46) || !libre(px - 18, py) || !libre(px + 18, py)) continue;
      objets.push([(R() < (o.sapins ?? .38) ? 'sapin' : 'arbre-rond') + (o.sombre ? '-sombre' : ''), Math.round(px), Math.round(py), { t: 'arbre', b: 1, a: R() < .3 ? 1 : 0 }]);
    } }
  const carte = { nom: o.nom, groupe: o.groupe || ['kala', 'bolduc', 'jhimm'], titre: o.titre, sol: 'foret', T, largeur: W, hauteur: H, grille: g.map(r => r.join('')), chemins: o.chemins, spawn: o.spawn, porte: null, bumper: null,
    lim: [12, 44, W - 12, H - 2], solidesSup: [], objets, quete: o.quete, sorties: o.sorties }; if (o.herbe) carte.herbe = o.herbe; if (o.terre) carte.terre = o.terre;
  ecrire(id, carte); console.log(id.toUpperCase(), 'OK', objets.length, 'objets', ROWS + 'x' + COLS);
}
// petite scène posée contre la lisière (jamais à moins de 2 cases d'un chemin)
// (un objet qui tombe dans les arbres est rapproché de l'axe du chemin, case par case, jusqu'à la clairière ; jamais à moins de 2 cases du chemin)
const scene = (O, cell, items, axe = 330) => items.forEach(([id, x, y, opt]) => {
  const ok = (px) => cell(px, y - 4) === '.' && cell(px - 8, y - 4) === '.' && cell(px + 8, y - 4) === '.' && ![-2, -1, 0, 1, 2].some(k => cell(px + k * T, y - 4) === 't' || cell(px, y - 4 + k * T) === 't');
  let px = x; for (let k = 0; k < 14 && !ok(px); k++) px += px < axe ? 8 : -8;
  if (!ok(px)) console.warn('  scène introuvable :', id, x, y); else O(id, px, y, opt) });
// ---------------------------------------------------------------- 1. la route hors de Dassom (sud → nord, puis un sentier vers l'est)
foret('route', { nom: 'La route hors de Dassom', titre: 'Chapitre 4 : la route du nord', cols: 32, rows: 70, spawn: [330, 1380], quete: 'Suis la route, vers le nord.',
  sol({ rect, ell }) {
    rect(15, 5, 17, 69, 't');                       // la route, droite
    rect(18, 5, 31, 7, 't');                        // au nord elle tourne vers l'est : sentier du Bois tendre
    rect(0, 60, 14, 62, 't');                       // à l'ouest, le sentier de la ferme du vieux fermier
    ell(16.5, 50, 6.5, 4.2, '.'); ell(16.5, 36, 6.5, 4.2, '.'); ell(16.5, 18, 6.5, 4.2, '.'); ell(9, 62, 5.2, 4.2, '.');   // clairières des scènes et du carrefour
    rect(15, 5, 17, 69, 't'); rect(0, 60, 14, 62, 't');
  },
  decor(O, cell) {
    // carrefour : panneau sur le bord du chemin de l'ouest, souche et fougères adossées aux arbres
    O('panneau', 262, 1282); scene(O, cell, [['souche', 172, 1314], ['champignons-rouges', 198, 1318, { n: 1 }], ['fougere', 142, 1318, { n: 1 }]], 150);
    // clairière du guet-apens : un rocher et des fougères d'un côté, un tronc couché et des mûres de l'autre
    scene(O, cell, [['rocher-gros', 220, 1050], ['fougere', 196, 1038, { n: 1 }], ['tronc', 436, 1052], ['mures', 466, 1034]]);
    // clairière du milieu
    scene(O, cell, [['rocher-petit', 232, 770], ['herbe-haute', 208, 758, { n: 1 }], ['souche', 430, 776], ['champignons-bruns', 456, 768, { n: 1 }]]);
    // clairière du nord, avant le sentier
    scene(O, cell, [['tronc', 222, 410], ['fougere', 246, 396, { n: 1 }], ['rocher-gros', 442, 402], ['herbe-haute', 468, 392, { n: 1 }]]);
    O('panneau', 600, 198);   // au bout du sentier de l'est : ce n'est pas une impasse
  },
  chemins: [{ pts: [[330, 1400], [330, 108]], l: 50 }, { pts: [[330, 140], [640, 140]], l: 50 }, { pts: [[0, 1240], [330, 1240]], l: 46 }],
  sorties: [{ r: [280, 1392, 380, 1400], vers: 'dassom', depart: [360, 1118], nom: 'Dassom : la porte nord' }, { r: [0, 1200, 12, 1260], vers: 'bois-tendre', depart: [340, 1440], nom: 'Le Bois tendre : la ferme du vieux fermier' }, { r: [628, 120, 640, 162], vers: 'bois-ecarte', depart: [24, 1000], nom: 'Le Bois tendre, à l’écart de la route' }] });

// ---------------------------------------------------------------- 2. le Bois tendre, à l'écart de la route : sentier d'ouest, puis chemin droit vers le nord et l'entrée de la grotte
foret('bois-ecarte', { nom: 'Le Bois tendre, à l’écart de la route', titre: 'Chapitre 4 : le Bois tendre', cols: 32, rows: 56, spawn: [24, 1000], groupe: ['kala', 'jhimm', 'bolduc'], quete: 'Suis le chemin dans les bois.',
  sol({ rect, ell }) {
    rect(0, 49, 15, 51, 't'); rect(14, 5, 16, 51, 't');
    ell(15.5, 44, 6, 3.6, '.'); ell(15.5, 31, 6.6, 4, '.'); ell(15.5, 17, 6, 3.6, '.'); ell(5, 52, 3.8, 4.4, '.');
    rect(0, 49, 15, 51, 't'); rect(14, 5, 16, 51, 't');
  },
  decor(O, cell) {
    O('panneau', 70, 1062); scene(O, cell, [['souche', 90, 1108], ['champignons-bruns', 116, 1114, { n: 1 }]], 70);
    scene(O, cell, [['rocher-gros', 192, 888], ['fougere', 168, 876, { n: 1 }], ['mures', 440, 892], ['tronc', 470, 880]]);
    scene(O, cell, [['tronc', 190, 636], ['champignons-rouges', 216, 626, { n: 1 }], ['rocher-petit', 450, 640], ['herbe-haute', 474, 630, { n: 1 }]]);
    // au nord : l'entrée de la grotte dans la montagne, contre deux gros rochers
    O('rocher-gros', 246, 124); O('rocher-gros', 376, 126); O('tunnel-roche-grotte', 310, 110); O('rocher-petit', 214, 150); O('fougere', 404, 146, { n: 1 });
  },
  chemins: [{ pts: [[0, 1010], [310, 1010]], l: 46 }, { pts: [[310, 1030], [310, 110]], l: 50 }],
  sorties: [{ r: [0, 980, 12, 1040], vers: 'route', depart: [600, 150], nom: 'La route hors de Dassom' }, { r: [282, 100, 340, 124], vers: 'grotte-montagnes', depart: [180, 560], nom: 'La grotte dans les montagnes' }] });

// ---------------------------------------------------------------- 3. la grotte dans les montagnes : cavernes bleu-gris, mare, sortie vers le ruisseau (comme la grotte des jumeaux : une seule famille de teintes)
(function () {
  const COLS = 36, ROWS = 30, W = COLS * T, H = ROWS * T, g = Array.from({ length: ROWS }, () => Array(COLS).fill('f'));
  const rect = (c0, r0, c1, r1) => { for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) g[r][c] = 'm' };
  rect(4, 22, 12, 27); rect(7, 28, 9, 29);            // entrée (sud)
  rect(7, 13, 9, 21);                                  // couloir vers le nord
  rect(5, 5, 20, 12);                                  // grande caverne de la mare
  rect(21, 8, 24, 10);                                 // couloir vers l'est
  rect(25, 4, 31, 13); rect(32, 8, 35, 10);            // caverne de sortie, puis la sortie vers le ruisseau
  const objets = [], solidesSup = [], O = (i, x, y, opt) => objets.push(opt ? [i, Math.round(x), Math.round(y), opt] : [i, Math.round(x), Math.round(y)]);
  const sol = (i, x, y, opt = {}) => O(i, x, y, { t: 'sol', n: 1, ...opt });
  // entrée : des roches adossées à la paroi du fond, des champignons lumineux dans l'angle
  O('roche-bleue-grosse', 110, 470); O('stalagmites', 196, 466); O('champignons-lumineux', 92, 500, { n: 1 });
  // caverne de la mare : la mare au nord contre la paroi, cristaux et champignons autour
  sol('mare-grotte', 250, 190); solidesSup.push([200, 150, 300, 190]); O('cristal-turquoise', 150, 150); O('champignons-lumineux', 330, 160, { n: 1 }); O('stalagmite', 370, 232); O('roche-bleue-petite', 140, 232);
  // caverne de sortie
  O('cristaux-bleus', 560, 120); O('roche-bleue-grosse', 612, 236); O('stalagmites', 520, 236);
  const carte = { nom: 'Une grotte dans les montagnes', titre: 'Chapitre 4 : la grotte des montagnes', T, sol: 'foret', roche: 'grotte', largeur: W, hauteur: H, grille: g.map(r => r.join('')), groupe: ['kala', 'bolduc', 'grimgors'],
    spawn: [180, 560], porte: null, bumper: null, lim: [12, 40, W - 12, H - 2], solidesSup, objets, quete: 'Explore la grotte, vers la lumière de l’est.',
    sorties: [{ r: [140, 578, 200, 600], vers: 'bois-ecarte', depart: [310, 160], nom: 'Le Bois tendre, à l’écart de la route' }, { r: [708, 160, 720, 210], vers: 'ruisseau', depart: [24, 290], nom: 'Le ruisseau des Canours' }] };
  recaler(carte); ecrire('grotte-montagnes', carte); console.log('GROTTE-MONTAGNES OK', objets.length, 'objets');
})();

// ---------------------------------------------------------------- 4. le ruisseau des Canours : chemin droit d'ouest en est, un ruisseau du nord au sud, un pont de bois
foret('ruisseau', { nom: 'Le ruisseau des Canours', titre: 'Chapitre 4 : le ruisseau des Canours', cols: 44, rows: 28, spawn: [24, 290], groupe: ['kala', 'bolduc', 'jhimm'], sapins: .5, quete: 'Suis le chemin jusqu’au ruisseau.',
  sol({ rect, ell }) {
    ell(16.5, 14, 7.8, 6.2, '.'); ell(28.5, 14, 7.8, 6.2, '.'); rect(0, 13, 43, 15, 't');
    rect(21, 0, 23, 27, 'e'); rect(21, 13, 23, 15, 't');      // le ruisseau traverse la forêt ; le chemin le franchit sur le pont
    rect(0, 13, 43, 15, 't');
  },
  decor(O, cell) {
    O('pont', 450, 310, { t: 'sol', n: 1 });
    // berge ouest : roseaux au bord de l'eau, une souche et des champignons adossés aux arbres
    scene(O, cell, [['roseaux', 404, 216, { n: 1 }], ['roseaux', 404, 378, { n: 1 }], ['souche', 150, 200], ['champignons-rouges', 176, 208, { n: 1 }], ['rocher-gros', 200, 392], ['fougere', 176, 384, { n: 1 }]]);
    // berge est
    scene(O, cell, [['roseaux', 496, 216, { n: 1 }], ['roseaux', 496, 378, { n: 1 }], ['tronc', 700, 204], ['mures', 730, 196], ['rocher-petit', 700, 390], ['herbe-haute', 726, 382, { n: 1 }]]);
    O('panneau', 836, 246);
  },
  chemins: [{ pts: [[0, 290], [880, 290]], l: 50 }],
  sorties: [{ r: [0, 260, 12, 320], vers: 'grotte-montagnes', depart: [690, 190], nom: 'La grotte dans les montagnes' }, { r: [868, 260, 880, 320], vers: 'collines-noires', depart: [24, 310], nom: 'Les collines noires' }] });

// ---------------------------------------------------------------- 5. les collines noires : le sol sombre de Jo, la ferme (fermière), le site druidique (l'ogre)
foret('collines-noires', { nom: 'Les collines noires', titre: 'Chapitre 4 : les collines noires', cols: 52, rows: 30, spawn: [24, 310], groupe: ['kala', 'grimgors', 'bolduc'], sapins: .8, herbe: 'collines', terre: 'terre-sombre', sombre: true, quete: 'Suis le chemin dans les collines noires.',
  sol({ rect, ell }) {
    ell(8, 15, 7, 6, '.'); ell(26.5, 9.5, 8.5, 6, '.'); ell(42.5, 15, 8, 6.6, '.'); rect(0, 14, 51, 16, 't');
    rect(0, 14, 51, 16, 't');
  },
  decor(O, cell) {
    // la ferme, contre le bord nord de la clairière : la grange et la maison côte à côte, le foin et la charrette devant la grange, le poulailler contre la maison
    O('grange', 450, 196); O('cabane', 590, 200); O('poulailler', 654, 222); O('foin-tas', 396, 226); O('charrette', 500, 232);
    // site druidique : un arc de menhirs au nord et au sud du chemin, offrandes piétinées au centre
    [[790, 240], [850, 232], [910, 240], [790, 392], [850, 398], [910, 392]].forEach(([x, y]) => O('rocher-gros', x, y));
    O('pierre-plate', 850, 270); O('tas-pierres', 884, 370);
    scene(O, cell, [['souche', 150, 236], ['champignons-bruns', 176, 244, { n: 1 }], ['rocher-petit', 160, 392]], 150);
    O('panneau', 100, 252);
  },
  chemins: [{ pts: [[0, 310], [1040, 310]], l: 50 }],
  sorties: [{ r: [0, 280, 12, 340], vers: 'ruisseau', depart: [850, 290], nom: 'Le ruisseau des Canours' }] });

// ---------------------------------------------------------------- intérieurs d'une seule image : les écuries de Dassom, la cave du Griffon Doré, le cauchemar de Grimgors
const mk = (id, nom, quete, groupe, lim, solides, sorties, spawn = [70, 196]) => ecrire(id, { nom, titre: nom, sol: 'fond', fond: id, T: 20, largeur: 384, hauteur: 216, grille: [], spawn, porte: null, bumper: null, lim, solidesSup: solides, objets: [], quete, sorties, groupe });
const SORTIE = [30, 198, 104, 212];   // touche le bas de l'image : le panneau de sortie se pose au-dessus, dans la salle
mk('taverne', 'Le Griffon Doré : la grande salle', 'Parle à Maebril, derrière le comptoir.', ['kala', 'grimgors', 'bolduc'], [14, 160, 370, 206], [], [{ r: SORTIE, vers: 'dassom', depart: [360, 326], nom: 'Dassom : la place du Griffon Doré' }], [70, 198]);
mk('ecuries', 'Les écuries de Dassom', 'Regarde les chevaux à vendre.', ['kala', 'jhimm', 'grimgors'], [14, 150, 370, 206], [], [{ r: SORTIE, vers: 'dassom', depart: [150, 944], nom: 'Dassom' }]);
mk('cave-griffon', 'La cave du Griffon Doré', 'Approche de la table du fond.', ['kala', 'grimgors', 'bolduc'], [58, 150, 330, 206], [], [{ r: SORTIE, vers: 'dassom', depart: [190, 392], nom: 'Dassom : la place du Griffon Doré' }, { r: [150, 150, 234, 160], vers: 'cauchemar', depart: [190, 146], nom: 'La table du fond : le sommeil' }]);
mk('cauchemar', 'Le cauchemar de Grimgors', 'Avance au centre du cauchemar.', ['grimgors'], [100, 128, 282, 152], [], [{ r: [166, 150, 214, 158], vers: 'cave-griffon', depart: [192, 172], nom: 'Le réveil : la cave du Griffon Doré' }], [190, 146]);
console.log('INTERIEURS ch4 OK');

// ---------------------------------------------------------------- Dassom : la porte nord du récit, la porte de la taverne, la trappe de la cave
const d = lire('dassom');
d.objets = d.objets.filter(q => !(q[0] === 'echelle-trou' || (q[0] === 'tonneau' && q[1] === 226 && q[2] === 358)));
d.objets.push(['echelle-trou', 190, 362, { t: 'sol', n: 1 }], ['tonneau', 226, 358]);   // la trappe de la cave du Griffon Doré, entre deux tonneaux contre la façade
// la porte nord du récit est faite par le fil « Intégrer le monde 2D au jeu » ; en attendant, la porte unique de la ville (sud) mène à la route
d.sorties = d.sorties.filter(q => q.vers !== 'taverne' && q.vers !== 'route');
d.sorties.unshift({ r: [340, d.hauteur - 12, 380, d.hauteur], vers: 'route', depart: [330, 1380], nom: 'La route du nord' });
d.sorties.push({ r: [346, 262, 374, 270], vers: 'taverne', depart: [70, 198], nom: 'Le Griffon Doré : la grande salle' });   // la porte de la taverne mène à la grande salle
d.porte = null;
ecrire('dassom', d); console.log('DASSOM : porte nord -> route, taverne, cave');
