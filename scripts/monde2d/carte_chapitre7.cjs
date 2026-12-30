// Chapitre 7 : les bois d'Erevan, la tour de Kala, les épreuves de Bosco et de Grimgors. Cartes bâties d'après /mnt/project-files/monde2d/chapitres-6-7-tableau.md
// node scripts/monde2d/carte_chapitre7.cjs   (images : python3 scripts/monde2d/lancer_ch6_7.py ch7). Les panneaux de sortie sont ceux du panneau commun (histoire.json : noms, ouvre).
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..', '..', 'assets', 'monde2d', 'cartes'), ecrire = (id, c) => { fs.writeFileSync(path.join(dir, id + '.json'), JSON.stringify(c)); console.log(id.toUpperCase(), 'OK', (c.objets || []).length, 'objets') };
const GROUPE = ['kala', 'jhimm', 'grimgors'];
// intérieur d'une image : sol de marche en bas
const salle = (id, nom, quete, lim, solides, sorties, spawn = [192, 200], objets = []) => ecrire(id, { nom, titre: nom, sol: 'fond', fond: id, T: 20, largeur: 384, hauteur: 216, grille: [], spawn, porte: null, bumper: null, lim, solidesSup: solides, objets, quete, sorties, groupe: GROUPE });
// ---------------------------------------------------------------- les bois d'Erevan : un sentier droit, le nid des licornes, un carrefour (épreuves de Bosco et de Grimgors), la tour de Kala au nord
{
  const T = 20, COLS = 24, ROWS = 44, W = COLS * T, H = ROWS * T, g = Array.from({ length: ROWS }, () => Array(COLS).fill('f'));
  const rect = (c0, r0, c1, r1, ch) => { for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) g[r][c] = ch };
  const ell = (cc, rr, rx, ry, ch) => { for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (((c + .5 - cc) / rx) ** 2 + ((r + .5 - rr) / ry) ** 2 < 1) g[r][c] = ch };
  ell(12, 11, 7.5, 5, '.'); ell(12, 29.5, 8, 5, '.'); rect(11, 0, 12, 43, 't'); rect(0, 19, 23, 21, 't');   // places de la tour et du nid ; sentier droit sud-nord, carrefour est-ouest
  const objets = [], O = (i, x, y, o) => objets.push(o ? [i, Math.round(x), Math.round(y), o] : [i, Math.round(x), Math.round(y)]);
  let s = 11; const R = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const cell = (x, y) => g[Math.floor(y / T)]?.[Math.floor(x / T)], libre = (x, y) => cell(x, y) === 'f';
  for (let y = 40; y < H + 30; y += 22) for (let x = 4 + (((y / 22) | 0) % 2) * 17; x < W + 10; x += 34) {
    const px = x + (R() - .5) * 14, py = y + (R() - .5) * 8;
    if (![[0, 0], [-16, -26], [16, -26], [0, -46], [-18, 0], [18, 0]].every(([a, b]) => libre(px + a, py + b))) continue;
    const r = R(); O(r < .16 ? 'arbre-cristal' : r < .6 ? 'cerisier-rose' : 'arbre-rond', px, py, { t: 'arbre', b: 1, a: R() < .3 ? 1 : 0 });
  }
  // la tour de Kala au fond de la place du nord, porte sur le sentier ; le nid des licornes adossé à l'ouest de la clairière du sud
  O('tour-guilde', 240, 232); O('fleurs-roses', 186, 250, { n: 1 }); O('fleurs-roses', 296, 250, { n: 1 });
  O('nid-licornes', 150, 612); O('licorne-bebe', 120, 586, { n: 1 }); O('licorne-endormie', 178, 628, { n: 1 }); O('cristal-turquoise', 332, 620); O('fleurs-roses', 336, 590, { n: 1 }); O('herbe-haute', 318, 650, { n: 1 });
  O('cristal-bleu', 396, 422, { n: 1 }); O('cristal-jaune', 84, 440, { n: 1 });
  ecrire('ch7-bois', { nom: 'Les bois d’Erevan', titre: 'Les bois d’Erevan', groupe: GROUPE, sol: 'foret', herbe: 'lavande', T, largeur: W, hauteur: H, grille: g.map(r => r.join('')), chemins: [{ pts: [[240, H], [240, 0]], l: 50 }, { pts: [[0, 410], [W, 410]], l: 50 }], spawn: [250, H - 40], porte: null, bumper: null,
    lim: [12, 20, W - 12, H - 2], solidesSup: [], objets, quete: 'Suis le sentier jusqu’au nid des licornes.',
    sorties: [{ r: [226, 222, 254, 234], vers: 'ch7-tour', depart: [192, 198], nom: 'La tour de Kala' }, { r: [6, 392, 20, 428], vers: 'ch7-dragons', depart: [192, 198], nom: 'L’épreuve de Bosco' }, { r: [W - 20, 392, W - 6, 428], vers: 'ch7-grimgors', depart: [60, 250], nom: 'L’épreuve de Grimgors' }, { r: [220, H - 14, 260, H - 4], vers: 'ch6-champ', depart: [280, 80], nom: 'Le champ de bataille d’Erevan' }] });
}
// ---------------------------------------------------------------- la tour de Kala (parties 2 et 3) et la salle de destinée (partie 4) : images
salle('ch7-tour', 'La tour de Kala', 'Monte jusqu’au dernier étage de la tour de Kala.', [22, 158, 362, 206], [], [{ r: [150, 202, 234, 210], vers: 'ch7-bois', depart: [240, 270], nom: 'Les bois d’Erevan' }, { r: [318, 150, 356, 160], vers: 'ch7-destinee', depart: [192, 200], nom: 'La salle de destinée' }]);
salle('ch7-destinee', 'La salle de destinée', 'Avance jusqu’au piédestal : Kala va connaître sa destinée.', [22, 158, 362, 206], [[96, 156, 290, 188]], [{ r: [150, 202, 234, 210], vers: 'ch7-tour', depart: [337, 168], nom: 'La tour de Kala' }]);
// ---------------------------------------------------------------- l'épreuve de Bosco : la salle aux dragons puis la salle des flammes (partie 6)
salle('ch7-dragons', 'La salle aux dragons', 'Franchis la grande porte aux dragons.', [22, 166, 362, 206], [[10, 130, 70, 215], [316, 130, 376, 215]], [{ r: [150, 202, 234, 210], vers: 'ch7-bois', depart: [30, 410], nom: 'Les bois d’Erevan' }, { r: [160, 160, 224, 168], vers: 'ch7-flammes', depart: [192, 198], nom: 'La salle des flammes' }]);
salle('ch7-flammes', 'La salle des flammes', 'Rejoins le centre de la salle des flammes : c’est l’épreuve de Bosco.', [34, 168, 350, 206], [], [{ r: [150, 202, 234, 210], vers: 'ch7-dragons', depart: [192, 180], nom: 'La salle aux dragons' }]);
// ---------------------------------------------------------------- l'épreuve de Grimgors : une salle de roche rouge, un gouffre au milieu, Orcus au fond (parties 7 et 8)
{
  const T = 20, COLS = 26, ROWS = 18, W = COLS * T, H = ROWS * T, g = Array.from({ length: ROWS }, () => Array(COLS).fill('f'));
  const rect = (c0, r0, c1, r1, ch = 'm') => { for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) g[r][c] = ch };
  rect(1, 5, 24, 15); rect(10, 8, 15, 11, 'e');
  const objets = [], O = (i, x, y, o) => objets.push(o ? [i, Math.round(x), Math.round(y), o] : [i, Math.round(x), Math.round(y)]);
  // le fond : le démon sort de son portail entre deux torches, bannières aux coins ; deux petites scènes de champ de bataille contre les murs, rien dans le passage
  O('demon-portail', 260, 152); O('torche-egide', 196, 124); O('torche-egide', 324, 124); O('banniere-rouge', 62, 124); O('banniere-violette', 458, 124);
  O('epees-plantees', 52, 168); O('squelette-assis', 90, 172, { n: 1 }); O('boucliers-brises', 56, 210, { n: 1 });
  O('lances-plantees', 468, 300); O('squelette-allonge', 410, 306, { n: 1 }); O('tambour-brise', 350, 304);
  ecrire('ch7-grimgors', { nom: 'L’épreuve de Grimgors', titre: 'L’épreuve de Grimgors', groupe: GROUPE, sol: 'foret', roche: 'champ', eauSol: 'gouffre_champ', bergeEau: [60, 34, 54], faceW: 120, T, largeur: W, hauteur: H, grille: g.map(r => r.join('')), chemins: [], spawn: [60, 250], porte: null, bumper: null,
    lim: [12, 100, W - 12, H - 40], solidesSup: [], objets, quete: 'Avance dans l’épreuve de Grimgors.',
    sorties: [{ r: [14, 200, 28, 280], vers: 'ch7-bois', depart: [440, 410], nom: 'Les bois d’Erevan' }, { r: [W - 28, 200, W - 14, 280], vers: 'ch6-champ', depart: [500, 180], nom: 'Le champ de bataille d’Erevan' }] });
}
