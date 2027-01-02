// Branchement du monde 2D sur la vraie histoire de Hackénia (chapitre I pour l'instant).
// Les textes, les duels, la progression (profile.story.done) et les récompenses restent dans story-v193.js : ici on ne fait que les LIRE
// (window.HackeniaStory.parts) et déclencher les mêmes actions que le monde 3D (GS.duel, GS.complete, post-duel).
// Où se trouve chaque étape : histoire.json, par identifiant de LIEU (cartes/<lieu>.json), jamais par position écran.
import { start } from './monde2d.js';
const BASE = new URL('./', import.meta.url);
const SAUVE = 'hackenia-monde2d-pos', VUE = 'hackenia-story-view', CHAP = 'hackenia-monde2d-chap', REVU = 'hackenia-monde2d-revu', SEG = 'hackenia-monde2d-seg';   // SEG : segment en cours des parties qui se jouent dans plusieurs lieux (histoire.json : `suite`)
const sp = t => { const m = /^(.*?)\s*:\s*(.+)$/.exec(t); return m ? m[2] : t };
const tr = x => { try { return window.HackeniaI18n?.t?.(x) ?? x } catch { return x } };
// fichiers ajoutés par les fils de chapitre (une partie de l'histoire dans un fichier à part, sans toucher à histoire.json) : mêmes clés que histoire.json / humeurs.json, fusionnées au chargement
const SUPP_HISTOIRE = ['histoire-ch13.json'], SUPP_HUMEURS = ['humeurs-ch13.json'];
async function lireHistoire() {
  const d = await (await fetch(new URL('histoire.json', BASE))).json();
  for (const f of SUPP_HISTOIRE) { const e = await fetch(new URL(f, BASE)).then(r => r.ok ? r.json() : null).catch(() => null); if (!e) continue;
    Object.assign(d.parties, e.parties || {}); d.noms = { ...(d.noms || {}), ...(e.noms || {}) }; d.ouvre = { ...(d.ouvre || {}), ...(e.ouvre || {}) }; d.liens = [...(d.liens || []), ...(e.liens || [])]; d.ecartes = [...(d.ecartes || []), ...(e.ecartes || [])] }
  return d;
}
let donnees = null, cartes = {}, humeurs = {};

// sorties d'une carte + passages ajoutés dans histoire.json (« liens ») sans toucher aux cartes
const voisines = id => [...(cartes[id]?.sorties || []), ...(donnees.liens || []).filter(q => q.de === id)];
async function charger() {
  if (donnees) return;
  donnees = await lireHistoire();
  humeurs = await fetch(new URL('humeurs.json', BASE)).then(r => r.json()).catch(() => ({}));
  for (const f of SUPP_HUMEURS) Object.assign(humeurs, await fetch(new URL(f, BASE)).then(r => r.ok ? r.json() : {}).catch(() => ({})));
  for (const [id, p] of Object.entries(donnees.parties)) if (p.a_venir) delete donnees.parties[id];   // lieu pas encore dessiné : « a_venir » à retirer du JSON quand la carte existe
  const lieux = [...new Set(Object.values(donnees.parties).map(p => p.lieu))];
  // tous les lieux voisins (pour savoir quelle sortie prendre)
  for (let i = 0; i < lieux.length; i++) {
    const id = lieux[i]; if (cartes[id]) continue;
    cartes[id] = await fetch(new URL(`cartes/${id}.json`, BASE)).then(r => r.ok ? r.json() : null).catch(() => null);   // carte absente : ce lieu n'existe pas encore en 2D
    for (const q of voisines(id)) if (!lieux.includes(q.vers)) lieux.push(q.vers);
  }
  for (const [id, p] of Object.entries(donnees.parties)) if (!cartes[p.lieu]) delete donnees.parties[id];   // parties dont le lieu n'a pas de carte : restent dans l'écran Histoire classique
}

