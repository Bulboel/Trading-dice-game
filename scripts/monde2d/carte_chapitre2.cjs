// Chapitre 2 : les abords du palais (grande image + place prolongée), les brumes féeriques (prairie lavande, maison de Pachié, guilde, demeure de la reine des fées).
// node scripts/monde2d/carte_chapitre2.cjs
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..', '..', 'assets', 'monde2d', 'cartes'), ecrire = (id, c) => fs.writeFileSync(path.join(dir, id + '.json'), JSON.stringify(c));
let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const GROUPE = ['kala', 'bolduc', 'jhimm'];
// ---------------------------------------------------------------- abords du palais (une image de 384 x 560 : façade en haut, place, grand escalier au sud)
{
  const W = 384, H = 404, objets = []; const o = (id, x, y, opt) => objets.push(opt ? [id, x, y, opt] : [id, x, y]);
  for (const y of [196, 250, 304, 358]) { o('buisson', 26, y); o('buisson', 358, y, { f: 1 }); o(y % 160 ? 'fleurs-jaunes' : 'fleurs-rouges', 52, y + 6); o(y % 160 ? 'fleurs-rouges' : 'fleurs-jaunes', 332, y + 6); }
  o('banc', 96, 300); o('banc', 288, 300, { f: 1 }); o('banc', 96, 440); o('banc', 288, 440, { f: 1 });
  o('lampadaire', 120, 218, { a: 1 }); o('lampadaire', 264, 218, { a: 1 }); o('lampadaire', 120, 384, { a: 1 }); o('lampadaire', 264, 384, { a: 1 });
  ecrire('palais-abords', { nom: 'Les abords du palais', titre: 'Chapitre 2 : les abords du palais', sol: 'fond', fond: 'palais-abords', T: 20, largeur: W, hauteur: H, grille: [], groupe: GROUPE,
    spawn: [326, 280], porte: null, bumper: null, lim: [14, 130, W - 12, H - 4], quete: 'Franchis la grande porte du palais.',
    solidesSup: [[0, 0, 105, 168], [280, 0, 384, 168], [105, 0, 280, 126], [148, 322, 160, 404], [224, 322, 236, 404]], objets,
    sorties: [{ r: [150, 128, 235, 140], vers: 'conseil', depart: [192, 194] }, { r: [W - 8, 240, W, 310], vers: 'dassom', depart: [650, 360] }, { r: [162, H - 12, 222, H], vers: 'escalier', depart: [192, 190] }] });   // la grande porte (r: [150,128,235,138]) est à brancher sur la salle du palais
}
// ---------------------------------------------------------------- les brumes féeriques
{
  const T = 20, COLS = 32, ROWS = 37, W = COLS * T, H = ROWS * T, g = Array.from({ length: ROWS }, () => Array(COLS).fill('.'));
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (r < 2 || c < 2 || c > COLS - 3 || r > ROWS - 3) g[r][c] = 'f';
  for (let r = 29; r <= 31; r++) for (let c = COLS - 3; c < COLS; c++) g[r][c] = '.';   // ouverture à l'est : la sortie vers Dassom est sur le chemin
  const objets = [], o = (id, x, y, opt) => objets.push(opt ? [id, Math.round(x), Math.round(y), opt] : [id, Math.round(x), Math.round(y)]), flat = (id, x, y) => o(id, x, y, { t: 'sol', n: 1 });
  // petit village serré : une place dallée de crème autour de la fontaine, la maison de Pachié au nord, la tour à l'est, la reine à l'ouest ; sentiers droits
  const chemins = [{ pts: [[640, 600], [110, 600]], l: 38 }, { pts: [[320, 600], [320, 480]], l: 30 },
    { pts: [[240, 480], [400, 480], [400, 310], [240, 310], [240, 480]], l: 28 }, { pts: [[320, 310], [320, 268]], l: 26 },
    { pts: [[400, 380], [520, 380], [520, 314]], l: 26 }, { pts: [[240, 360], [110, 360], [110, 228]], l: 26 },
    { pts: [[110, 600], [110, 508]], l: 24 }, { pts: [[540, 600], [540, 568]], l: 24 }];
  o('maison-pachie', 320, 260); o('tour-guilde', 520, 306); o('hobbit-vert', 110, 500); o('hobbit-rose', 540, 560); o('arbre-lumieres', 110, 220);
  o('fontaine-feerique', 320, 424); o('bouquet-feerique', 280, 462); o('bouquet-feerique', 360, 462);
  // lampadaires : au bord des chemins, aux carrefours et devant les portes, la lanterne tournée vers le chemin (à gauche d'un chemin : sens normal ; à droite : retournée)
  o('lanterne-liane', 292, 560, { n: 1 }); o('lanterne-liane', 348, 560, { n: 1, f: 1 });
  o('lanterne-liane', 276, 334, { n: 1 }); o('lanterne-liane', 364, 334, { n: 1, f: 1 });
  o('lanterne-liane', 496, 330, { n: 1 }); o('lanterne-liane', 86, 580, { n: 1 }); o('lanterne-liane', 566, 584, { n: 1, f: 1 });
  o('bouquet-feerique', 190, 268); o('bouquet-feerique', 450, 268); o('bouquet-feerique', 146, 232); o('bouquet-feerique', 500, 570);
  o('arbre-cristal', 590, 470); o('arbre-cristal', 590, 250); o('champi-violet', 556, 476);
  flat('anneau-champis', 190, 540); flat('brume-nuage', 200, 140); flat('brume-nuage', 560, 360);
  for (let x = 30; x < W - 20; x += 36) { o(R() < .85 ? 'arbre-rond' : 'arbre-cristal', x + (R() - .5) * 10, 36 + R() * 6, { t: 'arbre', b: 1 }); o('arbre-rond', x + 8, H - 20 + R() * 5, { t: 'arbre', b: 1 }) }
  for (let y = 70; y < H - 30; y += 36) { o('arbre-rond', 24 + R() * 6, y, { t: 'arbre', b: 1 }); if (y < 570 || y > 630) o('arbre-rond', W - 26 - R() * 6, y, { t: 'arbre', b: 1 }) }
  const recaler = null; let al = 0; for (const [id, x, y, op] of objets) { if (op && (op.t === 'sol' || op.n || op.t === 'arbre')) continue; for (const { pts, l } of chemins) for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1]; if (x > Math.min(x0, x1) - l / 2 - 12 && x < Math.max(x0, x1) + l / 2 + 12 && y > Math.min(y0, y1) - 4 && y < Math.max(y0, y1) + 12 && !/^(maison|tour|hobbit|arbre-lum)/.test(id)) { console.log('SUR LE CHEMIN', id, x, y); al++ } } } console.log(al, 'alerte(s) brumes');
  ecrire('brumes', { nom: 'Les brumes féeriques', titre: 'Chapitre 2 : les brumes féeriques', sol: 'foret', herbe: 'lavande', terre: 'creme', T, largeur: W, hauteur: H, grille: g.map(r => r.join('')), chemins, groupe: GROUPE,
    spawn: [590, 600], porte: null, bumper: null, lim: [28, 60, W - 6, H - 28], quete: 'Cherche la maison de Pachié.', solidesSup: [], objets,
    sorties: [{ r: [W - 12, 580, W, 620], vers: 'dassom', depart: [70, 360] }, { r: [502, 288, 538, 308], vers: 'guilde', depart: [192, 190] }, { r: [90, 204, 130, 222], vers: 'reine-fees', depart: [192, 190] }] });   // porte de la maison de Pachié : à brancher
}
// ---------------------------------------------------------------- intérieurs
const mk = (id, nom, quete, lim, solides, sorties) => ecrire(id, { nom, titre: nom, sol: 'fond', fond: id, T: 20, largeur: 384, hauteur: 216, grille: [], spawn: [192, 190], porte: null, bumper: null, lim, solidesSup: solides, objets: [], quete, sorties, groupe: GROUPE });
mk('guilde', 'La guilde des mages', 'Regarde autour de toi.', [40, 156, 344, 206], [[0, 0, 56, 216], [328, 0, 384, 216], [122, 112, 262, 152]], [{ r: [150, 198, 234, 207], vers: 'brumes', depart: [520, 352] }]);
mk('reine-fees', 'La demeure de la reine des fées', 'Approche du trône.', [40, 168, 344, 206], [[0, 0, 70, 216], [314, 0, 384, 216], [118, 120, 266, 166]], [{ r: [150, 198, 234, 207], vers: 'brumes', depart: [110, 260] }]);
console.log('CHAPITRE 2 OK');
