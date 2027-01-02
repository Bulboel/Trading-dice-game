// v603 — le chapitre V se joue À PIED dans le monde 2D, du premier dialogue au dernier : le héros marche (vraies touches fléchées) jusqu'à chaque bumper et à chaque sortie, sans téléportation ;
// les duels sont lancés puis la victoire est simulée. Deux profils : « histoire finie jusqu'au chapitre IV » (parcours complet) et « tout fini » (comme Jo : on vérifie que le chapitre s'ouvre et se rejoue).
// Playwright (Chromium) s'il est installé ; sinon le contrôle est sauté. Captures facultatives : CAPTURES=dossier node tests/v603-monde2d-chapitre5.cjs   (FINI=1 pour le profil tout fini)
const fs = require('fs'), path = require('path'), http = require('http'), assert = require('assert');
let chromium; try { ({ chromium } = require('playwright')) } catch { console.log('v603 chapitre V : Playwright absent, contrôle sauté'); process.exit(0) }
const R = path.join(__dirname, '..'), H = JSON.parse(fs.readFileSync(R + '/assets/monde2d/histoire.json', 'utf8')), CAP = process.env.CAPTURES, FINI = !!process.env.FINI;
global.window = {}; require('../assets/story-data-v193.js'); const histoire = window.HACKENIA_STORY, ch5 = histoire.filter(p => p.chapter === 5 && !p.optional).map(p => p.id);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.css': 'text/css', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(R, u === '/' ? 'index.html' : u); if (!f.startsWith(R) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f)) });
const carte = id => JSON.parse(fs.readFileSync(`${R}/assets/monde2d/cartes/${id}.json`, 'utf8'));
const voisines = id => [...(carte(id).sorties || []), ...(H.liens || []).filter(q => q.de === id)];
function chemin(de, vers) { if (de === vers) return []; const vu = new Set([de]), file = [[de, []]]; while (file.length) { const [l, c] = file.shift(); for (const q of voisines(l)) { if (vu.has(q.vers)) continue; vu.add(q.vers); const n = [...c, q]; if (q.vers === vers) return n; file.push([q.vers, n]) } } return null }
(async () => {
  await new Promise(ok => srv.listen(0, ok)); const base = `http://localhost:${srv.address().port}/`, b = await chromium.launch(), p = await b.newPage({ locale: 'fr-FR', viewport: { width: +(process.env.VW || 390), height: +(process.env.VH || 844) }, deviceScaleFactor: 1 });
  const erreurs = []; p.on('pageerror', e => { if (!/recordEvent/.test(e.stack || '')) erreurs.push(e.message + ' ' + (e.stack || '').split('\n')[1]) });
  const done = {}; for (const s of histoire) if (FINI || s.chapter <= 4) done[s.id] = true;
  const profil = JSON.parse(fs.readFileSync(R + '/saves-test/sauvegarde-sans-pack.json', 'utf8')); profil.story = { done, rewarded: {} };
  if (FINI) for (const id of ch5) delete profil.story.done[id];   // « tout fini » = tout sauf le chapitre qu'on rejoue ; le chapitre V est rejoué par ses parties dorées dans le test de Jo, ici on le rejoue de bout en bout
  await p.goto(base); await p.evaluate(([pr]) => { localStorage.setItem('hackenia-dice-profile-v1', JSON.stringify(pr)); localStorage.setItem('hackenia-monde2d-pos', JSON.stringify({ lieu: 'collines-noires', x: 24, y: 310 })); localStorage.setItem('hackenia-story-view', 'monde') }, [profil]); await p.reload();
  const fermer = () => p.evaluate(() => { document.querySelectorAll('dialog,.modal,[class*=overlay]').forEach(d => { if (!d.closest('.m2')) d.remove() }); for (const t of ['Plus tard', 'J’ai compris', 'J\'ai compris']) document.querySelectorAll('button').forEach(x => { if (x.textContent.trim() === t) x.click() }) });
  await p.waitForTimeout(1500); await fermer(); await p.evaluate(() => window.openMonde2D()); await p.waitForFunction(() => window.m2 && window.m2.libre, null, { timeout: 30000 }); await p.waitForTimeout(800);
  const prochaine = () => p.evaluate(() => { const GS = window.HackeniaStory; const q = GS.parts.find(x => !x.optional && !GS.done(x.id)); return q && q.id });
  const dialogues = async () => { for (let i = 0; i < 80; i++) { const ouvert = await p.evaluate(() => { const d = document.querySelector('.m2 .dlg'); return !!d && d.style.display === 'block' }); if (!ouvert) return i; await p.evaluate(() => document.querySelector('.m2 .dlg .box').click()); await p.waitForTimeout(25) } throw new Error('dialogue sans fin') };
  const etat = () => p.evaluate(() => { const m = window.m2; return m && m.libre && m.etat ? { ...m.etat(), lieu: m.lieu } : null });
  // marche réelle : touches fléchées maintenues vers le prochain point d'un chemin calculé sur le sol libre (aucune mise en position)
  const touches = { ArrowLeft: false, ArrowRight: false, ArrowUp: false, ArrowDown: false };
  const regler = async want => { for (const k of Object.keys(touches)) { if (want[k] && !touches[k]) { await p.keyboard.down(k); touches[k] = true } else if (!want[k] && touches[k]) { await p.keyboard.up(k); touches[k] = false } } };
  const cheminLibre = r => p.evaluate(([r]) => { const m = window.m2, st = 8, K = (a, b) => a + ',' + b, s = m.etat(); const a0 = Math.round(s.x / st), b0 = Math.round(s.y / st), prec = new Map([[K(a0, b0), null]]), q = [[a0, b0]]; let fin = null;
    const dedans = (x, y) => x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3];
    while (q.length && !fin) { const [a, b] = q.shift(); if (dedans(a * st, b * st)) { fin = [a, b]; break } for (const [da, db] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const na = a + da, nb = b + db, k = K(na, nb); if (prec.has(k) || !m.libre(na * st, nb * st)) continue; prec.set(k, [a, b]); q.push([na, nb]) } }
    if (!fin) return null; const ch = []; for (let c = fin; c; c = prec.get(K(c[0], c[1]))) ch.push([c[0] * st, c[1] * st]); return ch.reverse() }, [r]);
  const marcher = async (r, nom, sortie = false) => {   // r = rectangle à atteindre en marchant
    const t0 = Date.now(); let ch = null, derniere = 0, lieu0 = (await etat())?.lieu;
    let tf = 0;
    while (Date.now() - t0 < 150000) {
      if (Date.now() - tf > 1500) { tf = Date.now(); await fermer() }
      const s = await etat(); if (!s) { await regler({}); await p.waitForTimeout(200); continue }
      if (s.parlant) { await regler({}); await dialogues().catch(() => 0); continue }   // répliques de retour de duel : elles bloquent la marche tant qu'elles sont ouvertes
      if (sortie && await p.evaluate(() => window.m2 !== window.__ancien)) return;   // la sortie s'est déclenchée au bord du passage (tolérance de 2 px) : la carte suivante est déjà là
      if (s.x >= r[0] && s.x <= r[2] && s.y >= r[1] && s.y <= r[3]) { await regler({}); return }
      if (process.env.DBG) console.log(nom, Math.round(s.x), Math.round(s.y), JSON.stringify(r), ch && ch.length, ch && JSON.stringify(ch[ch.length - 1]));
      if (!ch || Date.now() - derniere > 700) { ch = await cheminLibre([r[0] + 3, r[1] + 3, r[2] - 3, r[3] - 3]); derniere = Date.now(); assert(ch, nom + ' : aucun chemin à pied depuis ' + Math.round(s.x) + ',' + Math.round(s.y)) }
      let i = ch.findIndex(([x, y]) => Math.hypot(x - s.x, y - s.y) < 10); const cible = ch[Math.min(ch.length - 1, (i < 0 ? 0 : i) + 3)];
      const dx = cible[0] - s.x, dy = cible[1] - s.y; await regler({ ArrowLeft: dx < -2, ArrowRight: dx > 2, ArrowUp: dy < -2, ArrowDown: dy > 2 }); await p.waitForTimeout(40);
    }
    throw new Error(nom + ' : trop long à pied');
  };
  let lieu = 'collines-noires', n = 0, pas = 0;
  const sortir = async q => {   // marcher jusqu'à la sortie, laisser la carte suivante se charger
    // après un duel la carte est recréée (puis répliques de retour) : attendre qu'elle soit stable avant de marcher, sinon la recréation est prise pour la sortie
    for (let i = 0, id0 = null, stable = 0; i < 60 && stable < 4; i++) { await fermer(); const cur = await p.evaluate(() => { const m = window.m2; if (!m || !m.libre) return null; (window.__vu ??= new WeakMap()); if (!window.__vu.has(m)) window.__vu.set(m, ++window.__nvu || (window.__nvu = 1)); return window.__vu.get(m) + ':' + m.etat().parlant }); stable = cur && cur === id0 && cur.endsWith(':false') ? stable + 1 : 0; id0 = cur; await p.waitForTimeout(500) }
    await p.evaluate(() => { window.__ancien = window.m2 });   /* laisser la carte se recréer après un duel avant de marcher */ await marcher(q.r, 'sortie vers ' + q.vers, true);
    await p.waitForFunction(() => window.m2 !== window.__ancien && window.m2.libre, null, { timeout: 20000 }); await regler({}); await p.waitForTimeout(500); await fermer(); pas++; if (process.env.DBG) console.log('APRES-SORTIE', JSON.stringify(await etat()), q.vers);
    // on arrive sur une case libre, à l'écart de la sortie d'où l'on vient (sinon le va-et-vient recommence)
    const s = await etat(); assert(s, 'carte ' + q.vers + ' non chargée'); assert.strictEqual(s.lieu ?? q.vers, q.vers);
  };
  for (const id of ch5) {
    assert.strictEqual(await prochaine(), id, 'ordre de l\'histoire : on attendait ' + id);
    const d = H.parties[id]; assert(d, id + ' non placée'); const etape = chemin(lieu, d.lieu); assert(etape, 'aucun chemin de ' + lieu + ' vers ' + d.lieu);
    for (const q of etape) await sortir(q);
    await marcher([d.x - 16, d.y + 6, d.x + 16, d.y + 20], 'bumper ' + id); await regler({}); await p.waitForTimeout(500);
    if (CAP) await p.screenshot({ path: `${CAP}/lieu-ch5-partie-${id}.png` });
    const go = await p.evaluate(() => { const g = document.querySelector('.m2 .go'); return !!g && !g.hidden }); assert(go, id + ' : pas de bouton « Lancer la partie »');
    await fermer(); await p.evaluate(() => document.querySelector('.m2 .go').click());
    if (CAP) { await p.waitForTimeout(400); await p.screenshot({ path: `${CAP}/lieu-ch5-dialogue-${id}.png` }) }
    const lignes = await dialogues(); assert(lignes > 0, id + ' : aucune réplique'); await p.waitForTimeout(600);
    const duel = histoire.find(q => q.id === id).duel;
    if (duel) {
      await p.waitForSelector('#story-deck .sd-go', { timeout: 15000 }); await p.evaluate(() => document.querySelector('#story-deck .sd-go').click()); await p.waitForTimeout(1200);
      await p.evaluate(() => { const e = new Event('hackenia-player-victory'); e.gameMode = 'story'; window.dispatchEvent(e) }); await p.waitForTimeout(3800); await fermer();
      await p.waitForFunction(() => window.m2 && window.m2.libre, null, { timeout: 20000 }).catch(() => { }); await dialogues().catch(() => 0);
    }
    const apres = await prochaine(); assert.notStrictEqual(apres, id, id + ' : la partie n\'est pas terminée'); n++;
    await p.waitForFunction(() => window.m2 && window.m2.libre, null, { timeout: 20000 }).catch(() => { }); lieu = d.lieu; await fermer();
    if (!(await p.evaluate(() => !!document.querySelector('.m2')))) { await p.evaluate(() => window.openMonde2D()); await p.waitForFunction(() => window.m2 && window.m2.libre, null, { timeout: 30000 }); await p.waitForTimeout(500) }
  }
  assert.deepStrictEqual(erreurs, [], 'erreurs JS : ' + erreurs.join(' | ')); await b.close(); srv.close(); console.log('v603 chapitre V ok :', n, 'parties jouées à pied en 2D,', pas, 'changements de carte à pied')
})().catch(e => { console.error(e.message); process.exit(1) });
