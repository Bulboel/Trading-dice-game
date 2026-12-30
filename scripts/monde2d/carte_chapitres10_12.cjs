// Chapitres 10 à 12 : temple de Forfalla, égouts de Forfalla (entrée, salle du levier, carrefour, couloir inondé, salle des lamies, leviers, dalles, porte d'Égide),
// temple d'Égide, chemin du retour, sortie des égouts (nuit), seuil de guérison.   node scripts/monde2d/carte_chapitres10_12.cjs   (après lancer_ch10_12.py)
// Tableau d'après la narration : /mnt/project-files/monde2d-histoire/tableau-chapitres-10-12.md
// Règles de Jo : chemins droits, une famille de teintes (pierre grise verdie), objets adossés aux murs ou en petites scènes, rien au milieu d'un passage.
const fs = require('fs'), path = require('path'), A = require('./aide_cartes.cjs');
const O = (objets, id, x, y, opt) => objets.push(opt ? [id, Math.round(x), Math.round(y), opt] : [id, Math.round(x), Math.round(y)]);
const existe = id => fs.existsSync(path.join(__dirname, '..', '..', 'assets', 'monde2d', 'cartes', id + '.json'));
const GROUPE = ['jhimm-brun', 'bolduc', 'grimgors'];
// un égout : tout est mur 'f' sauf ce qu'on creuse ('m' sol, 'e' eau verte). Les parois montrent leur face sous chaque bord nord de salle.
const egout = (id, nom, G, objets, extra) => A.ecrire(id, { nom, titre: nom, T: 20, sol: 'foret', roche: 'egout', eauSol: 'egout', bergeEau: [64, 82, 60], faceW: 272, bord: [58, 72, 58], largeur: G.W, hauteur: G.H, grille: G.g.map(r => r.join('')),
  groupe: GROUPE, porte: null, bumper: null, solidesSup: [], objets, voile: { c: 'rgba(10,46,34,.16)' }, ...extra });
const sol = (G, c0, r0, c1, r1) => G.rect(c0, r0, c1, r1, 'm'), eau = (G, c0, r0, c1, r1) => G.rect(c0, r0, c1, r1, 'e');
const lanterne = (o, x, y) => O(o, 'lanterne-mine', x, y, { n: 1 });
const faits = [];
// ------------------------------------------------------------------ Forfalla : le temple (image) ; on y entre par la rue (lien dans histoire.json)
A.ecrire('forfalla-temple', { nom: 'Le temple de Forfalla', titre: 'Le temple de Forfalla', sol: 'fond', fond: 'temple-forfalla', T: 20, largeur: 384, hauteur: 216, grille: [], spawn: [192, 200], porte: null, bumper: null,
  lim: [56, 154, 328, 208], groupe: ['jhimm-brun'], solidesSup: [[0, 100, 66, 216], [318, 100, 384, 216], [150, 96, 236, 150]], objets: [], quete: 'Un temple ouvert à tous les fidèles : avance vers l’autel.',
  sorties: [{ r: [150, 206, 234, 216], vers: 'forfalla', depart: [92, 280], nom: 'La rue de Forfalla' }] });
