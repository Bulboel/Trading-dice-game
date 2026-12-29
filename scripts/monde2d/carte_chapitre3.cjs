// Chapitre 3 : le bureau et le chevet des jumeaux, la zone hors du temps, le labyrinthe des miroirs, le Colisée, le toit du palais ; retouches de Dassom (tableau de primes, nid, sortie vers le Colisée).
// node scripts/monde2d/carte_chapitre3.cjs   (à lancer APRÈS carte_dassom.cjs : il complète dassom.json sans rien effacer d'autre)
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..', '..', 'assets', 'monde2d', 'cartes'), ecrire = (id, c) => fs.writeFileSync(path.join(dir, id + '.json'), JSON.stringify(c));
const sp = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'assets', 'monde2d', 'sprites.json'))).pieces;
const dim = id => { const d = sp[id]; return [d.bw / 4 - 4, d.bh / 4 - 4] };
const recaler = require('./recaler.cjs');
const GROUPE = ['kala', 'bolduc', 'jhimm'], SORTIE = [150, 198, 234, 207];
// ---------------------------------------------------------------- intérieurs d'une image : bureau, chevet, zone hors du temps
const mk = (id, nom, quete, lim, solides, sorties, spawn = [192, 190]) => ecrire(id, { nom, titre: nom, sol: 'fond', fond: id, T: 20, largeur: 384, hauteur: 216, grille: [], spawn, porte: null, bumper: null, lim, solidesSup: solides, objets: [], quete, sorties, groupe: GROUPE });
// le bureau : deux bureaux et des bibliothèques contre le mur du fond ; le passage de droite mène au chevet
mk('bureau', 'Le bureau des jumeaux', 'Approche des bureaux.', [22, 168, 362, 206], [], [{ r: SORTIE, vers: 'salon', depart: [106, 156] }, { r: [356, 168, 384, 206], vers: 'chevet', depart: [44, 190] }]);
mk('chevet', 'Le chevet des nouveaux jumeaux', 'Ne réveille pas les enfants.', [22, 170, 362, 206], [], [{ r: [0, 168, 26, 206], vers: 'bureau', depart: [330, 190] }, { r: SORTIE, vers: 'bureau', depart: [330, 190] }]);
// la zone hors du temps : une plate-forme ronde, on ne marche que dessus
mk('hors-temps', 'Une zone hors du temps', 'Avance au centre de la plate-forme.', [108, 144, 276, 176], [], [{ r: [164, 170, 220, 177], vers: 'labyrinthe', depart: [400, 640] }], [192, 164]);
// ---------------------------------------------------------------- cartes à grille de roche
function carteRoche(id, o) {
  const T = 20, W = o.cols * T, H = o.rows * T, g = Array.from({ length: o.rows }, () => Array(o.cols).fill('f'));
  const rect = (c0, r0, c1, r1) => { for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (g[r]?.[c] !== undefined) g[r][c] = 'm' };
  o.sol(rect);
  const objets = [], solidesSup = [];
  const O = (i, x, y, opt) => objets.push(opt ? [i, Math.round(x), Math.round(y), opt] : [i, Math.round(x), Math.round(y)]);
  const S = (i, x, y, opt = {}) => O(i, x, y, { t: 'sol', n: 1, ...opt });
  o.decor(O, S, solidesSup);
  const carte = { nom: o.nom, titre: o.nom, T, sol: 'foret', roche: o.roche, faceW: o.faceW, largeur: W, hauteur: H, grille: g.map(r => r.join('')), chemins: [], groupe: GROUPE, spawn: o.spawn, porte: null, bumper: null,
    lim: [12, 20, W - 12, H - 2], solidesSup, objets, quete: o.quete, sorties: o.sorties };
  recaler(carte, o.exceptions || /^(porte|tonneau|loge|balust|banniere|cheminee|marches|statue|bassin|spectre|miroir|balance|cordes|dalle|pont|etendard|colonne|armes|barriere|canards|cristal-c|tableau|nid|tunnel)/);
  ecrire(id, carte); console.log(id.toUpperCase(), 'OK', objets.length, 'objets');
}
// ---- le labyrinthe des miroirs : couloirs de 3 cases, murs de 3 cases, lignes droites ; entrée au sud, salle des portes, salle des dalles, pont de verre, salle de la balance, porte de pierre
carteRoche('labyrinthe', { nom: 'Le labyrinthe des miroirs', roche: 'labyrinthe', faceW: 120, cols: 40, rows: 34, spawn: [400, 590], quete: 'Avance dans le labyrinthe, vers la salle des portes.',
  sol(rect) {
    rect(8, 27, 31, 30); rect(19, 31, 21, 33);          // l'entrée et son couloir vers le sud (hors du temps)
    rect(19, 21, 21, 26);                                 // couloir vers la salle des portes
    rect(6, 15, 28, 20);                                  // salle des quatre portes
    rect(6, 7, 8, 14);                                    // couloir de l'ouest
    rect(3, 3, 16, 9);                                    // salle des dalles
    rect(17, 5, 29, 7);                                   // couloir du nord, avec le pont de verre
    rect(30, 3, 38, 10);                                  // salle de la balance
    rect(33, 11, 35, 14); rect(32, 15, 38, 20);           // couloir de l'est, salle de la porte de pierre
  },
  decor(O, S, solides) {
    // entrée : une paire de cordes rangées contre le mur ouest
    O('cordes-a', 196, 588); O('cordes-b', 222, 592);
    // salle des portes : quatre portes dans le mur du nord, chacune sous son symbole ; un miroir sur pied et un reflet de soldat à l'ouest
    ['porte-soleil', 'porte-lune', 'porte-etoile', 'porte-goutte'].forEach((p, i) => O(p, 215 + i * 90, 300));
    O('miroir-pied', 556, 338); O('spectre-soldat', 140, 392, { al: .8, fl: 1 });
    // salle des dalles : trois dalles gravées au sol (cercle, triangle, carré), un miroir contre le mur du nord
    S('dalle-cercle', 150, 160); S('dalle-triangle', 215, 160); S('dalle-carre', 280, 160); O('miroir-pied', 316, 100);
    // pont de verre au-dessus de l'abîme : seul le tablier est praticable
    S('pont-verre', 520, 160, { n: 0 }); solides.push([466, 100, 574, 121], [466, 138, 574, 160]);
    // salle de la balance : la balance au centre, trois miroirs sur pied au nord, les reflets de deux disparus
    O('balance', 680, 184); O('miroir-pied', 620, 100); O('miroir-pied', 740, 100); O('spectre-jumeau', 700, 112, { al: .8, fl: 1 }); O('spectre-soldat-b', 622, 126, { al: .8, fl: 1 });
    // salle de la porte de pierre : la porte au fond, un soldat fantôme la garde
    O('porte-pierre', 752, 304); O('spectre-soldat-c', 690, 352, { al: .8, fl: 1 });
  },
  sorties: [{ r: [366, 668, 434, 680], vers: 'hors-temps', depart: [192, 164] }, { r: [738, 298, 768, 310], vers: 'colisee', depart: [300, 232] }] });
