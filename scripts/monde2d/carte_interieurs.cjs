// Intérieurs d'une seule image (cabane du fermier, mine, grotte des jumeaux, temple, salle de rituel) : chargés seuls, sol de marche et collisions.
// node scripts/monde2d/carte_interieurs.cjs
const fs = require('fs'), path = require('path');
const W = 384, H = 216, dir = path.join(__dirname, '..', '..', 'assets', 'monde2d', 'cartes');
const SORTIE = [150, 198, 234, 207];   // seuil au bas de l'image
const mk = (id, nom, quete, groupe, lim, solides, sorties, spawn = [192, 190]) => fs.writeFileSync(path.join(dir, id + '.json'), JSON.stringify({
  nom, titre: nom, sol: 'fond', fond: id, T: 20, largeur: W, hauteur: H, grille: [], spawn, porte: null, bumper: null, lim, solidesSup: solides, objets: [], quete, sorties, groupe }));
// la cabane du fermier : lit, table et tabouret contre le mur du fond
mk('cabane-fermier', 'La cabane du vieux fermier', 'Regarde autour de toi.', ['kala', 'bolduc', 'jhimm'], [12, 130, 372, 204], [[18, 60, 188, 126], [200, 66, 274, 124], [274, 86, 310, 124]],
  [{ r: SORTIE, vers: 'bois-tendre', depart: [340, 268] }]);
// la mine : éboulis au fond (le cadre brisé laisse un passage), piliers de bois sur les côtés
mk('mine', 'La mine de Berdésa', 'Cherche les mineurs derrière l’éboulis.', ['bolduc', 'grimgors', 'jhimm'], [34, 152, 350, 204], [[0, 140, 70, 176], [314, 140, 384, 176], [140, 120, 168, 150], [224, 120, 252, 150]],
  [{ r: SORTIE, vers: 'mine-galeries', depart: [510, 168] }, { r: [166, 132, 226, 156], vers: 'grotte-galeries', depart: [180, 790] }]);
// la grotte des jumeaux : le passage lumineux du fond mène au temple
mk('grotte', 'La grotte des jumeaux', 'Avance vers la lumière, au fond de la grotte.', ['kala', 'bolduc', 'jordan'], [24, 158, 360, 204], [[0, 140, 80, 178], [304, 140, 384, 178]],
  [{ r: [170, 152, 214, 164], vers: 'temple', depart: [192, 190] }, { r: SORTIE, vers: 'grotte-galeries', depart: [610, 160] }]);
// le temple : deux statues gardent le portail de flammes et de glace
mk('temple', 'Le temple des jumeaux', 'Franchis le portail du feu et de la glace.', ['kala', 'bolduc', 'jhimm'], [22, 184, 362, 204], [[70, 140, 140, 186], [244, 140, 314, 186], [0, 120, 40, 186], [344, 120, 384, 186]],
  [{ r: [172, 178, 214, 190], vers: 'rituel', depart: [192, 190] }, { r: SORTIE, vers: 'grotte', depart: [192, 168] }]);
// la salle de rituel : l'autel au fond, le cercle de runes au sol
mk('rituel', 'La salle de rituel', 'Approche de l’autel.', ['kala', 'bolduc', 'jhimm'], [40, 144, 344, 204], [[0, 120, 60, 216], [324, 120, 384, 216], [140, 112, 250, 144]],
  [{ r: SORTIE, vers: 'temple', depart: [192, 188] }]);
// le grand escalier : écran de descente vers les myconides (on monte l'escalier à l'écran pour arriver en bas)
mk('escalier', 'Le grand escalier', 'Descends vers la lueur verte.', ['kala', 'bolduc', 'jhimm'], [168, 112, 216, 204], [[0, 0, 160, 216], [224, 0, 384, 216]],
  [{ r: [168, 108, 216, 122], vers: 'myconides', depart: [460, 790] }, { r: SORTIE, vers: 'facade-palais', depart: [40, 190] }], [192, 190]);
// --- Chapitre II : le palais de Dassom (fonds fournis par Jo, scripts/monde2d/palais_fonds.py)
// façade : le grand portail mène à la salle du conseil ; le bas de la place redescend vers Dassom ; le côté gauche est provisoirement l'accès à l'escalier des myconides
mk('facade-palais', 'Le palais de Dassom', 'Entre par le grand portail.', ['kala', 'jhimm', 'grimgors'], [14, 172, 370, 206], [],
  [{ r: [150, 166, 236, 178], vers: 'conseil', depart: [192, 194] }, { r: SORTIE, vers: 'dassom', depart: [360, 360] }, { r: [0, 172, 14, 206], vers: 'escalier', depart: [192, 190] }]);
// salle du conseil : l'estrade et les trônes au fond ; le passage de droite mène au salon
mk('conseil', 'La salle du conseil', 'Avance devant le conseil.', ['kala', 'jhimm', 'bolduc'], [14, 172, 366, 206], [],
  [{ r: SORTIE, vers: 'facade-palais', depart: [192, 182] }, { r: [366, 172, 384, 206], vers: 'salon', depart: [40, 190] }]);
// salon : deux grandes portes, à gauche la chambre d'invités, à droite la salle à manger
mk('salon', 'Le salon du palais', 'Choisis une porte.', ['kala', 'bolduc', 'jhimm'], [14, 142, 370, 206], [[0, 100, 40, 160], [344, 100, 384, 160]],
  [{ r: [46, 128, 92, 146], vers: 'chambre-invites', depart: [192, 190] }, { r: [296, 128, 342, 146], vers: 'salle-a-manger', depart: [192, 190] }, { r: SORTIE, vers: 'conseil', depart: [340, 190] }]);
mk('chambre-invites', 'La chambre d\u2019invités', 'La nuit tombe sur le palais.', ['kala', 'bolduc', 'jhimm'], [14, 160, 370, 206], [],
  [{ r: SORTIE, vers: 'salon', depart: [68, 154] }]);
mk('salle-a-manger', 'La salle à manger', 'Le petit-déjeuner est servi.', ['kala', 'bolduc', 'grimgors'], [14, 158, 370, 206], [],
  [{ r: SORTIE, vers: 'salon', depart: [319, 154] }]);
// salle du trône de la reine des fées (partie 11) : la sortie renvoie provisoirement à Dassom, en attendant la carte des brumes féeriques (autre fil)
mk('trone-fees', 'La salle du trône de Pachié', 'Approche du trône de la reine des fées.', ['kala', 'grimgors', 'bolduc'], [14, 166, 370, 206], [],
  [{ r: SORTIE, vers: 'dassom', depart: [360, 500] }]);
console.log('INTERIEURS OK');
