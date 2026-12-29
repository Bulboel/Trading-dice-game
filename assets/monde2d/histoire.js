// Branchement du monde 2D sur la vraie histoire de Hackénia (chapitre I pour l'instant).
// Les textes, les duels, la progression (profile.story.done) et les récompenses restent dans story-v193.js : ici on ne fait que les LIRE
// (window.HackeniaStory.parts) et déclencher les mêmes actions que le monde 3D (GS.duel, GS.complete, post-duel).
// Où se trouve chaque étape : histoire.json, par identifiant de LIEU (cartes/<lieu>.json), jamais par position écran.
import { start } from './monde2d.js';
const BASE = new URL('./', import.meta.url);
const SAUVE = 'hackenia-monde2d-pos', VUE = 'hackenia-story-view', SEG = 'hackenia-monde2d-seg';   // SEG : segment en cours des parties qui se jouent dans plusieurs lieux (histoire.json : `suite`)
const sp = t => { const m = /^(.*?)\s*:\s*(.+)$/.exec(t); return m ? m[2] : t };
const tr = x => { try { return window.HackeniaI18n?.t?.(x) ?? x } catch { return x } };
let donnees = null, cartes = {}, humeurs = {};

// sorties d'une carte + passages ajoutés dans histoire.json (« liens ») sans toucher aux cartes
const voisines = id => [...(cartes[id]?.sorties || []), ...(donnees.liens || []).filter(q => q.de === id)];
async function charger() {
  if (donnees) return;
  donnees = await (await fetch(new URL('histoire.json', BASE))).json();
  humeurs = await fetch(new URL('humeurs.json', BASE)).then(r => r.json()).catch(() => ({}));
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
function prochaine(GS) { return GS?.parts ? GS.parts.find(p => !p.optional && !fait(GS, p.id)) || null : null }   // la vraie prochaine partie de l'histoire, jouable en 2D ou non

// vrai si le monde 2D sait afficher la prochaine partie de l'histoire (sinon : écran Histoire classique, avec un message)
export async function peutJouer() {
  const GS = window.HackeniaStory; if (!GS?.parts) return false; await charger();
  const n = prochaine(GS);
  return !!n && !!donnees.parties[n.id];
}

const segs = () => { try { return JSON.parse(localStorage.getItem(SEG) || '{}') } catch { return {} } };
const segEcrire = (id, n) => { try { const m = segs(); if (n) m[id] = n; else delete m[id]; localStorage.setItem(SEG, JSON.stringify(m)) } catch { } };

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
  // chemin le plus court entre deux lieux (largeur d'abord), sans les passages écartés dans histoire.json
  function sortieVers(depuis, vers) {
    if (depuis === vers) return null; const vu = new Set([depuis]), file = [[depuis, null]];
    while (file.length) { const [l, premiere] = file.shift();
      for (const q of voisines(l)) { if (vu.has(q.vers) || (donnees.ecartes || []).includes(l + '>' + q.vers) || !cartes[q.vers]) continue; vu.add(q.vers); const f = premiere || q; if (q.vers === vers) return f; file.push([q.vers, f]) } }
    return null;
  }
  const H = {
    etat,
    etapes: lieu => parts.filter(p => posDe(p.id).lieu === lieu).map(p => ({ id: p.id, x: posDe(p.id).x, y: posDe(p.id).y })),
    // qui accompagne le héros : le groupe de la partie en cours (histoire.json), sinon celui de la carte
    groupe: lieu => { const n = suivante(); return n && D(n.id) ? posDe(n.id).groupe : undefined },
    presents: lieu => parts.filter(p => posDe(p.id).lieu === lieu && etat(p.id) === 'next').flatMap(p => (posDe(p.id).presents || []).map(q => ({ id: q.id, x: posDe(p.id).x + q.dx, y: posDe(p.id).y + q.dy, dir: q.dir ?? 0, argile: q.argile, al: q.al, piece: q.piece, f: q.f }))),
    titre: () => { const n = suivante(); return n ? tr(sp(n.title)) : tr('Chapitre I terminé') },
    quete: lieu => { const n = suivante(); if (!n) return tr('Le chapitre I est terminé. Promène-toi, ou lance une partie dorée pour la revoir.');
      const d = D(n.id); if (!d) return tr('Le monde en 2D de la suite arrive bientôt : quitte pour jouer les prochaines parties dans l’écran Histoire.');
      const pd = posDe(n.id); if (pd.lieu === lieu) return tr(pd.objectif || 'Avance jusqu’au bumper arc-en-ciel.');
      const c = sortieVers(lieu, pd.lieu); const nom = tr(cartes[pd.lieu].nom.split(' — ')[0]); return tr('Prochaine étape : ') + nom + (c ? tr('. Suis la flèche.') : '') },
    cap: lieu => { const n = suivante(); if (!n || !D(n.id)) return null; const c = sortieVers(lieu, posDe(n.id).lieu); return c ? { r: c.r, nom: c.vers } : null },
    lignes: (id, genre, kp = 0) => { const p = P(id); if (!p) return []; const k = genre === 'intro' ? 'i' : genre === 'victory' ? 'v' : 'l', src = genre === 'intro' ? p.intro || [] : genre === 'victory' ? p.victory : p.lose;
      if (!src?.length) return genre === 'victory' ? [] : [{ s: 'Voix off', t: 'Ce duel est perdu… Reprenez votre souffle et retentez votre chance.' }];
      const k0 = genre === 'intro' && D(id)?.suite && etat(id) === 'next' ? seg(id) : 0, b = D(id)?.suite && genre === 'intro' && etat(id) === 'next' ? bornes(id) : null, deb = b ? b[k0] : 0, fin = b && k0 + 1 < b.length ? b[k0 + 1] : src.length;
      const ap = genre === 'victory' ? D(id)?.epilogue : null, d2 = ap ? (kp ? ap.depuis : 0) : deb, f2 = ap ? (kp ? src.length : ap.depuis) : fin;   // la fin de la partie peut se jouer ailleurs (apres : lieu, x, y, depuis)
      return src.map((l, i) => humeurs[`${id}.${k}${i}`] ? { ...l, e: humeurs[`${id}.${k}${i}`] } : l).slice(d2, f2) },
    epilogue: id => D(id)?.epilogue || null,   // humeur lue dans humeurs.json, sans toucher au texte
    finIntro(id, sortir) { const p = P(id); if (D(id)?.suite && etat(id) === 'next' && seg(id) < nbSeg(id) - 1) { segEcrire(id, seg(id) + 1); return 'suite' }   // le récit change de lieu : le bumper suivant apparaît plus loin
      segEcrire(id, 0); try { if (p.duel) { window.__m2Duel = id; sortir(); GS.duel(id) } else GS.complete(id) } catch (e) { console.error(e) } },
    finPost(id, kp = 0) { return D(id)?.epilogue && !kp ? 'epilogue' : undefined },
    sorties: lieu => (donnees.liens || []).filter(q => q.de === lieu),
    pos(lieu, x, y) { try { localStorage.setItem(SAUVE, JSON.stringify({ lieu, x: Math.round(x), y: Math.round(y) })) } catch { } },
    onQuit() { try { localStorage.setItem(VUE, 'map') } catch { } window.HackeniaPortal?.open('story') },
  };
  // où commencer : après un duel, devant le bumper de la partie ; sinon la dernière position enregistrée ; sinon le lieu de la prochaine étape
  H.demarrage = () => {
    if (post && D(post.id)?.epilogue && post.suite) { const d = D(post.id).epilogue; return { lieu: d.lieu, depart: [d.x, d.y + 34] } }
    if (post && D(post.id)) { const d = posDe(post.id, nbSeg(post.id) - 1); return { lieu: d.lieu, depart: [d.x, d.y + 34] } }
    let s = null; try { s = JSON.parse(localStorage.getItem(SAUVE) || 'null') } catch { }
    if (s && cartes[s.lieu] && Number.isFinite(s.x) && Number.isFinite(s.y)) return { lieu: s.lieu, depart: [s.x, s.y] };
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