// ---- le Colisée : arène de sable, tribunes au nord ; grande porte vers les rues, loge d'honneur, râtelier d'armes, tonneaux de poudre, cercle de cristaux au centre (porte vers l'épreuve du rêve)
carteRoche('colisee', { nom: 'Le Colisée de Dassom', roche: 'colisee', faceW: 190, cols: 22, rows: 16, spawn: [220, 160], quete: 'Avance jusqu’au cercle de cristaux.',
  sol(rect) { rect(2, 6, 19, 12) },
  decor(O, S, solides) {
    O('porte-colisee', 220, 124); O('colonne-colisee', 162, 124); O('colonne-colisee', 278, 124);                          // la grande porte de bois entre deux colonnes
    O('loge-honneur', 352, 124); O('etendard-de', 302, 126); O('etendard-de', 404, 126);                                   // la loge d'honneur et ses deux étendards
    O('armes-colisee', 72, 124); O('tonneaux-pile', 124, 126); O('tonneau-poudre', 46, 134);                               // l'armurerie, contre les tribunes
    O('canards-colisee', 68, 206);                                                                                         // des canards supporters contre le mur ouest
    O('barriere-colisee', 120, 258); O('tonneaux-pile', 352, 258); O('tonneau-poudre', 318, 260);                          // contre le mur du sud : barrière à l'ouest, tonneaux de poudre à l'est
    [[0, 'rouge'], [1, 'jaune'], [2, 'vert'], [3, 'bleu'], [4, 'violet'], [5, 'blanc']].forEach(([i, c]) => { const a = -Math.PI / 2 + i * Math.PI / 3; O('cristal-c-' + c, 220 + Math.cos(a) * 44, 196 + Math.sin(a) * 28 + 10, { n: 1 }) });   // le cercle des six cristaux
  },
  sorties: [{ r: [186, 120, 254, 130], vers: 'dassom', depart: [76, 742] }, { r: [210, 190, 230, 210], vers: 'hors-temps', depart: [192, 164] }] });
