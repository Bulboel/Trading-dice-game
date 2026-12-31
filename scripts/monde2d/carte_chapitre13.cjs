// Chapitres 13 à 15 : le front de terre (siège de Dassom), la plaine en rêve, le néant, la salle des Nahakins, la chambre de Hilam,
// l'Académie de Vox, l'auberge de Vox, la tour de Rhydra, les alentours de Vox.
// node scripts/monde2d/carte_chapitre13.cjs      (les fonds viennent de lancer_ch13.py ; ne touche à aucune carte des autres chapitres)
// Règles de Jo : chemins droits, arbres infranchissables, petites scènes logiques adossées, rien au milieu d'un passage, une famille de teintes par lieu.
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..', '..', 'assets', 'monde2d', 'cartes'), ecrire = (id, c) => fs.writeFileSync(path.join(dir, id + '.json'), JSON.stringify(c));
const T = 20; let seed = 13; const R = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

// ---------------------------------------------------------------- carte de plein air à grille f (forêt, infranchissable) . (clairière) t (chemin) ; arbres sur les cases f
function plein(id, o) {
  const COLS = o.cols, ROWS = o.rows, W = COLS * T, H = ROWS * T, g = Array.from({ length: ROWS }, () => Array(COLS).fill('f'));
  const rect = (c0, r0, c1, r1, ch) => { for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (g[r]?.[c] !== undefined) g[r][c] = ch };
  const ell = (cc, rr, rx, ry, ch) => { for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (((c + .5 - cc) / rx) ** 2 + ((r + .5 - rr) / ry) ** 2 < 1) g[r][c] = ch };
  o.sol({ rect, ell });
  const objets = [], O = (i, x, y, opt) => objets.push(opt ? [i, Math.round(x), Math.round(y), opt] : [i, Math.round(x), Math.round(y)]);
  const cell = (x, y) => g[Math.floor(y / T)]?.[Math.floor(x / T)];
  o.decor(O, cell, W, H);
  const libre = (x, y) => cell(x, y) === 'f';
  if (!o.sansArbres) for (let y = 56; y < H + 30; y += 22) { const row = (y / 22) | 0;
    for (let x = 4 + (row % 2) * 17; x < W + 10; x += 34) {
      const px = x + (R() - .5) * 14, py = y + (R() - .5) * 8;
      if (!libre(px, py) || !libre(px - 16, py - 26) || !libre(px + 16, py - 26) || !libre(px, py - 46) || !libre(px - 18, py) || !libre(px + 18, py)) continue;
      objets.push([(R() < (o.sapins ?? .38) ? 'sapin' : 'arbre-rond'), Math.round(px), Math.round(py), { t: 'arbre', b: 1, a: R() < .3 ? 1 : 0 }]);
    } }
  const carte = { nom: o.nom, groupe: o.groupe || ['kala', 'grimgors', 'jhimm'], titre: o.titre, sol: 'foret', T, largeur: W, hauteur: H, grille: g.map(r => r.join('')), spawn: o.spawn, porte: null, bumper: null,
    lim: o.lim || [12, 44, W - 12, H - 2], solidesSup: o.solides || [], objets, quete: o.quete, sorties: o.sorties || [] }; if (o.chemins) carte.chemins = o.chemins; if (o.herbe) carte.herbe = o.herbe; if (o.terre) carte.terre = o.terre;
  ecrire(id, carte); console.log(id.toUpperCase(), 'OK', objets.length, 'objets', ROWS + 'x' + COLS);
}

