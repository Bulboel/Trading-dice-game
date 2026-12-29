// Chapitre 9 : la route de Forfalla, la ville de Forfalla (réutilisée aux chapitres 10 à 12), la boutique de Griselda, la taverne.
// node scripts/monde2d/carte_chapitre9.cjs   (après lancer_ch8_9.py et carte_chapitre8.cjs). Tableau : monde2d-histoire/tableau-chapitres-8-9.md
const A = require('./aide_cartes.cjs');
const O = (objets, id, x, y, opt) => objets.push(opt ? [id, Math.round(x), Math.round(y), opt] : [id, Math.round(x), Math.round(y)]);
const base = (nom, G, objets, extra) => ({ nom, titre: nom, T: 20, sol: 'foret', largeur: G.W, hauteur: G.H, grille: G.g.map(r => r.join('')), groupe: ['kala', 'jhimm', 'grimgors'], porte: null, bumper: null, solidesSup: [], objets, ...extra });
const NEIGE = { herbe: 'neige', terre: 'neige_chemin', bord: [232, 224, 208], particules: 'neige' };
const SAPINS = [['ne-sapin', 6], ['ne-sapin-petit', 4]];

// ------------------------------------------------------------ 9.4 La route de Forfalla : depuis Mirrhol (ouest) tout droit, puis un coude vers le nord ; une clairière où dansent quatre lumières
{
  const G = A.grille(36, 30), R = A.rng(94), objets = [];
  G.rect(0, 25, 16, 27, 't'); G.rect(14, 0, 16, 27, 't'); G.rect(10, 13, 20, 18, '.');
  O(objets, 'ne-rocher', 200, 430); O(objets, 'ne-buisson', 232, 444); O(objets, 'ne-congere', 392, 300, { n: 1 }); O(objets, 'ne-arbre-mort', 90, 440); O(objets, 'ne-bois', 396, 520);
  O(objets, 'ne-rocher', 400, 90); O(objets, 'ne-congere', 230, 170, { n: 1 });
  A.arbres(G, objets, R, SAPINS);
  A.ecrire('ch9-route-forfalla', base('La route de Forfalla', G, objets, { ...NEIGE, spawn: [30, 530], lim: [12, 20, G.W - 12, G.H - 4], quete: 'Suis la route de neige vers Forfalla.',
    sorties: [{ r: [0, 500, 16, 560], vers: 'mirrhol', depart: [450, 560], nom: 'Mirrhol' }, { r: [280, 0, 340, 24], vers: 'forfalla', depart: [280, 760], nom: 'Forfalla' }] }));
  A.controle('ch9-route-forfalla', G, objets);
}
// ------------------------------------------------------------ 9.5 à 9.8 Forfalla : ville ouverte (pas de remparts), cathédrale au nord, grande rue vers le sud où campent les soldats de Lunargent
{
  const G = A.grille(28, 40), R = A.rng(95), objets = [];
  G.rect(2, 2, 25, 37, '.'); G.rect(11, 13, 16, 39, 't'); G.rect(6, 13, 21, 18, 't');
  G.rect(7, 14, 9, 16, '.'); G.rect(19, 14, 21, 16, '.');                       // deux îlots de pelouse sous la fontaine et la statue
  G.rect(5, 22, 10, 23, 't'); G.rect(5, 30, 10, 31, 't'); G.rect(17, 22, 22, 23, 't'); G.rect(17, 30, 22, 31, 't');   // parvis devant chaque porte
  O(objets, 'fo-cathedrale', 280, 250); O(objets, 'fo-chapelle', 92, 250);
  O(objets, 'fo-fontaine', 170, 330); O(objets, 'fo-statue', 410, 330);
  O(objets, 'fo-boutique', 140, 440); O(objets, 'fo-taverne', 140, 600);        // côté ouest : la boutique de Griselda, puis la taverne
  O(objets, 'fo-hotel-a', 410, 440); O(objets, 'fo-poste', 430, 600);            // côté est : un hôtel, le poste de garde
  O(objets, 'fo-panneau', 210, 436, { n: 1 });
  for (const y of [400, 520, 680]) { O(objets, 'fo-lampadaire', 212, y); O(objets, 'fo-lampadaire', 348, y) }
  O(objets, 'fo-tente-a', 100, 706); O(objets, 'fo-tente-b', 460, 706); O(objets, 'fo-banniere', 208, 744); O(objets, 'fo-banniere', 352, 744);
  O(objets, 'fo-ratelier', 150, 760); O(objets, 'fo-sacs', 420, 764, { n: 1 });
  A.arbres(G, objets, R, [['arbre-rond', 6], ['sapin', 4]]);
  A.ecrire('forfalla', base('Forfalla', G, objets, { herbe: 'herbe', terre: 'paves_forfalla', spawn: [280, 760], lim: [12, 20, G.W - 12, G.H - 4], quete: 'Forfalla : la grande rue, la place et la cathédrale.',
    sorties: [{ r: [240, 776, 320, G.H], vers: 'ch9-route-forfalla', depart: [310, 40], nom: 'La route de Mirrhol' },
      { r: [124, 444, 156, 462], vers: 'forfalla-boutique', depart: [192, 200], nom: 'La boutique de Griselda' }, { r: [124, 604, 156, 622], vers: 'forfalla-taverne', depart: [192, 200], nom: 'La taverne' }] }));
  A.controle('forfalla', G, objets);
}
// ------------------------------------------------------------ 9.6 La boutique de Griselda (fond d'une image) : comptoir au fond, étagères, portants
{
  A.ecrire('forfalla-boutique', { nom: 'La boutique de Griselda', titre: 'La boutique de Griselda', sol: 'fond', fond: 'boutique-griselda', T: 20, largeur: 384, hauteur: 216, grille: [], spawn: [192, 202], porte: null, bumper: null, lim: [12, 168, 372, 208], groupe: ['kala', 'jhimm', 'grimgors'],
    solidesSup: [[0, 60, 384, 166]], objets: [], quete: 'Approche-toi du comptoir.', sorties: [{ r: [150, 205, 234, 216], vers: 'forfalla', depart: [140, 480], nom: 'Forfalla' }] });
  console.log('FORFALLA-BOUTIQUE OK');
}
// ------------------------------------------------------------ 9.7 La taverne de Forfalla (même salle que l'auberge de Mirrhol)
{
  A.ecrire('forfalla-taverne', { nom: 'La taverne de Forfalla', titre: 'La taverne de Forfalla', sol: 'fond', fond: 'auberge', T: 20, largeur: 384, hauteur: 216, grille: [], spawn: [192, 200], porte: null, bumper: null, lim: [12, 152, 372, 208], groupe: ['kala', 'jhimm', 'grimgors'],
    solidesSup: [[0, 100, 40, 180], [40, 100, 92, 164], [92, 100, 140, 150], [298, 100, 384, 166]], objets: [], quete: 'Un repas, des gardes de Lunargent : approche-toi.',
    sorties: [{ r: [150, 205, 234, 216], vers: 'forfalla', depart: [140, 640], nom: 'Forfalla' }] });
  console.log('FORFALLA-TAVERNE OK');
}
