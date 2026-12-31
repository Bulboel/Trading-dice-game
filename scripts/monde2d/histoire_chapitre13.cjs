// Chapitres 13 à 15 : où se joue chaque partie (assets/monde2d/histoire-ch13.json, lu en plus de histoire.json par histoire.js)
// et une humeur par réplique (assets/monde2d/humeurs-ch13.json).   node scripts/monde2d/histoire_chapitre13.cjs
// Voir /mnt/project-files/monde2d-histoire/chapitres-13-15-tableau.md pour le tableau partie par partie.
const fs = require('fs'), path = require('path');
const A = path.join(__dirname, '..', '..', 'assets', 'monde2d');
const P = (piece, dx, dy, f = 0) => ({ piece: 'pnj13-' + piece, dx, dy, f });
const H = (id, dx, dy) => ({ id, dx, dy });
const KGJ = ['kala', 'grimgors', 'jhimm'], KBG = ['kala', 'bolduc', 'grimgors'];
const FRONT = 'ch13-front-de-terre', NEANT = 'ch13-neant', PLAINE = 'ch13-plaine-reve', NAHA = 'ch13-nahakins', HILAM = 'ch14-chambre-hilam', RUES = 'ch14-rues-vox', BOUTIQUE = 'ch15-boutique-vox';
const parties = {
  // ------------------------------------------------------------ chapitre 13 : le siège de Dassom
  c13p1: { lieu: 'conseil', x: 96, y: 184, groupe: KGJ, presents: [P('soryan', 26, -38, 1)], objectif: 'Les plans de défense sont prêts : rejoins Soryan pour gagner le mur.',
    suite: [{ lieu: NEANT, x: 192, y: 172, depuis: 1, auto: true, reve: true, groupe: ['kala'], presents: [], objectif: 'Une vision : écoute les deux voix, dans le néant.' },
      { lieu: FRONT, x: 540, y: 300, depuis: 4, auto: true, groupe: KGJ, presents: [P('soryan', -50, 6)], objectif: 'Une lumière vive : tu es revenu devant le mur de Dassom.' }], apres: { lieu: FRONT, x: 200, y: 292 } },
  c13p2: { lieu: FRONT, x: 200, y: 262, groupe: ['grimgors', 'bolduc', 'jhimm'], presents: [P('soryan', 46, 4, 1)], objectif: 'Monte la garde au pied du mur : pas un ennemi en vue.',
    suite: [{ lieu: FRONT, x: 360, y: 400, depuis: 2, objectif: 'La terre gronde : avance au front de terre, face au monstre.', presents: [P('soryan', -56, 6), P('hydre-petit-a', 46, -40), P('hydre-petit-b', 84, -12, 1), P('hydre-pointe', -16, -80), P('hydre-eruption', 64, -88)] }] },
  c13p4: { lieu: FRONT, x: 240, y: 480, groupe: KGJ, presents: [P('soryan', 46, 0, 1), P('egide', -64, -10), P('caleizis', 104, -120, 1), P('chevelue', 70, -64), P('chevelue', 104, -40, 1), P('chevelue', -30, -70), P('hydre-cristal', 142, -38, 1), P('hydre-petit-a', -10, -100), P('hydre-petit-b', 152, -98, 1)], objectif: 'Au cœur de la bataille : tiens bon aux côtés de Soryan et d’Égide.', apres: { lieu: FRONT, x: 480, y: 496 } },   // `apres` recharge la carte : les personnages posés de la partie suivante (Hydrelithe majeure) n'apparaissent qu'au chargement

  c13p5: { lieu: FRONT, x: 480, y: 480, groupe: KGJ, presents: [P('soryan', -46, 0), P('caleizis', -104, -120), P('hydre-majeure', 14, -112), P('hydre-petit-a', -88, -48), P('hydre-petit-b', 90, -40, 1)], objectif: 'Frappe le cœur de l’Hydrelithe majeure de terre.', apres: { lieu: 'chambre-invites', x: 110, y: 196 } },
  c13p6: { lieu: 'chambre-invites', x: 110, y: 184, groupe: ['kala'], presents: [], objectif: 'La nuit tombe sur le palais : va dormir.',
    suite: [{ lieu: 'toit', x: 190, y: 206, depuis: 0, auto: true, reve: true, nom: 'Le rêve de Kala : la citadelle', groupe: ['kala'], presents: [P('caleizis', 44, -24, 1)], objectif: 'Le rêve de Kala : Caleïzis, en haut de la citadelle.' },
      { lieu: PLAINE, x: 320, y: 250, depuis: 2, auto: true, reve: true, groupe: ['kala'], presents: [H('kayla', 50, 2)], objectif: 'Le rêve de Kala : la plaine, et Kayla.' }], apres: { lieu: 'chambre-invites', x: 110, y: 196 } },
  c13p7: { lieu: 'bureau', x: 284, y: 186, groupe: KGJ, presents: [], objectif: 'Une porte bloquée par magie, chez les nouveaux jumeaux : défonce-la.',
    suite: [{ lieu: 'chevet', x: 138, y: 188, depuis: 4, presents: [P('max', -56, -32), P('zackarie', 56, -32, 1)], objectif: 'Entre dans la chambre : Caleïzis a disparu.' }] },
  c13p8: { lieu: 'conseil', x: 192, y: 184, groupe: KGJ, presents: [], objectif: 'Rends hommage à Velmarys, dans le palais des sages.' },
  c13p9: { lieu: NAHA, x: 84, y: 184, groupe: KGJ, presents: [P('nekram', -34, -36), P('makala', 34, -36, 1)], objectif: 'Va voir les Nahakins, Makala et Nekram, dans leur salle.' },
  // ------------------------------------------------------------ chapitre 14 : parchemin piège et voyage à Vox
  c14p1: { lieu: 'conseil', x: 288, y: 184, groupe: KBG, presents: [], objectif: 'Une alarme retentit dans tout le palais !',
    suite: [{ lieu: 'chevet', x: 246, y: 188, depuis: 4, presents: [P('max', -32, -40), P('balai', -2, -34), P('zackarie', 32, -42, 1)], objectif: 'Fonce vers la chambre des nouveaux jumeaux.' }], apres: { lieu: NAHA, x: 162, y: 196 } },
  c14p2: { lieu: NAHA, x: 162, y: 184, groupe: ['jhimm'], presents: [P('makala-ko', -30, -42), P('nekram-ko', 32, -44)], objectif: 'Jhimm et Éberien courent voir les Nahakins : leur porte est entrouverte.',
    suite: [{ lieu: 'chevet', x: 138, y: 188, depuis: 7, auto: true, groupe: KBG, presents: [H('hilam', 28, -38)], objectif: 'Pendant ce temps, Hilam arrive dans la chambre des jumeaux.' }], apres: { lieu: NAHA, x: 240, y: 196 } },
  c14p3: { lieu: NAHA, x: 240, y: 184, groupe: ['jhimm'], presents: [P('nekram-ko', -34, -28), P('makala-ko', 34, -26)], objectif: 'Pose tes questions au Nahakin mort, grâce au parchemin.', apres: { lieu: 'chevet', x: 84, y: 196 } },
  c14p4: { lieu: 'chevet', x: 84, y: 188, groupe: KBG, presents: [], objectif: 'Kala raconte ce qui est arrivé du côté de Jhimm et d’Éberien.',
    suite: [{ lieu: NAHA, x: 318, y: 184, depuis: 1, auto: true, groupe: ['jhimm'], presents: [P('nekram-ko', -22, -30)], objectif: 'Jhimm pose la dernière question au Nahakin.' },
      { lieu: NEANT, x: 192, y: 172, depuis: 5, auto: true, reve: true, nom: 'Un plan obscur', groupe: [], presents: [P('caleizis', 46, -30, 1)], objectif: 'Une main t’a entraîné dans un plan obscur.' }], apres: { lieu: 'chevet', x: 192, y: 196 } },
  c14p5: { lieu: 'chevet', x: 192, y: 188, groupe: KBG, presents: [P('balai', 26, -36)], objectif: 'Ébérien a disparu dans le parchemin : tente de le retrouver.',
    suite: [{ lieu: 'conseil', x: 340, y: 184, depuis: 6, auto: true, groupe: ['kala'], presents: [H('hilam', -28, -38)], objectif: 'Des artefacts ont disparu de la salle du trésor : écoute Hilam.' }], apres: { lieu: 'chevet', x: 300, y: 196 } },
  c14p6: { lieu: 'chevet', x: 300, y: 188, groupe: KGJ, presents: [], objectif: 'Ébérien est de retour, avec les cartes merveilleuses : sors du palais.',
    suite: [{ lieu: 'dassom', x: 600, y: 352, depuis: 5, presents: [], objectif: 'Un marchand insistant veut ces cartes : joue-le aux dés.' }],
    epilogue: { lieu: 'conseil', x: 240, y: 160, depuis: 1 }, apres: { lieu: 'ecuries', x: 120, y: 196 } },
  c14p7: { lieu: 'ecuries', x: 120, y: 178, groupe: KBG, presents: [{ piece: 'pnj-maebril', dx: 28, dy: -34, f: 1 }], objectif: 'Va voir aux écuries si vos chevaux sont revenus.',
    suite: [{ lieu: 'taverne', x: 280, y: 180, depuis: 2, presents: [P('zackarie', -52, -30)], objectif: 'Dîne au Griffon Doré avec Zackarie.' },
      { lieu: 'salon', x: 192, y: 184, depuis: 7, auto: true, presents: [P('zackarie', -44, -30)], objectif: 'Avant de dormir, Zackarie veut parler à Bolduc.' }], apres: { lieu: 'salle-a-manger', x: 110, y: 198 } },
  c14p8: { lieu: 'salle-a-manger', x: 110, y: 188, groupe: ['jhimm', 'kala', 'grimgors'], presents: [P('soryan', 28, -38, 1)], objectif: 'Soryan t’attend au réfectoire : montre-lui ta maîtrise, aux dés.' },
  c14p9: { lieu: 'salle-a-manger', x: 274, y: 188, groupe: KGJ, presents: [], objectif: 'Au petit-déjeuner, raconte tes rêves à tes compagnons.' },
  c14p10: { lieu: HILAM, x: 200, y: 184, groupe: ['kala', 'bolduc', 'jhimm'], presents: [H('hilam', 28, -38)], objectif: 'Va voir Hilam, dans sa chambre, pour parler du voyage.',
    suite: [{ lieu: 'conseil', x: 340, y: 184, depuis: 5, presents: [P('transporteur', -28, -38, 1)], objectif: 'Retrouve le transporteur, au palais des sages.' }], apres: { lieu: 'ch14-alentours-vox', x: 320, y: 420 } },
  // ------------------------------------------------------------ Vox : alentours, rues, auberge, Académie, tour, boutique (images de Jo)
  c14p11: { lieu: 'ch14-alentours-vox', x: 320, y: 360, groupe: KGJ, presents: [P('naia', 40, -34, 1)], objectif: 'Naïa vous accueille aux alentours de Vox.',
    suite: [{ lieu: RUES, x: 253, y: 560, depuis: 5, presents: [P('naia', 34, -30)], objectif: 'Naïa vous guide dans les rues de Vox.' }, { lieu: 'ch14-auberge-vox', x: 192, y: 184, depuis: 8, objectif: 'Passe à l’auberge, puis file à l’Académie.' }] },
  c14p12: { lieu: 'ch14-hall-academie', x: 96, y: 190, groupe: KBG, presents: [P('garor', 34, -34)], objectif: 'Garor te conduit à Rhydra, tout en haut de la tour.',
    suite: [{ lieu: 'ch14-tour-rhydra', x: 192, y: 180, depuis: 3, presents: [P('rhydra', 28, -36, 1)], objectif: 'Parle à Rhydra, au sommet de la tour.' }, { lieu: 'ch14-auberge-vox', x: 192, y: 184, depuis: 9, presents: [P('garor', -28, -36)], objectif: 'Garor défie les aventuriers aux dés, à l’auberge.' }] },
  c15p1: { lieu: RUES, x: 253, y: 600, groupe: ['grimgors', 'kala'], presents: [], objectif: 'Rhydra et Naïa se préparent : va faire des emplettes au quartier marchand.',
    suite: [{ lieu: BOUTIQUE, x: 192, y: 198, depuis: 4, presents: [], objectif: 'Entre dans la grande boutique de Vox.' }] },
};
// les mêmes lieux « atteignables » : rien d'autre à écrire ; noms de panneaux et ouverture des lieux
const noms = { [FRONT]: 'Le front de terre', [NAHA]: 'La salle des Nahakins', [NEANT]: 'Le néant', [PLAINE]: 'Une plaine, en rêve', [HILAM]: 'La chambre de Hilam', 'ch14-hall-academie': 'L’Académie de Vox', 'ch14-auberge-vox': 'L’auberge de Vox', 'ch14-tour-rhydra': 'La tour de Rhydra', 'ch14-alentours-vox': 'Les alentours de Vox', [RUES]: 'Les rues de Vox', [BOUTIQUE]: 'La grande boutique de Vox', chevet: 'La chambre des nouveaux jumeaux' };
const ouvre = { [FRONT]: ['c13p1', 'c14p1'], [NEANT]: ['c13p1'], [PLAINE]: ['c13p1', 'c14p1'], [NAHA]: ['c13p9'], [HILAM]: ['c14p10'], 'ch14-alentours-vox': ['c14p11'], 'ch14-hall-academie': ['c14p12'], 'ch14-auberge-vox': ['c14p11'], 'ch14-tour-rhydra': ['c14p12'], [RUES]: ['c14p11'], [BOUTIQUE]: ['c15p1'] };
const liens = [{ de: 'conseil', r: [0, 172, 18, 206], vers: NAHA, depart: [30, 190] }, { de: 'bureau', r: [0, 168, 26, 206], vers: HILAM, depart: [40, 190] }];
fs.writeFileSync(path.join(A, 'histoire-ch13.json'), JSON.stringify({ _: 'Chapitres 13 à 15 (histoire_chapitre13.cjs) : fusionné avec histoire.json par histoire.js.', parties, noms, ouvre, liens, ecartes: [] }, null, 1));

