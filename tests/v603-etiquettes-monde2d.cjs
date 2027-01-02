// v603 — aucune étiquette de sortie ne recouvre un personnage ni le bouton « Lancer la partie » (écran de téléphone 390×844),
// à l'arrivée de chaque partie des chapitres couverts
const fs = require('fs'), path = require('path'), http = require('http'), assert = require('assert');
let chromium; try { ({ chromium } = require('playwright')) } catch { console.log('v603 étiquettes : Playwright absent, contrôle sauté'); process.exit(0) }
const R = path.join(__dirname, '..');
global.window = {}; require('../assets/story-data-v193.js'); const histoire = window.HACKENIA_STORY;
const H = JSON.parse(fs.readFileSync(R + '/assets/monde2d/histoire.json', 'utf8'));
for (const f of ['histoire-ch13.json']) { try { const e = JSON.parse(fs.readFileSync(R + '/assets/monde2d/' + f, 'utf8')); Object.assign(H.parties, e.parties || {}) } catch { } }   // parties ajoutées par les fils de chapitre
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.css': 'text/css', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(R, u === '/' ? 'index.html' : u); if (!f.startsWith(R) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
(async () => {
  await new Promise(ok => srv.listen(0, ok)); const base = `http://localhost:${srv.address().port}/`, b = await chromium.launch(), mauvais = [];
  const ordre = histoire.filter(s => !s.optional), cibles = ordre.filter(s => H.parties[s.id]);
  const ctx = await b.newContext({ viewport: { width: +(process.env.VW || 390), height: +(process.env.VH || 844) }, locale: 'fr-FR', serviceWorkers: 'block' });
  for (const s of cibles) {
    const p = await ctx.newPage(), done = {}; for (const o of ordre) { if (o.id === s.id) break; done[o.id] = true }
    const profil = JSON.parse(fs.readFileSync(R + '/saves-test/sauvegarde-sans-pack.json', 'utf8')); profil.story = { done, rewarded: done };
    await p.addInitScript(([pr]) => { localStorage.setItem('hackenia-dice-profile-v1', JSON.stringify(pr)); localStorage.setItem('hackenia-story-view', 'monde'); localStorage.removeItem('hackenia-monde2d-pos') }, [profil]);
    await p.goto(base); await p.waitForTimeout(1200);
    await p.evaluate(() => { document.querySelectorAll('dialog,.modal,[class*=overlay]').forEach(d => { if (!d.closest('.m2')) d.remove() }); for (const t of ['Plus tard', 'J’ai compris']) document.querySelectorAll('button').forEach(x => { if (x.textContent.trim() === t) x.click() }) });
    await p.evaluate(() => window.openMonde2D()); await p.waitForFunction(() => window.m2 && window.m2.libre, null, { timeout: 30000 }); await p.waitForTimeout(1200);
    const r = await p.evaluate(() => ({ lieu: window.m2.lieu, c: window.m2.chevauchements() }));
    if (r.c.length) mauvais.push(s.id + ' @' + r.lieu + ' : ' + r.c.join(', '));
    await p.close();
  }
  await b.close(); srv.close();
  assert.deepStrictEqual(mauvais, [], 'étiquettes qui recouvrent un personnage ou le bouton :\n' + mauvais.join('\n'));
  console.log('v603 étiquettes ok : ' + cibles.length + ' parties des chapitres couverts sans étiquette sur un personnage');
})().catch(e => { console.error(e.message || e); process.exit(1) });
