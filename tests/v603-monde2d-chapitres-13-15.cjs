// v603 — chapitres 13 à 15 en 2D : (1) chaque sortie, lien et bumper des cartes nouvelles est atteignable À PIED depuis chaque arrivée ;
// (2) les parties du chapitre 13 et 14 se jouent de bout en bout (changements de lieu, rêves, duels simulés) avec un profil qui a fini les chapitres 1 à 12 ;
// (3) même parcours avec un profil qui a TOUT fini (137/137) : le chapitre se rejoue en revisite.
// Playwright (Chromium) requis, sinon le contrôle est sauté. Captures facultatives : CAPTURES=dossier node tests/v603-monde2d-chapitres-13-15.cjs
const fs = require('fs'), path = require('path'), http = require('http'), assert = require('assert');
let chromium; try { ({ chromium } = require('playwright')) } catch { console.log('v603 chapitres 13-15 : Playwright absent, contrôle sauté'); process.exit(0) }
const R = path.join(__dirname, '..'), CAP = process.env.CAPTURES, MODE = process.env.MODE || 'neuf';
const lire = f => JSON.parse(fs.readFileSync(R + '/assets/monde2d/' + f, 'utf8')), H = lire('histoire.json'), X = lire('histoire-ch13.json');
Object.assign(H.parties, X.parties); H.liens = [...(H.liens || []), ...X.liens];
global.window = {}; require('../assets/story-data-v193.js'); const histoire = window.HACKENIA_STORY;
const jouables = histoire.filter(p => (p.chapter === 13 || p.chapter === 14 || p.chapter === 15) && !p.optional && H.parties[p.id] && !H.parties[p.id].a_venir).map(p => p.id);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.css': 'text/css', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(R, u === '/' ? 'index.html' : u); if (!f.startsWith(R) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
const carte = id => JSON.parse(fs.readFileSync(`${R}/assets/monde2d/cartes/${id}.json`, 'utf8')), existe = id => fs.existsSync(`${R}/assets/monde2d/cartes/${id}.json`);
const voisines = id => [...(carte(id).sorties || []), ...(H.liens || []).filter(q => q.de === id)].filter(q => existe(q.vers));
function chemin(de, vers) { if (de === vers) return []; const vu = new Set([de]), file = [[de, []]]; while (file.length) { const [l, c] = file.shift(); for (const q of voisines(l)) { if (vu.has(q.vers)) continue; vu.add(q.vers); const n = [...c, q]; if (q.vers === vers) return n; file.push([q.vers, n]) } } return null }
(async () => {
  await new Promise(ok => srv.listen(0, ok)); const base = `http://localhost:${srv.address().port}/`, b = await chromium.launch();
  // ---------------------------------------------------------------- (1) accès à pied
  const lieuxNeufs = [...new Set([...Object.values(H.parties).flatMap(p => [p.lieu, ...(p.suite || []).map(t => t.lieu)]), ...H.liens.flatMap(q => [q.de, q.vers])])].filter(existe).filter(l => /^ch1[345]-/.test(l) || ['conseil', 'bureau', 'chevet'].includes(l));
  let nAcces = 0; const mal = [];
  for (const id of lieuxNeufs) { const c = carte(id), arrivees = [['spawn', c.spawn]];
    for (const l of fs.readdirSync(R + '/assets/monde2d/cartes').map(f => f.replace('.json', ''))) for (const q of [...(carte(l).sorties || []), ...(H.liens || []).filter(k => k.de === l)]) if (q.vers === id && q.depart) arrivees.push(['depuis ' + l, q.depart]);
    const cibles = [...(c.sorties || []).filter(q => existe(q.vers)).map(q => ['sortie vers ' + q.vers, q.r]), ...(H.liens || []).filter(k => k.de === id && existe(k.vers)).map(q => ['lien vers ' + q.vers, q.r]),
      ...Object.entries(H.parties).filter(([, p]) => !p.a_venir).flatMap(([k, p]) => [[k, p], ...(p.suite || []).map((t, i) => [k + '.' + (i + 1), t])]).filter(([, p]) => p.lieu === id).map(([k, p]) => ['bumper ' + k, [p.x - 6, p.y - 6, p.x + 6, p.y + 6]])];
    const p = await b.newPage({ viewport: { width: +(process.env.VW || 390), height: +(process.env.VH || 844) } }); await p.goto(`${base}monde2d.html?style=b&lieu=${id}`); await p.waitForFunction(() => window.m2 && window.m2.libre, null, { timeout: 20000 }); await p.waitForTimeout(400);
    for (const [nom, [ax, ay]] of arrivees) for (const [cn, r] of cibles) {
      const ok = await p.evaluate(([ax, ay, r]) => { const m = window.m2, st = 6, K = (a, b) => a + ',' + b; if (!m.libre(ax, ay)) return 'arrivée bloquée'; const a0 = Math.round(ax / st), b0 = Math.round(ay / st), seen = new Set([K(a0, b0)]), q = [[a0, b0]];
        const dedans = (x, y) => x >= r[0] - 6 && x <= r[2] + 6 && y >= r[1] - 6 && y <= r[3] + 6; let n = 0;
        while (q.length && n++ < 150000) { const [a, b] = q.shift(); if (dedans(a * st, b * st)) return 'ok'; for (const [da, db] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const na = a + da, nb = b + db, k = K(na, nb); if (seen.has(k) || !m.libre(na * st, nb * st)) continue; seen.add(k); q.push([na, nb]) } } return 'inaccessible' }, [ax, ay, r]);
      nAcces++; if (ok !== 'ok') mal.push(`${id} (${nom}) → ${cn} : ${ok}`) }
    await p.close() }
  for (const m of mal) console.log('✗', m); assert.strictEqual(mal.length, 0, mal.length + ' accès bloqué(s)'); console.log('accès à pied ok :', nAcces, 'trajets dans', lieuxNeufs.length, 'lieux');
  // ---------------------------------------------------------------- (2)/(3) parcours des parties
  const p = await b.newPage({ locale: 'fr-FR', viewport: { width: +(process.env.VW || 390), height: +(process.env.VH || 844) }, deviceScaleFactor: CAP ? 2 : 1 });
  const erreurs = []; p.on('pageerror', e => { if (!/recordEvent/.test(e.stack || '')) erreurs.push(e.message + ' ' + (e.stack || '').split('\n')[1]) });
  const done = {}; for (const s of histoire) if (MODE === 'tout' ? true : s.chapter <= 12) done[s.id] = true;
  const profil = JSON.parse(fs.readFileSync(R + '/saves-test/sauvegarde-sans-pack.json', 'utf8')); profil.story = { done, rewarded: {} };
  await p.goto(base); await p.evaluate(([pr, tout]) => { localStorage.setItem('hackenia-dice-profile-v1', JSON.stringify(pr)); localStorage.setItem('hackenia-monde2d-pos', JSON.stringify({ lieu: 'conseil', x: 192, y: 190 })); localStorage.setItem('hackenia-story-view', 'monde'); if (tout) localStorage.setItem('hackenia-monde2d-chap', '13') }, [profil, MODE === 'tout']); await p.reload();
  const fermer = () => p.evaluate(() => { document.querySelectorAll('dialog,.modal,[class*=overlay]').forEach(d => { if (!d.closest('.m2')) d.remove() }); for (const t of ['Plus tard', 'J’ai compris', 'J\'ai compris']) document.querySelectorAll('button').forEach(x => { if (x.textContent.trim() === t) x.click() }) });
  await p.waitForTimeout(1500); await fermer(); await p.evaluate(() => window.openMonde2D()); await p.waitForFunction(() => window.m2 && window.m2.libre, null, { timeout: 30000 }); await p.waitForTimeout(800);
  let lieu = await p.evaluate(() => window.m2.lieu), n = 0;
  const prochaine = () => p.evaluate(() => { const GS = window.HackeniaStory; const q = GS.parts.find(x => !x.optional && !GS.done(x.id)); return q && q.id });
  const dialogues = async () => { for (let i = 0; i < 90; i++) { const ouvert = await p.evaluate(() => { const d = document.querySelector('.m2 .dlg'); return !!d && d.style.display === 'block' }); if (!ouvert) return i; await p.evaluate(() => document.querySelector('.m2 .dlg .box').click()); await p.waitForTimeout(25) } throw new Error('dialogue sans fin') };
  const liste = MODE === 'tout' ? jouables.filter(id => histoire.find(q => q.id === id).chapter === 13) : jouables;
  for (const id of liste) {
    if (MODE !== 'tout') assert.strictEqual(await prochaine(), id, 'ordre de l\'histoire : on attendait ' + id);
    const D0 = H.parties[id], tps = MODE === 'tout' ? [D0] : [D0, ...(D0.suite || [])];
    for (let k = 0; k < tps.length; k++) {
      const d = tps[k], cur = await p.evaluate(() => window.m2.lieu); lieu = cur;
      if (cur !== d.lieu) { const etape = chemin(cur, d.lieu); assert(etape, 'aucun chemin de ' + cur + ' vers ' + d.lieu); for (const q of etape) { await p.evaluate(([v, dep]) => { window.__ancien = window.m2; window.m2.aller(v, dep) }, [q.vers, q.depart]); await p.waitForFunction(() => window.m2 !== window.__ancien && window.m2.libre, null, { timeout: 20000 }); await p.waitForTimeout(300) } }
      await fermer(); await p.evaluate(([x, y]) => window.m2.mettre(x, y + 16), [d.x, d.y]); await p.waitForTimeout(600);
      if (CAP) await p.screenshot({ path: `${CAP}/lieu-${id.replace(/^c(\d+)p(\d+)/, 'ch$1-p$2')}${k ? '-' + (k + 1) : ''}.png` });
      const go = await p.evaluate(() => { const g = document.querySelector('.m2 .go'); return !!g && !g.hidden }); assert(go, id + ' (temps ' + (k + 1) + ') : pas de bouton « Lancer la partie »');
      await p.evaluate(() => { window.__pre = window.m2; document.querySelector('.m2 .go').click() });
      if (CAP) { await p.waitForTimeout(450); await p.screenshot({ path: `${CAP}/dialogue-${id.replace(/^c(\d+)p(\d+)/, 'ch$1-p$2')}${k ? '-' + (k + 1) : ''}.png` }) }
      if (k < tps.length - 1) { await dialogues(); await p.waitForFunction(() => window.m2 && window.m2 !== window.__pre && window.m2.libre, null, { timeout: 20000 }); await p.waitForTimeout(500); assert.strictEqual(await prochaine(), MODE === 'tout' ? await prochaine() : id, id + ' : terminée trop tôt'); continue }
    }
    const d = tps[tps.length - 1]; const lignes = await dialogues(); await p.waitForTimeout(600);
    const duel = histoire.find(q => q.id === id).duel;
    if (duel) {
      await p.waitForSelector('#story-deck .sd-go', { timeout: 15000 }); await p.evaluate(() => document.querySelector('#story-deck .sd-go').click()); await p.waitForTimeout(1200);
      await p.evaluate(() => { const e = new Event('hackenia-player-victory'); e.gameMode = 'story'; window.dispatchEvent(e) }); await p.waitForTimeout(3800); await fermer();
      await p.waitForFunction(() => window.m2 && window.m2.libre, null, { timeout: 20000 }).catch(() => { }); await p.waitForTimeout(1800);
      if (CAP) await p.screenshot({ path: `${CAP}/victoire-${id.replace(/^c(\d+)p(\d+)/, 'ch$1-p$2')}.png` });
      await dialogues().catch(() => 0);
      if (H.parties[id].epilogue) { const e = H.parties[id].epilogue; await p.waitForFunction(l => window.m2 && window.m2.libre && window.m2.lieu === l, e.lieu, { timeout: 20000 }); await p.waitForTimeout(700); if (CAP) await p.screenshot({ path: `${CAP}/epilogue-${id.replace(/^c(\d+)p(\d+)/, 'ch$1-p$2')}.png` }); const l2 = await dialogues(); assert(l2 > 0, id + ' : épilogue sans réplique') }
    }
    if (MODE !== 'tout') assert.notStrictEqual(await prochaine(), id, id + ' : la partie n\'est pas terminée'); n++;
    if (H.parties[id].apres) { const a = H.parties[id].apres; await p.waitForFunction(l => window.m2 && window.m2.libre && window.m2.lieu === l, a.lieu, { timeout: 20000 }).catch(() => { throw new Error(id + ' : le héros n\'est pas allé à ' + a.lieu + ' après la partie') }) }
    await p.waitForFunction(() => window.m2 && window.m2.libre, null, { timeout: 20000 }).catch(() => { }); await p.waitForTimeout(500); await fermer();
    if (!(await p.evaluate(() => !!document.querySelector('.m2')))) { await p.evaluate(() => window.openMonde2D()); await p.waitForFunction(() => window.m2 && window.m2.libre, null, { timeout: 30000 }); await p.waitForTimeout(500) }
  }
  assert.deepStrictEqual(erreurs, [], 'erreurs JS : ' + erreurs.join(' | ')); await b.close(); srv.close(); console.log('v603 chapitres 13-15 ok (' + MODE + ') :', n, 'parties jouées en 2D')
})().catch(e => { console.error(e.message); process.exit(1) });