// ------------------------------------------------------------------ 10.7 Les égouts, première galerie : entrée par l'échelle, une salle avec deux bassins sous des tuyaux, Lala attend au fond
{
  const G = A.grille(16, 30, 'f'), o = [];
  sol(G, 4, 22, 11, 29); sol(G, 6, 15, 9, 21); sol(G, 3, 8, 12, 14); sol(G, 6, 0, 9, 7); eau(G, 3, 10, 4, 13); eau(G, 11, 10, 12, 13);
  O(o, 'eg-tuyau', 68, 164); O(o, 'eg-tuyau', 252, 164); lanterne(o, 128, 160); lanterne(o, 196, 160);
  O(o, 'eg-echelle', 94, 446); O(o, 'tonneau', 224, 556); O(o, 'caisse', 196, 562);
  egout('ch10-egouts-entree', 'Les égouts de Forfalla', G, o, { spawn: [160, 570], lim: [12, 20, G.W - 12, G.H - 8], quete: 'Les égouts : avance, et reste derrière Krak et Krek.',
    sorties: [{ r: [120, 0, 200, 22], vers: 'ch10-egouts-lamies', depart: [160, 520], nom: 'La salle du levier' }, { r: [120, 578, 200, 596], vers: 'forfalla-hors-murs', depart: [132, 392], nom: 'Hors les murs de Forfalla' }] });
  A.controle('ch10-egouts-entree', G, o);
}
// ------------------------------------------------------------------ 10.8 La salle du levier : l'eau va monter ; levier au mur nord, deux bassins, chemin droit au milieu
{
  const G = A.grille(18, 28, 'f'), o = [];
  sol(G, 7, 19, 10, 27); sol(G, 3, 7, 14, 18); sol(G, 11, 0, 13, 6); eau(G, 3, 9, 5, 15); eau(G, 12, 9, 14, 15);
  O(o, 'eg-levier', 130, 146); O(o, 'eg-tuyau', 66, 148); O(o, 'eg-tuyau', 300, 148); lanterne(o, 186, 144); O(o, 'eg-echelle', 218, 146);
  egout('ch10-egouts-lamies', 'Les égouts : la salle du levier', G, o, { spawn: [180, 530], lim: [12, 20, G.W - 12, G.H - 8], quete: 'Lala n’est pas seule : approche-toi du levier.',
    sorties: [{ r: [140, 538, 220, 556], vers: 'ch10-egouts-entree', depart: [160, 40], nom: 'L’entrée des égouts' }, { r: [222, 0, 262, 22], vers: 'ch11-egouts-gauche', depart: [140, 400], nom: 'Le carrefour' }] });
  A.controle('ch10-egouts-lamies', G, o);
}
// ------------------------------------------------------------------ 11.1 Le carrefour : « toujours à gauche » ; la galerie de droite est éboulée, le mur d'en face est plein
{
  const G = A.grille(14, 22, 'f'), o = [];
  sol(G, 5, 13, 8, 21); sol(G, 2, 7, 10, 12); sol(G, 2, 0, 4, 6);
  O(o, 'tas-pierres', 196, 212); O(o, 'poutres-cassees', 190, 244); O(o, 'eg-tuyau', 150, 148); O(o, 'eg-grille', 150, 360, { t: 'sol', n: 1 }); lanterne(o, 96, 144); lanterne(o, 192, 144);
  O(o, 'tonneaux-pile', 62, 238); O(o, 'sac-voyage', 92, 246);
  egout('ch11-egouts-gauche', 'Les égouts : le carrefour', G, o, { spawn: [140, 410], lim: [12, 12, G.W - 12, G.H - 8], quete: 'Toujours à gauche : suis Krek et Krak.',
    sorties: [{ r: [40, 0, 80, 20], vers: 'ch11-couloir-inonde', depart: [160, 600], nom: 'Le couloir (à gauche)' }, { r: [100, 422, 180, 440], vers: 'ch10-egouts-lamies', depart: [240, 40], nom: 'La salle du levier' }] });
  A.controle('ch11-egouts-gauche', G, o);
}
// ------------------------------------------------------------------ 11.2 Le couloir inondé : l'eau monte des deux côtés, le mécanisme est au mur du fond
{
  const G = A.grille(16, 32, 'f'), o = [];
  sol(G, 6, 24, 9, 31); sol(G, 3, 10, 12, 23); sol(G, 10, 0, 12, 9); eau(G, 3, 12, 4, 22); eau(G, 5, 14, 5, 20); eau(G, 11, 12, 12, 22); eau(G, 10, 14, 10, 20);
  O(o, 'eg-levier', 96, 206); O(o, 'eg-tuyau', 164, 208); lanterne(o, 138, 202); lanterne(o, 206, 202);
  egout('ch11-couloir-inonde', 'Le couloir inondé', G, o, { spawn: [160, 600], lim: [12, 12, G.W - 12, G.H - 8], quete: 'Les portes se sont refermées et l’eau monte : trouve le mécanisme.',
    sorties: [{ r: [120, 616, 200, 634], vers: 'ch11-egouts-gauche', depart: [60, 30], nom: 'Le carrefour' }, { r: [208, 0, 248, 22], vers: 'ch11-salle-lamies', depart: [220, 560], nom: 'La salle des lamies' }] });
  A.controle('ch11-couloir-inonde', G, o);
}
// ------------------------------------------------------------------ 11.3 et 11.4 La salle des lamies : grande salle, deux bassins sous des tuyaux ; l'arc des sept lamies au nord
{
  const G = A.grille(22, 30, 'f'), o = [];
  sol(G, 9, 25, 12, 29); sol(G, 3, 9, 18, 24); sol(G, 9, 0, 12, 8); eau(G, 3, 13, 5, 22); eau(G, 16, 13, 18, 22); eau(G, 6, 15, 6, 20); eau(G, 15, 15, 15, 20);
  O(o, 'eg-tuyau', 70, 188); O(o, 'eg-tuyau', 370, 188); lanterne(o, 140, 184); lanterne(o, 300, 184); O(o, 'eg-echelle', 330, 186); O(o, 'tonneau', 92, 464); O(o, 'caisse', 62, 470);
  egout('ch11-salle-lamies', 'La salle des lamies', G, o, { spawn: [220, 570], lim: [12, 12, G.W - 12, G.H - 8], quete: 'Sept lamies : certaines sont des illusions.',
    sorties: [{ r: [180, 578, 260, 596], vers: 'ch11-couloir-inonde', depart: [160, 40], nom: 'Le couloir inondé' }, { r: [180, 0, 260, 22], vers: 'ch11-levier', depart: [160, 490], nom: 'Les profondeurs' }] });
  A.controle('ch11-salle-lamies', G, o);
}
// ------------------------------------------------------------------ 11.5 Les profondeurs : les deux leviers (l'un d'eux est un mimique)
{
  const G = A.grille(16, 26, 'f'), o = [];
  sol(G, 6, 19, 9, 25); sol(G, 3, 8, 12, 18); sol(G, 6, 0, 9, 7); eau(G, 3, 12, 4, 17);
  O(o, 'eg-levier', 90, 166); O(o, 'eg-levier', 236, 166); lanterne(o, 160, 162); O(o, 'eg-grille', 218, 360, { t: 'sol', n: 1 });
  egout('ch11-levier', 'Les profondeurs : les leviers', G, o, { spawn: [160, 490], lim: [12, 12, G.W - 12, G.H - 8], quete: 'Un levier, puis celui du fond : méfie-toi.',
    sorties: [{ r: [120, 500, 200, 518], vers: 'ch11-salle-lamies', depart: [220, 40], nom: 'La salle des lamies' }, { r: [124, 0, 196, 22], vers: 'ch11-salle-dalles', depart: [140, 530], nom: 'La salle des dalles' }] });
  A.controle('ch11-levier', G, o);
}
// ------------------------------------------------------------------ 11.7 La salle des dalles : un chemin de dalles propres au milieu, des dalles sales piégées (pointes) de chaque côté
{
  const G = A.grille(14, 28, 'f'), o = [];
  sol(G, 6, 22, 9, 27); sol(G, 4, 7, 9 + 2, 21); sol(G, 6, 0, 9, 6);
  for (let y = 190; y <= 420; y += 27) { O(o, 'eg-pointes', 100, y); O(o, 'eg-pointes', 220, y) }
  lanterne(o, 140, 134); lanterne(o, 180, 134);
  egout('ch11-salle-dalles', 'La salle des dalles', G, o, { spawn: [140, 530], lim: [12, 12, G.W - 12, G.H - 8], quete: 'Les dalles sales sont piégées : marche sur les propres.',
    sorties: [{ r: [124, 540, 196, 558], vers: 'ch11-levier', depart: [160, 40], nom: 'Les leviers' }, { r: [124, 0, 196, 22], vers: 'ch11-porte-egide', depart: [160, 440], nom: 'La porte d’Égide' }] });
  A.controle('ch11-salle-dalles', G, o);
}
// ------------------------------------------------------------------ 11.8 La porte d'Égide : une immense porte magique au fond du palier ; à gauche, le chemin du retour
{
  const G = A.grille(16, 24, 'f'), o = [];
  sol(G, 6, 17, 9, 23); sol(G, 5, 8, 10, 16); sol(G, 0, 10, 4, 13);
  O(o, 'eg-porte-egide', 160, 166); O(o, 'eg-statue-g', 112, 168); O(o, 'eg-statue-d', 208, 168);
  O(o, 'squelette-assis', 208, 252); O(o, 'sac-voyage', 190, 258); O(o, 'tonneaux-pile', 112, 306);
  egout('ch11-porte-egide', 'La porte d’Égide', G, o, { spawn: [160, 450], lim: [4, 12, G.W - 12, G.H - 8], quete: 'Une immense porte magique : approche-toi, ensemble.', voile: { c: 'rgba(40,40,10,.12)' },
    sorties: [{ r: [120, 458, 200, 472], vers: 'ch11-salle-dalles', depart: [160, 40], nom: 'La salle des dalles' }, { r: [138, 158, 184, 172], vers: 'temple-egide', depart: [192, 192], nom: 'Le temple d’Égide' }, { r: [0, 204, 12, 266], vers: 'ch12-egouts-retour', depart: [160, 440], nom: 'La sortie des égouts' }] });
  A.controle('ch11-porte-egide', G, o);
}
// ------------------------------------------------------------------ 11.9 Le temple d'Égide : une image, le colosse de pierre sur son trône
A.ecrire('temple-egide', { nom: 'Le temple d’Égide', titre: 'Le temple d’Égide', sol: 'fond', fond: 'temple-egide', T: 20, largeur: 384, hauteur: 216, grille: [], spawn: [192, 190], porte: null, bumper: null,
  lim: [30, 184, 354, 208], groupe: GROUPE, solidesSup: [[0, 100, 26, 216], [358, 100, 384, 216], [120, 90, 264, 178]], objets: [], quete: 'Une immense salle à l’effigie d’Égide : avance.',
  sorties: [{ r: [172, 206, 212, 216], vers: 'ch11-porte-egide', depart: [160, 200], nom: 'La porte d’Égide' }] });