function ligneDe(GS) { // parties principales dans l'ordre de l'histoire (celles du monde 2D seulement)
  return (GS?.parts || []).filter(p => donnees.parties[p.id]);
}
const fait = (GS, id) => !!(GS?.done ? GS.done(id) : window.HackeniaPortal?.profile?.()?.story?.done?.[id]);
function reelle(GS) { return GS?.parts ? GS.parts.find(p => !p.optional && !fait(GS, p.id)) || null : null }   // la vraie prochaine partie de l'histoire, jouable en 2D ou non
// revisite : un chapitre déjà fini (ou en cours) se reparcourt dans l'ordre, sans toucher à la progression ni aux récompenses (complete() ne paie qu'une fois)
const chapVoulu = () => { try { return +localStorage.getItem(CHAP) || 0 } catch { return 0 } };
const revu = () => { try { return new Set(JSON.parse(sessionStorage.getItem(REVU) || '[]')) } catch { return new Set() } };
const marquerRevu = id => { try { const q = revu(); q.add(id); sessionStorage.setItem(REVU, JSON.stringify([...q])) } catch { } };
function prochaine(GS) {   // la partie à laquelle mène la flèche : la vraie suite, ou, en revisite, la première partie du chapitre pas encore revue
  const n = reelle(GS), c = chapVoulu(); if (!c || (n && n.chapter === c)) return n;
  const q = revu(); return (GS?.parts || []).find(p => !p.optional && p.chapter === c && donnees.parties[p.id] && !q.has(p.id)) || null;
}

// chapitres qu'on peut revisiter en 2D : ceux qui ont des lieux 2D et que le joueur a déjà atteints, sauf celui de sa vraie suite (« Explorer le monde » le continue)
let legere = null;
export async function chapitres() {
  const GS = window.HackeniaStory; if (!GS?.parts) return { chapitres: [], soon: false };
  legere = legere || await lireHistoire().catch(() => ({ parties: {} }));
  const ok = p => legere.parties[p.id] && !legere.parties[p.id].a_venir, n = reelle(GS);
  const cs = [...new Set(GS.parts.filter(ok).map(p => p.chapter))].sort((a, b) => a - b).filter(c => !n || c < n.chapter || (!ok(n) && c === n.chapter));   // le chapitre en cours se revisite aussi quand sa suite n'est pas encore en 2D
  return { chapitres: cs, soon: !!n && !ok(n) };   // soon : la vraie suite n'a pas encore de lieu en 2D
}
export function revisiter(c) { try { c ? localStorage.setItem(CHAP, String(c)) : localStorage.removeItem(CHAP); sessionStorage.removeItem(REVU) } catch { } }
// vrai si le monde 2D sait afficher la prochaine partie de l'histoire (sinon : écran Histoire classique, avec un message)
export async function peutJouer() {
  const GS = window.HackeniaStory; if (!GS?.parts) return false; await charger();
  const n = reelle(GS);
  return !!n && !!donnees.parties[n.id];
}

const segs = () => { try { return JSON.parse(localStorage.getItem(SEG) || '{}') } catch { return {} } };
const segEcrire = (id, n) => { try { const m = segs(); if (n) m[id] = n; else delete m[id]; localStorage.setItem(SEG, JSON.stringify(m)) } catch { } };
// ce que le joueur a le droit de voir : un lieu n'existe qu'à partir de la partie qui y mène (histoire.json « ouvre »), un lieu du chapitre I se ferme quand le chapitre II commence
const ordre = (GS, id) => (GS?.parts || []).findIndex(p => p.id === id);
function frontiere(GS) {   // rang de la partie en cours (ou, en revisite, de la partie visée)
  const n = prochaine(GS); if (n) return ordre(GS, n.id);
  const c = chapVoulu(); if (c) { let m = -1; (GS?.parts || []).forEach((p, i) => { if (p.chapter === c) m = i }); return m + .5 }
  return Infinity;
}
function ouvert(GS, lieu) {
  const o = donnees.ouvre?.[lieu]; if (!o) return true; const F = frontiere(GS), a = ordre(GS, o[0]), b = o[1] ? ordre(GS, o[1]) : -1;
  return (a < 0 || a <= F) && (b < 0 || F < b);
}
const nomDe = l => donnees.noms?.[l] || (cartes[l]?.nom || l).split(' — ')[0];

