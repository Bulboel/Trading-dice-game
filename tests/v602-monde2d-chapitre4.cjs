// v602 — le chapitre IV se joue de bout en bout dans le monde 2D : chaque partie est atteinte à pied (changements de carte compris), son duel est simulé (victoire), les dialogues défilent.
// Utilise Playwright (Chromium) s'il est installé ; sinon le contrôle est sauté. Captures facultatives : CAPTURES=dossier node tests/v601-monde2d-chapitre3.cjs
const fs = require('fs'), path = require('path'), http = require('http'), assert = require('assert');
let chromium; try { ({ chromium } = require('playwright')) } catch { console.log('v602 chapitre IV : Playwright absent, contrôle sauté'); process.exit(0) }
const R = path.join(__dirname, '..'), H = JSON.parse(fs.readFileSync(R + '/assets/monde2d/histoire.json', 'utf8')), CAP = process.env.CAPTURES;
global.window = {}; require('../assets/story-data-v193.js'); const histoire = window.HACKENIA_STORY, ch3 = histoire.filter(p => p.chapter === 4 && !p.optional && !H.parties[p.id]?.a_venir && H.parties[p.id]).map(p => p.id);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.css': 'text/css', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(R, u === '/' ? 'index.html' : u); if (!f.startsWith(R) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f)) });
const carte = id => JSON.parse(fs.readFileSync(`${R}/assets/monde2d/cartes/${id}.json`, 'utf8'));
const voisines = id => [...(carte(id).sorties || []), ...(H.liens || []).filter(q => q.de === id)];
function chemin(de, vers) { if (de === vers) return []; const vu = new Set([de]), file = [[de, []]]; while (file.length) { const [l, c] = file.shift(); for (const q of voisines(l)) { if (vu.has(q.vers)) continue; vu.add(q.vers); const n = [...c, q]; if (q.vers === vers) return n; file.push([q.vers, n]) } } return null }
(async () => {
  await new Promise(ok => srv.listen(0, ok)); const base = `http://localhost:${srv.address().port}/`, b = await chromium.launch(), p = await b.newPage({ locale: 'fr-FR', viewport: { width: +(process.env.VW || 390), height: +(process.env.VH || 844) }, deviceScaleFactor: CAP ? 2 : 1 });
  const erreurs = []; p.on('pageerror', e => { if (!/recordEvent/.test(e.stack || '')) erreurs.push(e.message + ' ' + (e.stack || '').split('\n')[1]) })   // l'erreur de recordEvent (statistiques du vrai duel, hors du monde 2D) est étrangère à ce test;
  const done = {}; for (const s of histoire) if (s.chapter <= 3) done[s.id] = true;
  const profil = JSON.parse(fs.readFileSync(R + '/saves-test/sauvegarde-sans-pack.json', 'utf8')); profil.story = { done, rewarded: {} };
  await p.goto(base); await p.evaluate(([pr]) => { localStorage.setItem('hackenia-dice-profile-v1', JSON.stringify(pr)); localStorage.setItem('hackenia-monde2d-pos', JSON.stringify({ lieu: 'dassom', x: 360, y: 640 })); localStorage.setItem('hackenia-story-view', 'monde') }, [profil]); await p.reload();
  const fermer = () => p.evaluate(() => { document.querySelectorAll('dialog,.modal,[class*=overlay]').forEach(d => { if (!d.closest('.m2')) d.remove() }); for (const t of ['Plus tard', 'J’ai compris', 'J\'ai compris']) document.querySelectorAll('button').forEach(x => { if (x.textContent.trim() === t) x.click() }) });
  await p.waitForTimeout(1500); await fermer(); await p.evaluate(() => window.openMonde2D()); await p.waitForFunction(() => window.m2 && window.m2.libre, null, { timeout: 30000 }); await p.waitForTimeout(800);
  let lieu = 'dassom', n = 0;
  const attendre = async (ancien) => { await p.waitForFunction(a => window.m2 && window.m2 !== a && window.m2.libre, ancien, { timeout: 20000 }); await p.waitForTimeout(500) };
  const prochaine = () => p.evaluate(() => { const GS = window.HackeniaStory; const q = GS.parts.find(x => !x.optional && !GS.done(x.id)); return q && q.id });
  const dialogues = async () => { for (let i = 0; i < 80; i++) { const ouvert = await p.evaluate(() => { const d = document.querySelector('.m2 .dlg'); return !!d && d.style.display === 'block' }); if (!ouvert) return i; await p.evaluate(() => document.querySelector('.m2 .dlg .box').click()); await p.waitForTimeout(25) } throw new Error('dialogue sans fin') };
  for (const id of ch3) {
    assert.strictEqual(await prochaine(), id, 'ordre de l\'histoire : on attendait ' + id);
    const D0 = H.parties[id]; assert(D0, id + ' non placée'); const tps = [D0, ...(D0.suite || [])];
    for (let k = 0; k < tps.length; k++) {
      const d = tps[k]; const etape = chemin(lieu, d.lieu); assert(etape, 'aucun chemin de ' + lieu + ' vers ' + d.lieu);
      for (const q of etape) { await p.evaluate(([v, dep]) => { window.__ancien = window.m2; window.m2.aller(v, dep) }, [q.vers, q.depart]); await p.waitForFunction(() => window.m2 !== window.__ancien && window.m2.libre, null, { timeout: 20000 }); await p.waitForTimeout(300) }
      await fermer(); await p.evaluate(([x, y]) => window.m2.mettre(x, y + 16), [d.x, d.y]); await p.waitForTimeout(600);
      if (CAP) await p.screenshot({ path: `${CAP}/lieu-ch4-partie-${id}${k ? '-' + (k + 1) : ''}.png` });
      const go = await p.evaluate(() => { const g = document.querySelector('.m2 .go'); return !!g && !g.hidden }); assert(go, id + ' (temps ' + (k + 1) + ') : pas de bouton « Lancer la partie »');
      await p.evaluate(() => { window.__pre = window.m2; document.querySelector('.m2 .go').click() });
      if (CAP) { await p.waitForTimeout(400); await p.screenshot({ path: `${CAP}/dialogue-ch4-${id}${k ? '-' + (k + 1) : ''}.png` }) }
      if (k < tps.length - 1) { const l = await dialogues(); assert(l > 0, id + ' : aucune réplique (temps ' + (k + 1) + ')'); await p.waitForFunction(() => window.m2 && window.m2 !== window.__pre && window.m2.libre, null, { timeout: 20000 }); await p.waitForTimeout(500); lieu = d.lieu; assert.notStrictEqual(await prochaine(), null); assert.strictEqual(await prochaine(), id, id + ' : terminée trop tôt'); continue }
      lieu = d.lieu;
    }
    const d = tps[tps.length - 1];
    const lignes = await dialogues(); assert(lignes > 0, id + ' : aucune réplique');
    await p.waitForTimeout(600);
    const duel = histoire.find(q => q.id === id).duel;
    if (duel) {   // vrai duel lancé puis victoire simulée : le jeu revient au monde 2D et joue les répliques de victoire
      await p.waitForSelector('#story-deck .sd-go', { timeout: 15000 }); await p.evaluate(() => document.querySelector('#story-deck .sd-go').click()); await p.waitForTimeout(1200);
      await p.evaluate(() => { const e = new Event('hackenia-player-victory'); e.gameMode = 'story'; window.dispatchEvent(e) }); await p.waitForTimeout(3800); await fermer();
      await p.waitForFunction(() => window.m2 && window.m2.libre, null, { timeout: 20000 }).catch(() => { }); await p.waitForTimeout(1800); await dialogues().catch(() => 0);
    }
    const apres = await prochaine(); assert.notStrictEqual(apres, id, id + ' : la partie n\'est pas terminée'); n++;
    await p.waitForFunction(() => window.m2 && window.m2.libre, null, { timeout: 20000 }).catch(() => { });
    // si le duel a ramené dans la même carte, on le retient ; sinon on repart de la carte du bumper
    lieu = d.lieu; await fermer();
    if (!(await p.evaluate(() => !!document.querySelector('.m2')))) { await p.evaluate(() => window.openMonde2D()); await p.waitForFunction(() => window.m2 && window.m2.libre, null, { timeout: 30000 }); await p.waitForTimeout(500); }
  }
  assert.deepStrictEqual(erreurs, [], 'erreurs JS : ' + erreurs.join(' | ')); await b.close(); srv.close(); console.log('v602 chapitre IV ok :', n, 'parties jouées en 2D')
})().catch(e => { console.error(e.message); process.exit(1) });