// ---------------------------------------------------------------- le front de terre : le mur de Dassom au nord (porte close), la plaine où la terre gronde
{
  const W = 720, MUR = 196;   // pied du mur
  plein('ch13-front-de-terre', { nom: 'Le front de terre', titre: 'Chapitre 13 : le siège de Dassom', cols: 36, rows: 32, spawn: [360, 560], groupe: ['kala', 'grimgors', 'jhimm'], sapins: .45,
    quete: 'Tiens la ligne, devant le mur de Dassom.', lim: [84, MUR + 16, 596, 636],
    // clairière resserrée (forêt dense tout autour), chemin de terre droit de la porte à la route du nord, terre retournée autour des deux failles
    sol({ rect, ell }) { rect(0, 0, 35, 9, '.'); rect(4, 10, 29, 27, '.'); rect(16, 4, 19, 31, 't'); ell(6, 18, 3, 2.4, 't'); ell(27, 20, 2.6, 2.2, 't'); rect(16, 28, 19, 31, 't'); },
    // le mur : seul l'espace devant lui se parcourt ; la porte est close pendant le siège
    solides: [[0, 0, W, MUR + 4]],
    decor(O) {
      O('rempart-porte', 360, MUR, { a: 1, t: 'rempart' });
      [100, 176, 252].forEach((x, i) => O('rempart-mur', x, MUR, i % 2 ? { f: 1, t: 'rempart' } : { t: 'rempart' }));
      [468, 544, 620].forEach((x, i) => O('rempart-mur', x, MUR, i % 2 ? { t: 'rempart' } : { f: 1, t: 'rempart' }));
      O('rempart-tour', 32, MUR, { a: 1, t: 'rempart' }); O('rempart-tour', 688, MUR, { a: 1, f: 1, t: 'rempart' });
      // la terre se fend : deux failles de part et d'autre du chemin, entourées de terre retournée
      O('gouffre', 126, 372, { t: 'sol', n: 1 }); O('gouffre', 546, 410, { t: 'sol', n: 1 });
      // les défenseurs se sont barricadés contre le mur, de chaque côté de la porte : tonneaux, caisses et chariot à gauche, pierres de rempart brisées à droite
      O('tonneaux-pile', 128, 238); O('caisse', 176, 242); O('caisse', 194, 240); O('charrette', 262, 244); O('pelle-terre', 300, 240);
      O('tas-pierres', 546, 222); O('rocher-petit', 578, 228); O('sac-voyage', 516, 226);
      // traces de bataille près des failles : armes plantées et boucliers brisés, adossés à la terre retournée
      O('epees-plantees', 150, 340); O('boucliers-brises', 98, 404); O('lances-plantees', 520, 372); O('boucliers-brises', 578, 446);
      // quelques pierres remontées de la terre, contre la lisière
      O('rocher-gros', 580, 318); O('rocher-petit', 568, 346); O('tas-pierres', 100, 300); O('rocher-petit', 120, 314);
      O('herbe-haute', 92, 456, { n: 1 }); O('herbe-haute', 590, 380, { n: 1 });
    },
    sorties: [{ r: [310, 628, 410, 640], vers: 'route', depart: [330, 1360], nom: 'La route du nord' }] });
}

// ---------------------------------------------------------------- la plaine en rêve (rêve de Kala) : herbe de brume, quelques fleurs, aucun panneau
plein('ch13-plaine-reve', { nom: 'Une plaine, en rêve', titre: 'Chapitre 13 : le rêve de Kala', cols: 32, rows: 22, spawn: [320, 330], groupe: ['kala'], sapins: 0, herbe: 'lavande', terre: 'creme',
  quete: 'Avance dans la plaine du rêve.', lim: [30, 70, 610, 430],
  sol({ rect, ell }) { ell(16, 11, 13, 8, '.'); },
  decor(O) {
    O('arbre-cristal', 100, 170); O('bouquet-feerique', 540, 190); O('bouquet-feerique', 480, 380, { n: 1 }); O('bouquet-feerique', 170, 400, { n: 1 });
    O('brume-nuage', 200, 140, { t: 'sol', n: 1 }); O('brume-nuage', 500, 330, { t: 'sol', n: 1 }); O('anneau-champis', 320, 250, { t: 'sol', n: 1 });
  } });