function creer(GS, post) {
  const parts = ligneDe(GS), P = id => GS.parts.find(p => p.id === id), D = id => donnees.parties[id];
  // Une partie dont le récit change de lieu (`suite` dans histoire.json) se joue en plusieurs temps : un bumper par lieu, dans l'ordre de la narration.
  // `suite[k]` = { lieu, x, y, depuis (n° de la première réplique d'introduction du lieu), groupe?, presents? } ; le lieu de départ est celui de la partie elle-même.
  const nbSeg = id => 1 + (D(id)?.suite?.length || 0);
  const seg = id => etat(id) === 'next' && D(id)?.suite ? Math.min(segs()[id] || 0, nbSeg(id) - 1) : 0;
  const posDe = (id, k = seg(id)) => { const d = D(id); if (!k) return d; const s = d.suite[k - 1]; return { ...d, ...s, presents: s.presents || [] } };
  const bornes = id => { const d = D(id), b = [0, ...(d.suite || []).map(s => s.depuis)]; return b };
  const etat = id => fait(GS, id) ? 'done' : GS.unlocked(id) === false ? 'locked' : 'next';
  const suivante = () => prochaine(GS) || null;
  const libre = l => ouvert(GS, l);
  // chemin le plus court entre deux lieux (largeur d'abord), sans les passages écartés dans histoire.json
  function sortieVers(depuis, vers) {
    if (depuis === vers) return null; const vu = new Set([depuis]), file = [[depuis, null]];
    while (file.length) { const [l, premiere] = file.shift();
      for (const q of voisines(l)) { if (vu.has(q.vers) || (donnees.ecartes || []).includes(l + '>' + q.vers) || !cartes[q.vers] || !libre(q.vers)) continue; vu.add(q.vers); const f = premiere || q; if (q.vers === vers) return f; file.push([q.vers, f]) } }
    return null;
  }
  // nombre de cartes à traverser entre deux lieux (mêmes passages que sortieVers)
  function profondeur(depuis, vers) {
    const d = { [depuis]: 0 }, file = [depuis];
    while (file.length) { const l = file.shift(); for (const q of voisines(l)) { if (q.vers in d || (donnees.ecartes || []).includes(l + '>' + q.vers) || !cartes[q.vers] || !libre(q.vers)) continue; d[q.vers] = d[l] + 1; if (q.vers === vers) return d[q.vers]; file.push(q.vers) } }
    return 99;
  }
  const H = {
    etat,
    suivante: () => suivante(),
    etapes: lieu => parts.filter(p => posDe(p.id).lieu === lieu).map(p => ({ id: p.id, x: posDe(p.id).x, y: posDe(p.id).y })),
    // qui accompagne le héros : le groupe de la partie en cours (histoire.json), sinon celui de la carte
    groupe: lieu => { const n = suivante(); return n && D(n.id) ? posDe(n.id).groupe : undefined },
    heros: lieu => { const n = suivante(); return n && D(n.id)?.heros },   // chapitres VI et VII : Bolduc mène le groupe (Ébérien est parti)
    // toutes les pièces posées d'un lieu, quelle que soit la partie : le moteur les charge à l'ouverture de la carte ; `actif` dit si elles se montrent
    piecesLieu: lieu => parts.filter(p => D(p.id)).flatMap(p => [D(p.id), ...(D(p.id).suite || [])].filter(d => (d.lieu || D(p.id).lieu) === lieu).flatMap(d => (d.presents || []).filter(q => q.piece).map(q => ({ piece: q.piece, x: d.x + q.dx, y: d.y + q.dy, f: q.f, al: q.al, pour: p.id })))),
    actif: id => etat(id) === 'next' || id === suivante()?.id,
    presents: lieu => parts.filter(p => D(p.id) && posDe(p.id).lieu === lieu && (etat(p.id) === 'next' || p.id === suivante()?.id)).flatMap(p => (posDe(p.id).presents || []).map(q => ({ id: q.id, x: posDe(p.id).x + q.dx, y: posDe(p.id).y + q.dy, dir: q.dir ?? 0, argile: q.argile, al: q.al, piece: q.piece, f: q.f, pour: p.id }))),
    titre: () => { const n = suivante(); return n ? tr(sp(n.title)) : tr('Chapitre terminé') },
    quete: lieu => { const n = suivante(); if (!n) return tr('Ce chapitre est terminé. Promène-toi, ou lance une partie dorée pour la revoir.');
      const d = D(n.id); if (!d) return tr('Le monde en 2D de la suite arrive bientôt : quitte pour jouer les prochaines parties dans l’écran Histoire.');
      const pd = posDe(n.id), obj = (pd.lieu === lieu && pd.ici) ? tr(pd.ici) : pd.objectif ? tr(pd.objectif) : '';   // l'objectif est écrit avec les mots de l'histoire (histoire.json)
      return obj || tr('Avance jusqu’au bumper arc-en-ciel.') },
    cible: lieu => { const n = suivante(), d = n && D(n.id) && posDe(n.id); if (!d) return null; if (d.lieu === lieu) return { x: d.x, y: d.y }; const c = sortieVers(lieu, d.lieu); return c ? { x: (c.r[0] + c.r[2]) / 2, y: (c.r[1] + c.r[3]) / 2 } : null },
    ouvert: libre,
    nom: lieu => { const n = suivante(), d = n && D(n.id) && posDe(n.id); return d && d.lieu === lieu && d.nom ? d.nom : nomDe(lieu) },   // un temps du récit peut renommer le lieu (`nom`), ex. « Le rêve de Kala »
    // passages fermés pour l'instant : le héros ne peut pas y entrer, et aucun panneau ne les annonce
    fermees: lieu => { const v = voisines(lieu); return v.filter(q => !libre(q.vers) && !v.some(o => libre(o.vers) && o.r.join() === q.r.join())).map(q => ({ r: q.r })) },   // deux destinations sur le même passage (selon la partie) : fermé seulement si aucune n'est ouverte
    panneaux: lieu => (() => { const n = suivante(), d = n && D(n.id) && posDe(n.id); return d && d.lieu === lieu && d.reve })() ? [] : voisines(lieu).filter(q => libre(q.vers) && !(donnees.ecartes || []).includes(lieu + '>' + q.vers)).map(q => ({ r: q.r, nom: nomDe(q.vers) })),
    // la suite de l'histoire est ailleurs et aucun chemin n'y mène (fin de chapitre, passage non dessiné) : un bouton « Continuer » y conduit
    // suite lointaine (4 cartes ou plus à traverser) : un bouton facultatif « Aller à la suite » évite la marche sans intérêt ; le chemin à pied reste ouvert
    secours: lieu => { const n = suivante(), d = n && D(n.id) && posDe(n.id); if (!d || d.lieu === lieu) return null; const cible = { lieu: d.lieu, x: d.x, y: d.y + 34 };
      if (!sortieVers(lieu, d.lieu)) return cible; return profondeur(lieu, d.lieu) >= 4 ? { ...cible, lib: 'Aller à la suite' } : null },
    cap: lieu => { const n = suivante(); if (!n || !D(n.id)) return null; const c = sortieVers(lieu, posDe(n.id).lieu); return c ? { r: c.r, nom: c.vers } : null },
    lignes: (id, genre, kp = 0) => { const p = P(id); if (!p) return []; const k = genre === 'intro' ? 'i' : genre === 'victory' ? 'v' : 'l', src = genre === 'intro' ? p.intro || [] : genre === 'victory' ? p.victory : p.lose;
      if (!src?.length) return genre === 'victory' ? [] : [{ s: 'Voix off', t: 'Ce duel est perdu… Reprenez votre souffle et retentez votre chance.' }];
      const k0 = genre === 'intro' && D(id)?.suite && etat(id) === 'next' ? seg(id) : 0, b = D(id)?.suite && genre === 'intro' && etat(id) === 'next' ? bornes(id) : null, deb = b ? b[k0] : 0, fin = b && k0 + 1 < b.length ? b[k0 + 1] : src.length;
      const ap = genre === 'victory' ? D(id)?.epilogue : null, d2 = ap ? (kp ? ap.depuis : 0) : deb, f2 = ap ? (kp ? src.length : ap.depuis) : fin;   // la fin de la partie peut se jouer ailleurs (epilogue : lieu, x, y, depuis)
      return src.map((l, i) => humeurs[`${id}.${k}${i}`] ? { ...l, e: humeurs[`${id}.${k}${i}`] } : l).slice(d2, f2) },   // humeur lue dans humeurs.json, sans toucher au texte
    epilogue: id => D(id)?.epilogue || null,
    auto: id => (D(id)?.suite?.[seg(id) - 1]?.auto ? posDe(id) : null),   // un temps du récit qui se joue sans marcher (le sommeil) : le héros y est conduit
    finIntro(id, sortir) { const p = P(id); if (D(id)?.suite && etat(id) === 'next' && seg(id) < nbSeg(id) - 1) { segEcrire(id, seg(id) + 1); return 'suite' }   // le récit change de lieu : le bumper suivant apparaît plus loin
      segEcrire(id, 0); if (fait(GS, id)) marquerRevu(id); try { if (p.duel) { window.__m2Duel = id; sortir(); GS.duel(id) } else { GS.complete(id); const a = D(id)?.apres; if (a) setTimeout(() => window.m2?.aller?.(a.lieu, [a.x, a.y]), 50) } } catch (e) { console.error(e) } },
    finPost(id, kp = 0, kind) { if (D(id)?.epilogue && !kp) return 'epilogue'; const a = D(id)?.apres; if (a && kind !== 'lose') setTimeout(() => window.m2?.aller?.(a.lieu, [a.x, a.y]), 50) },
    sorties: lieu => (donnees.liens || []).filter(q => q.de === lieu),
    pos(lieu, x, y) { try { localStorage.setItem(SAUVE, JSON.stringify({ lieu, x: Math.round(x), y: Math.round(y) })) } catch { } },
    onQuit() { try { localStorage.setItem(VUE, 'map') } catch { } window.HackeniaPortal?.open('story') },
  };
  // où commencer : après un duel, devant le bumper de la partie ; sinon la dernière position enregistrée ; sinon le lieu de la prochaine étape
  H.demarrage = () => {
    if (post && D(post.id)?.epilogue && post.suite) { const d = D(post.id).epilogue; return { lieu: d.lieu, depart: [d.x, d.y + 34] } }
    if (post && D(post.id)) { const d = posDe(post.id, nbSeg(post.id) - 1), ex = voisines(d.lieu).map(q => q.r), dedans = ([x, y]) => ex.some(r => x > r[0] - 6 && x < r[2] + 6 && y > r[1] - 6 && y < r[3] + 6);
      // le héros reprend devant le bumper, jamais dans le rectangle d'une sortie (sinon il quitterait la carte aussitôt)
      const lim = cartes[d.lieu]?.lim || [0, 0, 9999, 9999], dans = ([x, y]) => [Math.min(Math.max(x, lim[0]), lim[2]), Math.min(Math.max(y, lim[1]), lim[3])];
      const depart = [[d.x, d.y + 34], [d.x - 40, d.y + 20], [d.x + 40, d.y + 20], [d.x, d.y - 34], [d.x - 40, d.y], [d.x + 40, d.y], [d.x - 70, d.y], [d.x + 70, d.y]].map(dans).find(c => !dedans(c)) || dans([d.x, d.y + 34]);
      return { lieu: d.lieu, depart } }
    const c = chapVoulu(), vraie = reelle(GS), rev = c && !(vraie && vraie.chapter === c);   // revisite : on repart du début du chapitre choisi
    let s = null; try { s = JSON.parse(localStorage.getItem(SAUVE) || 'null') } catch { }
    if (!rev && s && cartes[s.lieu] && libre(s.lieu) && Number.isFinite(s.x) && Number.isFinite(s.y)) return { lieu: s.lieu, depart: [s.x, s.y] };
    const n = suivante(); return { lieu: n && D(n.id) ? posDe(n.id).lieu : 'dassom', depart: undefined };
  };
  return H;
}

let lance = null;
export async function entrer(opt = {}) {
  if (lance) return lance;
  lance = (async () => {
    const GS = window.HackeniaStory; await charger();
    const post = opt.post || window.__m2Post || null; window.__m2Post = null;
    const H = creer(GS, post), d = H.demarrage();
    const m2 = await start({ quit: true, histoire: H, lieu: d.lieu, depart: d.depart, post, onQuit: H.onQuit, ...opt, post });
    window.m2 = m2; return m2;
  })();
  try { return await lance } finally { lance = null }
}
export const post = (id, kind) => entrer({ post: { id, kind } });
window.HackeniaMonde2D = { ...window.HackeniaMonde2D, enter: entrer, post, peutJouer };