// ---- le toit du palais : dalles crème et or, bassin d'or au centre gardé par quatre statues, porte de l'escalier, cheminée, bannières, balustrade au sud
carteRoche('toit', { nom: 'Le toit du palais', roche: 'toit', faceW: 120, cols: 24, rows: 17, spawn: [84, 132], quete: 'Rejoins le bassin, au centre du toit.',
  sol(rect) { rect(2, 4, 21, 14) },
  decor(O, S, solides) {
    O('porte-escalier-toit', 84, 84); O('cheminee-toit', 404, 84);                                           // la porte de l'escalier et la cheminée, adossées au mur du nord
    O('banniere-toit', 160, 84); O('banniere-toit', 340, 84);                                                 // deux bannières qui encadrent le bassin
    O('spectre-jumeau', 180, 200, { al: .8, fl: 1 }); O('spectre-jumelle', 320, 200, { al: .8, fl: 1 });                                   // les anciens jumeaux apparaissent de part et d'autre du bassin
    O('bassin-or', 250, 208); [[154, 156], [346, 156], [154, 232], [346, 232]].forEach(([x, y]) => O('statue-robe', x, y));   // le bassin du rituel et ses quatre statues
    for (let x = 62; x < 430; x += 58) O('balustrade-h', x + 29, 300);                                      // la balustrade qui ferme le toit au sud
    O('balustrade-v', 42, 300); O('balustrade-v', 440, 300);
  },
  sorties: [{ r: [68, 86, 100, 96], vers: 'salon', depart: [192, 160] }] });
// ---------------------------------------------------------------- Dassom : tableau de primes et nid devant le Griffon, sortie ouest vers le Colisée
{
  const f = path.join(dir, 'dassom.json'), c = JSON.parse(fs.readFileSync(f));
  if (!c.objets.some(o => o[0] === 'tableau-primes')) {
    c.objets = c.objets.filter(([id, x, y]) => !(id === 'buisson' && x === 262 && y === 274) && !(id === 'fleurs-jaunes' && x === 242 && y === 284) && !(id === 'jardiniere' && x === 424 && y === 288));
    c.objets.push(['tableau-primes', 258, 288], ['nid-oisillons', 428, 296]);   // le tableau près de la façade, le nid au pied de la tour de droite
    const g = c.grille.map(r => r.split('')); for (const r of [36, 37]) for (let col = 2; col <= 15; col++) g[r][col] = 'p'; c.grille = g.map(r => r.join(''));   // sentier droit vers l'ouest, au carrefour du panneau
    c.objets = c.objets.filter(([id, x, y, op]) => !(x < 112 && y > 696 && y < 784 && !/^(maison|taverne)/.test(id)));
    c.sorties.push({ r: [44, 722, 58, 758], vers: 'colisee', depart: [220, 150] });
    fs.writeFileSync(f, JSON.stringify(c)); console.log('DASSOM complétée');
  }
}