// ---------------------------------------------------------------- intérieurs d'une seule image (384 x 216) : sol de marche (lim), meubles (solides), seuil au bas de l'image
const SORTIE = [150, 198, 234, 207];
const mk = (id, nom, quete, groupe, lim, solides, sorties, spawn = [192, 190]) => ecrire(id, { nom, titre: nom, sol: 'fond', fond: id, T: 20, largeur: 384, hauteur: 216, grille: [], spawn, porte: null, bumper: null, lim, solidesSup: solides, objets: [], quete, sorties, groupe });
mk('ch13-nahakins', 'La salle des Nahakins', 'Rejoins les Nahakins, au pied de leurs fauteuils.', ['kala', 'grimgors', 'jhimm'], [14, 160, 370, 207], [], [{ r: SORTIE, vers: 'conseil', depart: [30, 190], nom: 'La salle du conseil' }]);
mk('ch14-chambre-hilam', 'La chambre de Hilam', 'Hilam est là, malgré l’état de la chambre.', ['kala', 'bolduc', 'jhimm'], [14, 152, 370, 207], [[0, 100, 150, 184], [318, 0, 384, 156]], [{ r: SORTIE, vers: 'bureau', depart: [40, 186], nom: 'Le bureau des jumeaux' }]);
mk('ch14-hall-academie', 'Le hall de l’Académie de Vox', 'Garor t’attend au pied du grand escalier.', ['kala', 'bolduc', 'grimgors'], [14, 174, 370, 207], [[108, 112, 276, 172]], [{ r: SORTIE, vers: 'ch14-rues-vox', depart: [253, 228], nom: 'Les rues de Vox' }, { r: [150, 174, 236, 181], vers: 'ch14-tour-rhydra', depart: [192, 190], nom: 'Les marches : la tour de Rhydra' }]);
mk('ch14-auberge-vox', 'L’auberge de Vox', 'Retrouve tes compagnons à l’auberge.', ['kala', 'bolduc', 'grimgors'], [58, 156, 326, 207], [], [{ r: SORTIE, vers: 'ch14-rues-vox', depart: [105, 364], nom: 'Les rues de Vox' }]);
mk('ch14-tour-rhydra', 'La tour de Rhydra', 'Rhydra attend, tout en haut de la tour.', ['kala', 'bolduc', 'grimgors'], [30, 168, 354, 207], [], [{ r: SORTIE, vers: 'ch14-hall-academie', depart: [192, 186], nom: 'Les marches : le hall de l’Académie' }]);
// rêves et visions : aucune sortie (on s'y rend, on s'en réveille tout seul)
mk('ch13-neant', 'Le néant', 'Avance dans le néant.', ['kala'], [40, 158, 344, 206], [], []);
mk('ch15-boutique-vox', 'La grande boutique de Vox', 'Approche-toi du comptoir.', ['grimgors', 'kala'], [20, 182, 364, 207], [], [{ r: SORTIE, vers: 'ch14-rues-vox', depart: [395, 364], nom: 'Les rues de Vox' }], [192, 198]);

// ---------------------------------------------------------------- les alentours de Vox (route de brume d'automne, arrivée du transporteur)
plein('ch14-alentours-vox', { nom: 'Les alentours de Vox', titre: 'Chapitre 14 : Vox', cols: 32, rows: 22, spawn: [320, 420], groupe: ['kala', 'grimgors', 'jhimm'], sapins: .2, quete: 'Marche vers Vox, sur la route.', lim: [12, 14, 628, 438],
  sol({ rect, ell }) { rect(14, 0, 17, 21, 't'); ell(15.5, 12, 7.5, 4.5, '.'); rect(14, 0, 17, 21, 't'); },
  decor(O, cell) { O('panneau', 262, 120); O('souche', 220, 250); O('rocher-gros', 450, 260); O('herbe-haute', 244, 238, { n: 1 }); O('fougere', 420, 250, { n: 1 }); },
  chemins: [{ pts: [[320, 440], [320, 44]], l: 50 }],
  sorties: [{ r: [286, 10, 354, 26], vers: 'ch14-rues-vox', depart: [253, 700], nom: 'Les rues de Vox' }] });