// ------------------------------------------------------------------ 12.2 Le chemin du retour : deux statues de gladiateurs gardent le couloir, la porte de brindilles ferme la sortie
{
  const G = A.grille(16, 24, 'f'), o = [];
  sol(G, 6, 17, 9, 23); sol(G, 5, 9, 10, 16); sol(G, 6, 3, 9, 8);
  O(o, 'eg-statue-g', 112, 350); O(o, 'eg-statue-d', 208, 350); lanterne(o, 160, 346);
  O(o, 'squelette-allonge', 112, 262); O(o, 'sacoche', 128, 268); O(o, 'tas-pierres', 208, 232); O(o, 'poutres-cassees', 204, 262);
  O(o, 'hy-porte-brindilles', 160, 70); lanterne(o, 112, 64); lanterne(o, 208, 64);
  egout('ch12-egouts-retour', 'Le chemin du retour', G, o, { spawn: [160, 440], lim: [12, 24, G.W - 12, G.H - 8], quete: 'Cours vers la sortie : Dassom a besoin de vous.',
    sorties: [{ r: [120, 454, 200, 472], vers: 'ch11-porte-egide', depart: [40, 236], nom: 'Le temple d’Égide' }, { r: [140, 72, 180, 86], vers: 'forfalla-hors-murs', depart: [200, 190], nom: 'La sortie des égouts' }] });
  A.controle('ch12-egouts-retour', G, o);
}
// ------------------------------------------------------------------ 10.7 et 12.3 Hors les murs de Forfalla (neige, soir) : l'arche des égouts au pied d'un talus de rochers, la grille de l'entrée, Yoris attend dans la clairière
{
  const G = A.grille(20, 26, 'f'), R = A.rng(123), o = [];
  G.ell(10, 13, 6.4, 6.6, '.'); G.rect(8, 18, 11, 25, 't');
  O(o, 'hy-arche-ouverte', 200, 150); O(o, 'ne-rocher', 138, 154); O(o, 'ne-rocher', 266, 156); O(o, 'roche-bleue-grosse', 84, 190); O(o, 'ne-rocher', 322, 198); O(o, 'tas-pierres', 242, 166, { n: 1 });
  O(o, 'porte-etoile', 300, 306); O(o, 'ne-buisson', 84, 296); O(o, 'ne-congere', 104, 370, { n: 1 });
  O(o, 'eg-grille', 124, 336, { t: 'sol', n: 1 });
  A.arbres(G, o, R, [['ne-sapin', 6], ['ne-sapin-petit', 4]]);
  A.ecrire('forfalla-hors-murs', { nom: 'La sortie des égouts', titre: 'La sortie des égouts', T: 20, sol: 'foret', herbe: 'neige', terre: 'neige_chemin', bord: [232, 224, 208], particules: 'neige', largeur: G.W, hauteur: G.H, grille: G.g.map(r => r.join('')), groupe: GROUPE, porte: null, bumper: null, solidesSup: [], objets: o,
    spawn: [200, 190], lim: [12, 20, G.W - 12, G.H - 8], quete: 'Hors les murs : l’entrée des égouts est au pied du talus.', voile: { c: 'rgb(150,155,210)', mode: 'multiply' },
    sorties: [{ r: [182, 152, 218, 166], vers: 'ch12-egouts-retour', depart: [160, 110], nom: 'La sortie des égouts' }, { r: [104, 340, 144, 354], vers: 'ch10-egouts-entree', depart: [160, 560], nom: 'Les égouts de Forfalla' }, { r: [278, 312, 322, 328], vers: 'conseil', depart: [192, 190], nom: 'Le portail des jumeaux : Dassom' }, { r: [160, 500, 240, 520], vers: 'ch9-route-forfalla', depart: [396, 330], nom: 'La route de Forfalla' }] });
  A.controle('forfalla-hors-murs', G, o);
}
// ------------------------------------------------------------------ 12.4 Le seuil de guérison (image) : l'arche lumineuse au fond, qui remet d'aplomb quiconque la traverse
A.ecrire('seuil-guerison', { nom: 'Le seuil de guérison', titre: 'Le seuil de guérison', sol: 'fond', fond: 'seuil-guerison', T: 20, largeur: 384, hauteur: 216, grille: [], spawn: [192, 200], porte: null, bumper: null,
  lim: [14, 166, 370, 208], groupe: ['kala', 'bolduc', 'grimgors'], solidesSup: [[0, 60, 56, 166], [328, 60, 384, 166], [52, 134, 92, 166], [292, 134, 332, 166]], objets: [], quete: 'Franchis le seuil magique : il remet d’aplomb.',
  sorties: [{ r: [150, 206, 234, 216], vers: 'conseil', depart: [40, 190], nom: 'La salle du conseil' }, { r: [366, 170, 384, 206], vers: 'chevet', depart: [192, 190], nom: 'Le chevet des nouveaux jumeaux' }] });
