// Chapitre 2 : les abords du palais (grande image + place prolongée), les brumes féeriques (prairie lavande, maison de Pachié, guilde, demeure de la reine des fées).
// node scripts/monde2d/carte_chapitre2.cjs
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..', '..', 'assets', 'monde2d', 'cartes'), ecrire = (id, c) => fs.writeFileSync(path.join(dir, id + '.json'), JSON.stringify(c));
let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const GROUPE = ['kala', 'bolduc', 'jhimm'];
// ---------------------------------------------------------------- abords du palais (une image de 384 x 560 : façade en haut, place, grand escalier au sud)
{
  const W = 384, H = 560, objets = []; const o = (id, x, y, opt) => objets.push(opt ? [id, x, y, opt] : [id, x, y]);
  for (const y of [200, 280, 360, 440]) { o('buisson', 26, y); o('buisson', 358, y, { f: 1 }); o(y % 160 ? 'fleurs-jaunes' : 'fleurs-rouges', 52, y + 6); o(y % 160 ? 'fleurs-rouges' : 'fleurs-jaunes', 332, y + 6); }
  o('banc', 96, 300); o('banc', 288, 300, { f: 1 }); o('banc', 96, 440); o('banc', 288, 440, { f: 1 });
  o('lampadaire', 120, 234, { a: 1 }); o('lampadaire', 264, 234, { a: 1 }); o('lampadaire', 120, 520, { a: 1 }); o('lampadaire', 264, 520, { a: 1 });
  ecrire('palais-abords', { nom: 'Les abords du palais', titre: 'Chapitre 2 : les abords du palais', sol: 'fond', fond: 'palais-abords', T: 20, largeur: W, hauteur: H, grille: [], groupe: GROUPE,
    spawn: [326, 324], porte: null, bumper: null, lim: [14, 130, W - 12, H - 4], quete: 'Franchis la grande porte du palais.',
    solidesSup: [[0, 0, 105, 168], [280, 0, 384, 168], [105, 0, 280, 126], [148, 478, 160, 560], [224, 478, 236, 560]], objets,
    sorties: [{ r: [150, 128, 235, 140], vers: 'conseil', depart: [192, 194] }, { r: [W - 8, 300, W, 380], vers: 'dassom', depart: [650, 360] }, { r: [162, H - 12, 222, H], vers: 'escalier', depart: [192, 190] }] });   // la grande porte (r: [150,128,235,138]) est à brancher sur la salle du palais
}
// ---------------------------------------------------------------- les brumes féeriques
{
  const T = 20, COLS = 44, ROWS = 54, W = COLS * T, H = ROWS * T, g = Array.from({ length: ROWS }, () => Array(COLS).fill('.'));
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (r < 2 || c < 2 || c > COLS - 3 || r > ROWS - 3) g[r][c] = 'f';
  for (let r = 46; r <= 49; r++) for (let c = COLS - 3; c < COLS; c++) g[r][c] = '.';   // ouverture à l'est : la sortie vers Dassom est sur le chemin
  const objets = [], o = (id, x, y, opt) => objets.push(opt ? [id, Math.round(x), Math.round(y), opt] : [id, Math.round(x), Math.round(y)]), flat = (id, x, y) => o(id, x, y, { t: 'sol', n: 1 });
  // sentiers droits, horizontaux ou verticaux (crème, jamais de dalles brunes)
  const chemins = [{ pts: [[880, 970], [560, 970], [560, 232]], l: 38 }, { pts: [[300, 450], [730, 450]], l: 30 }, { pts: [[180, 700], [560, 700]], l: 30 }, { pts: [[180, 920], [560, 920]], l: 30 },
    { pts: [[300, 450], [300, 410]], l: 26 }, { pts: [[730, 450], [730, 366]], l: 26 }, { pts: [[180, 700], [180, 648]], l: 24 }, { pts: [[180, 920], [180, 868]], l: 24 }];
  o('maison-pachie', 300, 400); o('tour-guilde', 730, 362); o('hobbit-vert', 180, 644); o('hobbit-rose', 180, 864); o('arbre-lumieres', 560, 226);
  o('fontaine-feerique', 440, 600); o('bouquet-feerique', 396, 640); o('bouquet-feerique', 486, 640);
  o('lanterne-liane', 520, 530); o('lanterne-liane', 600, 530); o('lanterne-liane', 520, 800); o('lanterne-liane', 600, 800); o('lanterne-liane', 370, 520); o('lanterne-liane', 250, 520);
  o('bouquet-feerique', 100, 560); o('bouquet-feerique', 90, 760); o('champi-violet', 270, 780); o('champi-bleus-feerie', 330, 640); o('champi-bleus-feerie', 120, 980);
  o('arbre-cristal', 780, 700); o('arbre-lumieres', 110, 470); o('arbre-cristal', 780, 880); o('champi-violet', 700, 560); o('bouquet-feerique', 660, 620); o('bouquet-feerique', 700, 800);
  o('champi-bleus-feerie', 420, 340); o('bouquet-feerique', 440, 260); o('champi-violet', 120, 280); o('bouquet-feerique', 700, 220); o('arbre-cristal', 820, 220);
  flat('anneau-champis', 360, 860); flat('anneau-champis', 690, 960 - 90); flat('pas-japonais', 640, 600); flat('pas-japonais', 470, 780); flat('brume-nuage', 260, 160); flat('brume-nuage', 780, 560); flat('brume-nuage', 150, 1030);
  for (let x = 30; x < W - 20; x += 36) { if (x > 800) continue; o(R() < .85 ? 'arbre-rond' : 'arbre-cristal', x + (R() - .5) * 10, 36 + R() * 6, { t: 'arbre', b: 1 }); if (x < 770 || x > 860) o('arbre-rond', x + 8, H - 20 + R() * 5, { t: 'arbre', b: 1 }) }
  for (let y = 70; y < H - 30; y += 36) { o('arbre-rond', 24 + R() * 6, y, { t: 'arbre', b: 1 }); if (y < 920 || y > 1020) o('arbre-rond', W - 26 - R() * 6, y, { t: 'arbre', b: 1 }) }
  const recaler = null; let al = 0; for (const [id, x, y, op] of objets) { if (op && (op.t === 'sol' || op.n || op.t === 'arbre')) continue; for (const { pts, l } of chemins) for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1]; if (x > Math.min(x0, x1) - l / 2 - 12 && x < Math.max(x0, x1) + l / 2 + 12 && y > Math.min(y0, y1) - 4 && y < Math.max(y0, y1) + 12 && !/^(maison|tour|hobbit|arbre-lum)/.test(id)) { console.log('SUR LE CHEMIN', id, x, y); al++ } } } console.log(al, 'alerte(s) brumes');
  ecrire('brumes', { nom: 'Les brumes féeriques', titre: 'Chapitre 2 : les brumes féeriques', sol: 'foret', herbe: 'lavande', terre: 'creme', T, largeur: W, hauteur: H, grille: g.map(r => r.join('')), chemins, groupe: GROUPE,
    spawn: [820, 970], porte: null, bumper: null, lim: [28, 60, W - 6, H - 28], quete: 'Cherche la maison de Pachié.', solidesSup: [], objets,
    sorties: [{ r: [W - 12, 940, W, 1000], vers: 'dassom', depart: [70, 360] }, { r: [712, 338, 748, 358], vers: 'guilde', depart: [192, 190] }, { r: [540, 226, 580, 242], vers: 'reine-fees', depart: [192, 190] }] });   // porte de la maison de Pachié : à brancher
}
// ---------------------------------------------------------------- intérieurs
const mk = (id, nom, quete, lim, solides, sorties) => ecrire(id, { nom, titre: nom, sol: 'fond', fond: id, T: 20, largeur: 384, hauteur: 216, grille: [], spawn: [192, 190], porte: null, bumper: null, lim, solidesSup: solides, objets: [], quete, sorties, groupe: GROUPE });
mk('guilde', 'La guilde des mages', 'Regarde autour de toi.', [40, 156, 344, 206], [[0, 0, 56, 216], [328, 0, 384, 216], [122, 112, 262, 152]], [{ r: [150, 198, 234, 207], vers: 'brumes', depart: [730, 376] }]);
mk('reine-fees', 'La demeure de la reine des fées', 'Approche du trône.', [40, 168, 344, 206], [[0, 0, 70, 216], [314, 0, 384, 216], [118, 120, 266, 166]], [{ r: [150, 198, 234, 207], vers: 'brumes', depart: [560, 250] }]);
console.log('CHAPITRE 2 OK');