// ---------------------------------------------------------------- une humeur par réplique (poses des portraits de assets/monde2d/emotions/)
global.window = {}; eval(fs.readFileSync(path.join(A, '..', 'story-data-v193.js'), 'utf8'));
const S = window.HACKENIA_STORY.filter(p => /^c1[345]p/.test(p.id));
const rx = (t, r) => r.test(t);
function pose(t) {
  if (rx(t, /sorci[èe]re|À la charge|Frappez|Visez|tuer|piège|menaçant|Laisse-la/i)) return 'furieux';
  if (rx(t, /sacrifi|larmes|hommage|ne respirent|gisent|tomb[ée]s|dans la douleur|Adieu|nouvelle aube|orpheline|souffert|malheur|mort dès|enterrer|terrifi|ne trembl|Chaque transport/i)) return 'triste';
  if (rx(t, /alarme|danger|inquiet|mauvais|vision|peur|dispar|craintes|disparu|Que se passe/i)) return 'peur';
  if (rx(t, /\?\s*$|Hum\.|Où en étais|peut-être|théorie|idée|Pourquoi|Comment/i)) return 'reflechit';
  if (rx(t, /joie|romantique|fromage|Bienvenue|élégance|bonne étoile|fiers?|progresse|adorent|Quel|Ah oui|Regardez/i)) return 'joyeux';
  if (rx(t, /incant|sort |magie|portail|parchemin/i)) return 'sort';
  if (rx(t, /!\s*$/)) return 'surpris';
  return 'parle';
}
const h = { _: 'Humeur de chaque réplique des chapitres 13 à 15 (clé : <partie>.<i|v|l><n>), choisie en lisant la réplique. Une humeur donnée par l’histoire est gardée.' };
for (const p of S) for (const [k, src] of [['i', p.intro], ['v', p.victory], ['l', p.lose]]) (src || []).forEach((l, i) => {
  if (!l.t || /^Voix off$/.test(l.s)) return;
  const c = (l.cast || []).find(c => c.n && (c.n === l.s || l.s.startsWith(c.n))), m = c?.mm || c?.e || 'neutral'; if (m !== 'neutral' && m !== 'neutre') return;
  h[`${p.id}.${k}${i}`] = pose(l.t);
});
fs.writeFileSync(path.join(A, 'humeurs-ch13.json'), JSON.stringify(h, null, 1));
console.log('HISTOIRE ch13-15 :', Object.keys(parties).length, 'parties,', Object.keys(h).length - 1, 'humeurs');
