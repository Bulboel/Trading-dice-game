// v603 — la porte nord de Dassom, franchie à pied : chapitre I -> Bois Tendre, chapitre IV -> la route du nord
const fs = require('fs'), path = require('path'), http = require('http'), assert = require('assert');
let chromium; try { ({ chromium } = require('playwright')) } catch { console.log('v603 porte nord : Playwright absent, contrôle sauté'); process.exit(0) }
const R = path.join(__dirname, '..');
global.window = {}; require('../assets/story-data-v193.js'); const histoire = window.HACKENIA_STORY;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.css': 'text/css', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(R, u === '/' ? 'index.html' : u); if (!f.startsWith(R) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
(async () => {
  await new Promise(ok => srv.listen(0, ok)); const base = `http://localhost:${srv.address().port}/`, b = await chromium.launch();
  for (const [nom, fin, attendu] of [['chapitre I', ['c1p1'], 'bois-tendre'], ['chapitre IV', ['c4p1', 'c4p2'], 'route']]) {
    const p = await b.newPage({ locale: 'fr-FR', viewport: { width: +(process.env.VW || 390), height: +(process.env.VH || 844) } }), done = {};
    for (const s of histoire) { if (s.chapter <= 3 && nom === 'chapitre IV' || fin.includes(s.id)) done[s.id] = true }
    const profil = JSON.parse(fs.readFileSync(R + '/saves-test/sauvegarde-sans-pack.json', 'utf8')); profil.story = { done, rewarded: {} };
    await p.goto(base); await p.evaluate(([pr]) => { localStorage.setItem('hackenia-dice-profile-v1', JSON.stringify(pr)); localStorage.setItem('hackenia-monde2d-pos', JSON.stringify({ lieu: 'dassom', x: 205, y: 374 })); localStorage.setItem('hackenia-story-view', 'monde') }, [profil]); await p.reload(); await p.waitForTimeout(1500);
    await p.evaluate(() => { document.querySelectorAll('dialog,.modal,[class*=overlay]').forEach(d => { if (!d.closest('.m2')) d.remove() }); for (const t of ['Plus tard', 'J’ai compris']) document.querySelectorAll('button').forEach(x => { if (x.textContent.trim() === t) x.click() }) });
    await p.evaluate(() => window.openMonde2D()); await p.waitForFunction(() => window.m2 && window.m2.libre, null, { timeout: 30000 }); await p.waitForTimeout(800);
    assert.strictEqual(await p.evaluate(() => window.m2.lieu), 'dassom');
    await p.keyboard.down('ArrowUp'); await p.waitForFunction(() => window.m2.lieu !== 'dassom', null, { timeout: 15000 }).catch(() => { }); await p.keyboard.up('ArrowUp');
    await p.waitForTimeout(800); const l = await p.evaluate(() => window.m2.lieu); assert.strictEqual(l, attendu, nom + ' : la porte nord mène à ' + l + ', pas à ' + attendu);
    await p.close();
  }
  await b.close(); srv.close(); console.log('v603 porte nord ok : Bois Tendre au chapitre I, la route au chapitre IV, à pied');
})().catch(e => { console.error(e); process.exit(1) });
