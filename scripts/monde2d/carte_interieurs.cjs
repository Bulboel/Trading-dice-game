// Intérieurs d'une seule image (mine, grotte des jumeaux, temple, salle de rituel) : chargés seuls, sol de marche et collisions.
// node scripts/monde2d/carte_interieurs.cjs
const fs = require('fs'), path = require('path');
const W = 384, H = 216, dir = path.join(__dirname, '..', '..', 'assets', 'monde2d', 'cartes');
const mk = (id, nom, quete, lim, solides, sorties, spawn = [192, 204], objets = []) => fs.writeFileSync(path.join(dir, id + '.json'), JSON.stringify({
  nom, titre: nom, sol: 'fond', fond: id, T: 20, largeur: W, hauteur: H, grille: [], spawn, porte: null, bumper: null, lim, solidesSup: solides, objets, quete, sorties, groupe: ['kala', 'jhimm', 'grimgors'] }));
// la mine : éboulis au fond, piliers de bois sur les côtés
mk('mine', 'La mine de Berdésa', 'Cherche les mineurs derrière l’éboulis.', [34, 152, 350, 212], [[0, 140, 70, 176], [314, 140, 384, 176], [140, 120, 252, 150]],
  [{ r: [150, 209, 234, 216], vers: 'berdesa', depart: [320, 176] }]);
// la grotte des jumeaux : le passage lumineux du fond mène au temple
mk('grotte', 'La grotte des jumeaux', 'Avance vers la lumière, au fond de la grotte.', [24, 158, 360, 212], [[0, 140, 80, 178], [304, 140, 384, 178]],
  [{ r: [170, 152, 214, 162], vers: 'temple', depart: [192, 206] }, { r: [150, 209, 234, 216], vers: 'bois-tendre', depart: [580, 372] }]);
// le temple : deux statues gardent le portail de flammes et de glace
mk('temple', 'Le temple des jumeaux', 'Franchis le portail du feu et de la glace.', [22, 184, 362, 212], [[70, 140, 140, 186], [244, 140, 314, 186], [0, 120, 40, 186], [344, 120, 384, 186]],
  [{ r: [172, 178, 214, 188], vers: 'rituel', depart: [192, 206] }, { r: [150, 209, 234, 216], vers: 'grotte', depart: [192, 168] }]);
// la salle de rituel : l'autel au fond, le cercle de runes au sol
mk('rituel', 'La salle de rituel', 'Approche de l’autel.', [40, 144, 344, 212], [[0, 120, 60, 216], [324, 120, 384, 216], [140, 112, 250, 144]],
  [{ r: [150, 209, 234, 216], vers: 'temple', depart: [192, 192] }]);
console.log('INTERIEURS OK');