// ------------------------------------------------------------------ 10.3 La ruelle des bas-quartiers (Forfalla) : pavés sombres, hôtels serrés, un rat guide jusqu'aux égouts condamnés
{
  const G = A.grille(16, 28, 'f'), R = A.rng(103), o = [];
  G.rect(1, 3, 14, 26, '.'); G.rect(6, 3, 9, 27, 't'); G.rect(4, 22, 11, 23, 't');
  O(o, 'fo-hotel-b', 58, 250); O(o, 'fo-hotel-a', 246, 250); O(o, 'fo-tente-a', 56, 430); O(o, 'fo-etal', 252, 430);
  O(o, 'fo-lampadaire', 112, 330); O(o, 'fo-lampadaire', 208, 330); O(o, 'fo-sacs', 66, 350, { n: 1 }); O(o, 'tonneau', 242, 356); O(o, 'caisse', 262, 362);
  O(o, 'tonneaux-pile', 70, 500); O(o, 'brouette', 236, 508);
  A.arbres(G, o, R, [['arbre-rond-sombre', 6], ['sapin-sombre', 4]]);
  A.ecrire('forfalla-bas-quartiers', { nom: 'Les bas-quartiers', titre: 'Les bas-quartiers', T: 20, sol: 'foret', herbe: 'paves_taudis', terre: 'paves_taudis', bord: [64, 70, 60], largeur: G.W, hauteur: G.H, grille: G.g.map(r => r.join('')), groupe: ['kala', 'grimgors', 'jhimm-brun'], porte: null, bumper: null, solidesSup: [], objets: o,
    spawn: [160, 530], lim: [12, 20, G.W - 12, G.H - 4], quete: 'Les bas-quartiers : le rat connaît les entrées des égouts.', voile: { c: 'rgb(138,146,178)', mode: 'multiply' },
    sorties: [{ r: [120, 536, 200, G.H], vers: 'forfalla', depart: [470, 680], nom: 'Forfalla' }] });
  A.controle('forfalla-bas-quartiers', G, o);
}
// ------------------------------------------------------------------ 10.3 La chambre de Grimgors (image de Jo) : à l'étage de l'auberge de Forfalla
A.ecrire('forfalla-chambre-grimgors', { nom: 'La chambre de Grimgors', titre: 'La chambre de Grimgors', sol: 'fond', fond: 'chambre-grimgors', T: 20, largeur: 384, hauteur: 216, grille: [], spawn: [192, 190], porte: null, bumper: null,
  lim: [14, 148, 370, 207], solidesSup: [[0, 0, 384, 134]], objets: [], quete: 'Tout le monde est réuni dans la chambre de Grimgors.', groupe: ['kala', 'grimgors', 'jhimm-brun'],
  sorties: [{ r: [150, 206, 234, 216], vers: 'forfalla-taverne', depart: [330, 190], nom: 'L’auberge de Forfalla' }] });
console.log('CHAPITRES 10 A 12 : CARTES OK');