// ---------------------------------------------------------------- les rues de Vox : l'Académie au nord au bout d'une avenue pavée droite, la taverne et la grande boutique face à face, le marché, la fontaine au milieu de la place
{
  const A = require('./aide_cartes.cjs');
  const G = A.grille(25, 37), Rn = A.rng(14), objets = [], o = (id, x, y, opt) => objets.push(opt ? [id, x, y, opt] : [id, x, y]);
  G.rect(2, 3, 22, 36, '.');
  G.rect(10, 10, 14, 36, 't'); G.rect(7, 17, 17, 24, 't'); G.rect(4, 17, 21, 18, 't');                       // avenue droite jusqu'aux marches, place de la fontaine, parvis de la taverne et de la boutique
  G.rect(4, 25, 10, 26, 't'); G.rect(14, 25, 19, 26, 't'); G.rect(4, 32, 10, 33, 't'); G.rect(14, 33, 19, 34, 't');   // parvis du marché, des maisons et de la tour
  o('vox-academie', 250, 200); o('vox-taverne', 105, 330); o('vox-boutique', 395, 330); o('vox-marche', 105, 480); o('vox-maison-b', 395, 490); o('vox-maison-a', 105, 620); o('vox-tour', 395, 640);
  o('vox-fontaine', 253, 410);
  // devant l'Académie : jardinières de chaque côté des marches ; l'avenue est bordée de lampadaires, tous au bord
  o('jardiniere', 186, 212); o('jardiniere', 314, 212, { f: 1 });
  for (const y of [270, 540]) { o('lampadaire', 160, y, { a: 1 }); o('lampadaire', 346, y, { a: 1 }) }
  o('banc', 158, 352); o('tonneau', 152, 340); o('caisse', 370, 350);
  A.arbres(G, objets, Rn, [['arbre-rond', 6], ['sapin', 4]]);
  A.ecrire('ch14-rues-vox', { nom: 'Les rues de Vox', titre: 'Chapitre 14 : Vox', T: 20, sol: 'foret', herbe: 'herbe', terre: 'paves_vox', largeur: G.W, hauteur: G.H, grille: G.g.map(r => r.join('')), groupe: ['kala', 'grimgors', 'jhimm'], spawn: [253, 700], porte: null, bumper: null,
    lim: [44, 92, 456, 736], quete: 'Suis l’avenue pavée vers l’Académie de Vox.',
    solidesSup: [], objets,
    sorties: [{ r: [226, 722, 280, 740], vers: 'ch14-alentours-vox', depart: [320, 60], nom: 'Les alentours de Vox' }, { r: [236, 205, 270, 220], vers: 'ch14-hall-academie', depart: [192, 190], nom: 'L’Académie de Vox' },
      { r: [91, 335, 119, 350], vers: 'ch14-auberge-vox', depart: [192, 188], nom: 'L’auberge de Vox' }, { r: [381, 335, 409, 350], vers: 'ch15-boutique-vox', depart: [192, 198], nom: 'La grande boutique de Vox' }] });
  A.controle('ch14-rues-vox', G, objets);
}
console.log('CHAPITRES 13-15 : cartes OK');

// ---------------------------------------------------------------- retouche du chevet des jumeaux (chapitre 3) : une seule sortie vers le bureau (la porte de gauche), sinon le panneau s'affiche deux fois
{
  const f = path.join(dir, 'chevet.json'), c = JSON.parse(fs.readFileSync(f, 'utf8'));
  c.sorties = c.sorties.filter(q => !(q.vers === 'bureau' && q.r[0] === 150));
  fs.writeFileSync(f, JSON.stringify(c)); console.log('CHEVET : une seule sortie vers le bureau');
}
